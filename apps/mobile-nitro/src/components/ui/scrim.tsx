import { View } from "nitro-ui-renderer";
import { withAlpha } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";
import { FILL } from "./layout";

/** [position, background alpha] from the top edge down, the same fade apps/mobile uses where it cannot blur. */
const STOPS = [
	[0, 1],
	[0.68, 0.96],
	[0.82, 0.6],
	[0.93, 0.16],
	[1, 0],
] as const;

/** Fills its parent with the page background, dissolving towards the bottom, so content slides under a top bar. */
export function Scrim() {
	const palette = usePalette();
	return (
		<View
			layout={FILL}
			style={{
				background: {
					type: "linear-gradient",
					colors: STOPS.map(([, alpha]) => withAlpha(palette.background, alpha)),
					locations: STOPS.map(([position]) => position),
				},
			}}
			isUserInteractionEnabled={false}
		/>
	);
}
