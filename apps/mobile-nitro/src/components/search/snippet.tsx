import { parseSnippet } from "@blog/shared";
import { RichText } from "app-readerviews";
import { processColor } from "nitro-ui-renderer";
import { FONTS } from "@/theme/fonts";
import { usePalette } from "@/theme/use-theme";

interface SnippetProps {
	html: string | null;
	title: string;
}

/**
 * Search match context. The API sends escaped text with `<mark>` around matches; parseSnippet() turns it into
 * segments, so no HTML engine is needed.
 */
export function Snippet({ html, title }: SnippetProps) {
	const palette = usePalette();
	const segments = parseSnippet(html);
	const plain = segments.map((segment) => segment.text).join("").trim();
	// Some matches only hit the title; repeating it under itself adds nothing.
	if (!plain || plain.toLowerCase() === title.trim().toLowerCase()) return null;

	return (
		<RichText
			spans={segments.map(({ text, highlight }) =>
				highlight
					? {
							text,
							font: FONTS.semibold,
							color: processColor(palette.accent),
							backgroundColor: processColor(palette.accentSoft),
						}
					: { text },
			)}
			color={palette.muted}
			font={FONTS.regular}
			fontSize={14}
			lineHeight={24}
			numberOfLines={3}
		/>
	);
}
