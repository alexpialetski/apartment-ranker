"use client";

import { useEffect, useRef } from "react";

import { api } from "~/trpc/react";

const INITIAL_RECONNECT_MS = 1000;
const MAX_RECONNECT_MS = 30_000;
const INVALIDATE_DEBOUNCE_MS = 400;

/**
 * Subscribes to /api/sse and invalidates flat list on scrape completion
 * so cards update in real time. Invalidations are debounced so "Rescrape all"
 * doesn't trigger one refetch per flat. Reconnects with backoff on error.
 */
export function useScrapeSse() {
	const utils = api.useUtils();
	const reconnectMsRef = useRef(INITIAL_RECONNECT_MS);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const invalidateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
		null,
	);

	useEffect(() => {
		const url = `${window.location.origin}/api/sse`;
		let es: EventSource | null = null;
		let mounted = true;

		const scheduleInvalidate = () => {
			if (invalidateTimeoutRef.current) {
				clearTimeout(invalidateTimeoutRef.current);
			}
			invalidateTimeoutRef.current = setTimeout(() => {
				invalidateTimeoutRef.current = null;
				if (!mounted) return;
				void utils.flat.listFlats.invalidate();
				void utils.rank.getRankedFlats.invalidate();
			}, INVALIDATE_DEBOUNCE_MS);
		};

		const connect = () => {
			if (!mounted) return;
			es = new EventSource(url);

			es.onmessage = (e) => {
				reconnectMsRef.current = INITIAL_RECONNECT_MS;
				try {
					const data = JSON.parse(e.data as string) as {
						type?: string;
						flatId?: number;
						flat?: unknown;
						error?: string;
					};
					if (
						data.type === "flat_scraping_success" ||
						data.type === "flat_scraping_error"
					) {
						scheduleInvalidate();
					}
				} catch {
					// ignore parse errors (e.g. comment lines)
				}
			};

			es.onerror = () => {
				es?.close();
				es = null;
				if (!mounted) return;
				timeoutRef.current = setTimeout(() => {
					timeoutRef.current = null;
					connect();
				}, reconnectMsRef.current);
				reconnectMsRef.current = Math.min(
					reconnectMsRef.current * 2,
					MAX_RECONNECT_MS,
				);
			};
		};

		connect();

		return () => {
			mounted = false;
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
				timeoutRef.current = null;
			}
			if (invalidateTimeoutRef.current) {
				clearTimeout(invalidateTimeoutRef.current);
				invalidateTimeoutRef.current = null;
			}
			es?.close();
		};
	}, [utils.flat.listFlats, utils.rank.getRankedFlats]);
}
