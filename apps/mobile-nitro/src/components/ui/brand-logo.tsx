import { Image, View } from "nitro-ui-renderer";
import mark from "@/assets/brand/mark.svg";
import wordmark from "@/assets/brand/wordmark.svg";
import { usePalette } from "@/theme/use-theme";

/** Sizes of the two artworks (src/assets/brand). */
const ART_HEIGHT = 45;
const MARK_WIDTH = 45;
const WORDMARK_WIDTH = 110;

interface BrandLogoProps {
	/** Rendered height; the width follows the artwork. */
	height?: number;
}

/** The site logo. The red mark keeps its brand colours; the wordmark takes the theme foreground. */
export function BrandLogo({ height = 40 }: BrandLogoProps) {
	const palette = usePalette();
	const scale = height / ART_HEIGHT;
	return (
		<View layout={{ flexDirection: "row", height }}>
			<Image image={mark} resizeMode="contain" layout={{ width: MARK_WIDTH * scale, height }} />
			<Image
				image={wordmark}
				resizeMode="contain"
				layout={{ width: WORDMARK_WIDTH * scale, height }}
				style={{ tintColor: palette.foreground }}
			/>
		</View>
	);
}
