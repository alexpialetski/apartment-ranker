import { FlatCardStatic } from "~/app/_components/flat-card-static";
import { getUseCases } from "~/server/app/composition";

/**
 * Static rank page: populated from local DB at build time.
 * Used for static export to GitHub Pages (no runtime API).
 * Same look as /rank, only "Open on Realt" links (no remove/reload).
 */
export default async function RankStaticPage() {
	const ranked = await getUseCases().getRankedFlats();

	return (
		<main className="min-h-screen bg-surface text-text">
			<div className="container mx-auto max-w-3xl px-4 py-8">
				<div className="mb-8 flex flex-wrap items-center justify-between gap-4">
					<h1 className="font-extrabold text-3xl text-text tracking-tight sm:text-4xl">
						Rank
					</h1>
				</div>

				{ranked.length === 0 ? (
					<p className="text-text-muted">
						No ranked flats. Add flats and use Compare to build a ranking.
					</p>
				) : (
					<div className="flex flex-col gap-8">
						{ranked.map(({ band, flats }) => (
							<section key={band}>
								<h2 className="mb-4 font-semibold text-text text-xl">{band}</h2>
								<ul className="flex flex-col gap-3">
									{flats.map((flat, index) => (
										<li className="flex items-center gap-3" key={flat.id}>
											<span className="w-6 text-right text-sm text-text-subtle">
												{index + 1}
											</span>
											<div className="flex-1">
												<FlatCardStatic flat={flat} />
											</div>
										</li>
									))}
								</ul>
							</section>
						))}
					</div>
				)}
			</div>
		</main>
	);
}
