"use client";

import Image from "next/image";

import type { Flat } from "~/server/flat/domain/flat";

/** Show "New" badge when flat was added within this many ms (3 days). */
const NEW_THRESHOLD_MS = 3 * 24 * 60 * 60 * 1000;

export interface FlatCardContentProps {
	flat: Flat;
	onReload?: (id: number) => void;
	onRemove?: (realtUrl: string) => void;
	showRemoveButton?: boolean;
	isReloading?: boolean;
	isRemoving?: boolean;
}

/**
 * Shared success-state layout for a flat card.
 * Renders "Open on Realt" link always; Reload/Remove buttons only when handlers are provided.
 */
export function FlatCardContent({
	flat,
	onReload,
	onRemove,
	showRemoveButton = false,
	isReloading = false,
	isRemoving = false,
}: FlatCardContentProps) {
	const addedAt = new Date(flat.createdAt).getTime();
	const isNew = Date.now() - addedAt < NEW_THRESHOLD_MS;

	return (
		<>
			{(isNew || flat.archived) && (
				<div className="mb-2 flex flex-wrap gap-2">
					{isNew && (
						<span className="inline-block rounded bg-emerald-500/20 px-2 py-0.5 font-medium text-emerald-700 text-xs dark:bg-emerald-500/30 dark:text-emerald-400">
							New
						</span>
					)}
					{flat.archived && (
						<span className="inline-block rounded bg-amber-500/20 px-2 py-0.5 font-medium text-amber-700 text-xs dark:bg-amber-500/30 dark:text-amber-400">
							Archived
						</span>
					)}
				</div>
			)}
			{flat.imageUrl && (
				<div className="relative mb-3 size-24 overflow-hidden rounded-md border border-border bg-surface sm:size-32">
					<Image
						alt=""
						className="object-cover"
						fill
						sizes="128px"
						src={flat.imageUrl}
						unoptimized
					/>
				</div>
			)}
			<div className="flex flex-col gap-1">
				<div className="flex items-baseline gap-2">
					<span className="font-semibold text-text">
						${flat.price?.toLocaleString() ?? "—"}
					</span>
					{flat.pricePerSqm != null && (
						<span className="text-sm text-text-muted">
							${flat.pricePerSqm}/m²
						</span>
					)}
				</div>
				<div className="text-sm text-text-muted">
					{flat.rooms != null ? `${flat.rooms} room(s)` : ""}
					{flat.area != null ? ` · ${flat.area} m²` : ""}
					{flat.location ? ` · ${flat.location}` : ""}
					{flat.listedAt != null
						? ` · Listed ${new Date(flat.listedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`
						: ""}
				</div>
			</div>
			<div className="mt-3 flex flex-wrap gap-2">
				<a
					aria-label="Open listing on Realt"
					className="rounded bg-accent-muted px-3 py-1.5 text-accent text-sm hover:bg-accent-muted/80"
					href={flat.realtUrl}
					rel="noopener noreferrer"
					target="_blank"
				>
					Open on Realt
				</a>
				{onReload != null && (
					<button
						aria-label={
							isReloading ? "Reloading flat data" : "Reload flat data"
						}
						className="rounded border border-border px-3 py-1.5 text-sm text-text-muted hover:bg-border/50 disabled:opacity-50"
						disabled={isReloading}
						onClick={() => onReload(flat.id)}
						type="button"
					>
						{isReloading ? "Reloading…" : "Reload"}
					</button>
				)}
				{onRemove != null && showRemoveButton && (
					<button
						aria-label="Remove flat"
						className="rounded border border-red-500/50 px-3 py-1.5 text-red-500 text-sm hover:bg-red-500/10 disabled:opacity-50"
						disabled={isRemoving}
						onClick={() => onRemove(flat.realtUrl)}
						type="button"
					>
						{isRemoving ? "Removing…" : "Remove"}
					</button>
				)}
			</div>
		</>
	);
}
