/**
 * Standalone export: reads ranked flats from local DB and writes a single HTML file to out/.
 * No Next.js, no source patching. Run: npm run build:gh-pages (or npx tsx scripts/export-rank-static.ts)
 *
 * Loads .env from project root (DATABASE_URL, REDIS_URL required).
 */
import "dotenv/config";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

async function main() {
	const { getUseCases } = await import("../src/server/app/composition");
	const ranked = await getUseCases().getRankedFlats();

	const outDir = join(root, "out");
	mkdirSync(outDir, { recursive: true });

	const html = buildHtml(ranked);
	writeFileSync(join(outDir, "index.html"), html, "utf8");
	const noJekyll = join(root, "public", ".nojekyll");
	try {
		copyFileSync(noJekyll, join(outDir, ".nojekyll"));
	} catch {
		// optional
	}
	console.log("Wrote out/index.html");
	process.exit(0);
}

function escapeHtml(s: string): string {
	return s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function formatListedAt(d: Date | null): string {
	if (d == null) return "";
	return new Date(d).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
}

const NEW_THRESHOLD_MS = 3 * 24 * 60 * 60 * 1000;

function flatLine(flat: {
	price: number | null;
	pricePerSqm: number | null;
	rooms: number | null;
	area: number | null;
	location: string | null;
	listedAt: Date | null;
}): string {
	const parts: string[] = [];
	if (flat.price != null) parts.push(`$${flat.price.toLocaleString()}`);
	if (flat.pricePerSqm != null) parts.push(`$${flat.pricePerSqm}/m²`);
	if (flat.rooms != null) parts.push(`${flat.rooms} room(s)`);
	if (flat.area != null) parts.push(`${flat.area} m²`);
	if (flat.location) parts.push(flat.location);
	if (flat.listedAt != null)
		parts.push(`Listed ${formatListedAt(flat.listedAt)}`);
	return parts.join(" · ") || "—";
}

function buildHtml(
	ranked: Array<{
		band: string;
		flats: Array<
			{
				id: number;
				realtUrl: string;
				archived: boolean;
				imageUrl: string | null;
				createdAt: Date;
			} & Parameters<typeof flatLine>[0]
		>;
	}>,
): string {
	const now = Date.now();
	const sections = ranked
		.map(
			({ band, flats }) => `
    <section>
      <h2>${escapeHtml(band)}</h2>
      <ul>
        ${flats
					.map((flat, index) => {
						const addedAt = new Date(flat.createdAt).getTime();
						const isNew = now - addedAt < NEW_THRESHOLD_MS;
						return `
          <li class="card-row">
            <span class="index">${index + 1}</span>
            <div class="card">
              ${isNew ? '<span class="new">New</span>' : ""}
              ${flat.archived ? '<span class="archived">Archived</span>' : ""}
              ${flat.imageUrl ? `<img src="${escapeHtml(flat.imageUrl)}" alt="" width="128" height="96" loading="lazy" />` : ""}
              <div class="details">
                <div class="price">${flat.price != null ? `$${flat.price.toLocaleString()}` : "—"}${flat.pricePerSqm != null ? ` <small>$${flat.pricePerSqm}/m²</small>` : ""}</div>
                <div class="meta">${escapeHtml(flatLine(flat))}</div>
                <a href="${escapeHtml(flat.realtUrl)}" target="_blank" rel="noopener noreferrer">Open on Realt</a>
              </div>
            </div>
          </li>`;
					})
					.join("")}
      </ul>
    </section>`,
		)
		.join("");

	return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Rank – Apartment Ranker</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 48rem; margin: 0 auto; padding: 2rem; background: #faf9f7; color: #1c1917; }
    h1 { font-size: 1.875rem; font-weight: 800; margin-bottom: 2rem; }
    h2 { font-size: 1.25rem; font-weight: 600; margin: 1rem 0 0.75rem; }
    ul { list-style: none; padding: 0; margin: 0; }
    .card-row { display: flex; align-items: flex-start; gap: 0.75rem; margin-bottom: 0.75rem; }
    .index { width: 1.5rem; text-align: right; font-size: 0.875rem; color: #78716c; flex-shrink: 0; }
    .card { flex: 1; border: 1px solid #e7e5e1; border-radius: 0.5rem; padding: 1rem; background: #ffffff; }
    .new { display: inline-block; background: rgba(16,185,129,0.2); color: #047857; padding: 0.125rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem; margin-bottom: 0.5rem; margin-right: 0.25rem; }
    .archived { display: inline-block; background: rgba(245,158,11,0.2); color: #b45309; padding: 0.125rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem; margin-bottom: 0.5rem; }
    .card img { border-radius: 0.375rem; margin-bottom: 0.75rem; object-fit: cover; }
    .details .price { font-weight: 600; }
    .details .meta { font-size: 0.875rem; color: #57534e; margin: 0.25rem 0; }
    .details a { display: inline-block; margin-top: 0.75rem; padding: 0.375rem 0.75rem; background: #ccfbf1; color: #0f766e; border-radius: 0.25rem; font-size: 0.875rem; text-decoration: none; }
    .details a:hover { background: #99f6e4; }
    .empty { color: #57534e; }
  </style>
</head>
<body>
  <main>
    <h1>Rank</h1>
    ${ranked.length === 0 ? '<p class="empty">No ranked flats. Add flats and use Compare to build a ranking.</p>' : sections}
  </main>
</body>
</html>`;
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
