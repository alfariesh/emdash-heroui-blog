import { initials } from "@blog/shared/reader";
import { View } from "nitro-ui-renderer";
import { usePalette } from "@/theme/use-theme";
import { FILL, type Layout } from "./layout";
import { RemoteImage } from "./remote-image";
import { Typography } from "./typography";

/** Width of the ring in the card colour that separates overlapping avatars. */
const RING = 2;

interface AvatarProps {
	name: string;
	imageUrl?: string | null;
	/** Diameter in points, ring included. */
	size: number;
	/** Colour behind the initials. */
	tone?: "accent" | "neutral";
	layout?: Layout;
}

/** A round portrait over the author's initials, which show until (or instead of) the picture. Decorative. */
export function Avatar({ name, imageUrl, size, tone = "accent", layout }: AvatarProps) {
	const palette = usePalette();
	const inner = size - RING * 2;
	const accent = tone === "accent";
	return (
		<View
			layout={{ width: size, height: size, padding: RING, flexShrink: 0, ...layout }}
			style={{ background: palette.surface, cornerRadius: size / 2 }}
		>
			<View
				layout={{ width: inner, height: inner, alignItems: "center", justifyContent: "center", overflow: "hidden" }}
				style={{ background: accent ? palette.accentSoft : palette.control, cornerRadius: inner / 2 }}
			>
				<Typography
					tone={accent ? "accentSoftForeground" : "controlForeground"}
					weight="semibold"
					fontSize={size < 40 ? 10 : 12}
					lineHeight={size < 40 ? 14 : 16}
					lines={1}
				>
					{initials(name)}
				</Typography>
				{imageUrl ? <RemoteImage url={imageUrl} layout={FILL} /> : null}
			</View>
		</View>
	);
}
