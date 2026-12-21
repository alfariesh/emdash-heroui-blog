import { Image } from "nitro-ui-renderer";
import type { IconImage } from "@/lib/icons";
import type { Palette } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";
import type { Layout } from "./layout";

interface IconProps {
	icon: IconImage;
	size?: number;
	tone?: keyof Palette;
	layout?: Layout;
}

/** A Hugeicons icon in a theme colour. Decorative: name the control around it instead. */
export function Icon({ icon, size = 20, tone = "foreground", layout }: IconProps) {
	const palette = usePalette();
	return (
		<Image
			image={icon}
			resizeMode="contain"
			layout={{ width: size, height: size, flexShrink: 0, ...layout }}
			style={{ tintColor: palette[tone] }}
		/>
	);
}
