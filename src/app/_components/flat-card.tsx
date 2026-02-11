"use client";

import { FlatCardContent } from "~/app/_components/flat-card-content";
import type { RouterOutputs } from "~/trpc/react";
import { api } from "~/trpc/react";

type Flat = RouterOutputs["flat"]["listFlats"][number];

export function FlatCard({
	flat,
	showRemoveButton = false,
}: {
	flat: Flat;
	showRemoveButton?: boolean;
}) {
	const utils = api.useUtils();
	const reloadFlat = api.flat.reloadFlat.useMutation({
		onMutate: async ({ id }) => {
			await utils.flat.listFlats.cancel();
			await utils.rank.getRankedFlats.cancel();
			utils.flat.listFlats.setData(undefined, (prev) => {
				if (!prev) return prev;
				return prev.map((f) =>
					f.id === id ? { ...f, scrapeStatus: "scraping" as const } : f,
				);
			});
			utils.rank.getRankedFlats.setData(undefined, (prev) => {
				if (!prev) return prev;
				return prev.map(({ band, flats }) => ({
					band,
					flats: flats.map((f) =>
						f.id === id ? { ...f, scrapeStatus: "scraping" as const } : f,
					),
				}));
			});
		},
		onSuccess: () => {
			void utils.flat.listFlats.invalidate();
		},
	});

	const removeFlat = api.flat.removeByUrl.useMutation({
		onSuccess: () => {
			void utils.flat.listFlats.invalidate();
			void utils.rank.getRankedFlats.invalidate();
		},
	});

	const isScraping =
		flat.scrapeStatus === "scraping" || flat.scrapeStatus === "pending";
	const isError = flat.scrapeStatus === "error";
	const isSuccess = flat.scrapeStatus === "success";

	return (
		<div
			aria-busy={isScraping}
			aria-live="polite"
			className="rounded-lg border border-border bg-surface-elevated p-4 shadow-sm"
		>
			{isScraping && (
				<div className="flex items-center gap-3">
					<div
						aria-hidden
						className="size-6 animate-spin rounded-full border-2 border-accent border-transparent"
					/>
					<span className="text-text-muted">Scraping…</span>
				</div>
			)}

			{isSuccess && (
				<FlatCardContent
					flat={flat}
					isReloading={reloadFlat.isPending}
					isRemoving={removeFlat.isPending}
					onReload={(id) => reloadFlat.mutate({ id })}
					onRemove={(realtUrl) => removeFlat.mutate({ realtUrl })}
					showRemoveButton={showRemoveButton}
				/>
			)}

			{isError && (
				<div className="flex flex-col gap-2">
					<p className="text-text">Couldn’t load</p>
					<button
						aria-label={
							reloadFlat.isPending ? "Reloading flat data" : "Reload flat data"
						}
						className="w-fit rounded border border-border px-3 py-1.5 text-sm text-text-muted hover:bg-border/50 disabled:opacity-50"
						disabled={reloadFlat.isPending}
						onClick={() => reloadFlat.mutate({ id: flat.id })}
						type="button"
					>
						{reloadFlat.isPending ? "Reloading…" : "Reload"}
					</button>
				</div>
			)}
		</div>
	);
}
