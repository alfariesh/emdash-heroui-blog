import { RichText, type RichTextAlignment } from "app-readerviews";
import { Text } from "nitro-ui-renderer";
import { useAccessibility } from "@/lib/use-accessibility";
import { FONTS, type FontWeightName } from "@/theme/fonts";
import type { Palette } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";
import type { Layout } from "./layout";

interface TypeStyle {
	fontSize: number;
	lineHeight: number;
	weight: FontWeightName;
	/** Letter spacing in points. */
	tracking?: number;
	heading?: boolean;
	uppercase?: boolean;
}

/** The type scale of apps/mobile (HeroUI Native's Typography and the overrides its screens use). */
const TYPES = {
	/** Large title of a tab screen. */
	display: { fontSize: 32, lineHeight: 40, weight: "semibold", tracking: -0.8, heading: true },
	/** Title of an article or a page. */
	title: { fontSize: 30, lineHeight: 38, weight: "semibold", tracking: -0.75, heading: true },
	h3: { fontSize: 24, lineHeight: 32, weight: "semibold", heading: true },
	h4: { fontSize: 20, lineHeight: 28, weight: "semibold", heading: true },
	h5: { fontSize: 18, lineHeight: 28, weight: "semibold", heading: true },
	h6: { fontSize: 16, lineHeight: 24, weight: "semibold", heading: true },
	body: { fontSize: 16, lineHeight: 28, weight: "regular" },
	"body-sm": { fontSize: 14, lineHeight: 24, weight: "regular" },
	"body-xs": { fontSize: 12, lineHeight: 20, weight: "regular" },
	overline: { fontSize: 12, lineHeight: 20, weight: "medium", tracking: 0.6, uppercase: true },
} as const satisfies Record<string, TypeStyle>;

/**
 * A little more room than the text needs. Labels are measured in whole pixels, and rounding their position can
 * make the box one pixel narrower, which is enough to cut "Design" to "Desi…". It rounds to nothing on screen.
 */
const ROUNDING_ROOM = 0.05;

export type TypographyType = keyof typeof TYPES;

export interface TypographyProps {
	children: string;
	type?: TypographyType;
	tone?: keyof Palette;
	weight?: FontWeightName;
	align?: RichTextAlignment;
	/** Clamps the text. 1 also uses the cheaper single-line renderer; do not switch to or from it. */
	lines?: number;
	fontSize?: number;
	lineHeight?: number;
	/** Announced as a heading. Heading types are by default. */
	heading?: boolean;
	layout?: Layout;
}

/** Themed text in Google Sans. For mixed styles or links inside one paragraph use RichText. */
export function Typography({
	children,
	type = "body",
	tone = "foreground",
	weight,
	align,
	lines,
	fontSize,
	lineHeight,
	heading,
	layout,
}: TypographyProps) {
	const palette = usePalette();
	const preset: TypeStyle = TYPES[type];
	const isHeading = heading ?? preset.heading ?? false;
	const text = preset.uppercase ? children.toUpperCase() : children;
	// Capitals would be spelled out letter by letter.
	const label = isHeading || preset.uppercase ? children : undefined;
	const ref = useAccessibility({ label, role: isHeading ? "header" : undefined });
	const props = {
		ref,
		layout: { paddingRight: layout?.paddingHorizontal ?? ROUNDING_ROOM, ...layout },
		color: palette[tone],
		font: FONTS[weight ?? preset.weight],
		fontSize: fontSize ?? preset.fontSize,
		lineHeight: lineHeight ?? preset.lineHeight,
		textAlign: align,
	};

	if (preset.tracking) {
		// The framework's Text has no letter spacing.
		return <RichText {...props} spans={[{ text }]} letterSpacing={preset.tracking} numberOfLines={lines} />;
	}
	if (lines === 1) {
		return (
			<Text {...props} numberOfLines={1} iosRenderer="core-text">
				{text}
			</Text>
		);
	}
	return (
		<Text {...props} numberOfLines={lines}>
			{text}
		</Text>
	);
}
