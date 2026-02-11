import { FlatCardContent } from "~/app/_components/flat-card-content";
import type { Flat } from "~/server/flat/domain/flat";

/**
 * Static card for a flat: same look as rank success state, only "Open on Realt" link.
 * Used on the static export page (rank-static) that is built from local DB.
 */
export function FlatCardStatic({ flat }: { flat: Flat }) {
	return (
		<div className="rounded-lg border border-border bg-surface-elevated p-4 shadow-sm">
			<FlatCardContent flat={flat} />
		</div>
	);
}
