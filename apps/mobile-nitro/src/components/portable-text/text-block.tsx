import type { ApiPortableTextMarkDef, ApiPortableTextSpan, ApiPortableTextTextBlock } from "@blog/shared";
import { wordRange } from "@blog/shared/reader";
import { RichText, type RichTextSpan } from "app-readerviews";
import { processColor, View, type ViewRef } from "nitro-ui-renderer";
import { useEffect, useEffectEvent, useMemo, useRef } from "react";
import { useReadAlongWord } from "@/lib/article-audio";
import { useAccessibility } from "@/lib/use-accessibility";
import { usePlayFromHere } from "@/lib/use-play-from-here";
import { FONTS, type FontWeightName } from "@/theme/fonts";
import { withAlpha, type Palette } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";
import { ReadAlongTint } from "./read-along-tint";

interface BlockStyle {
	fontSize: number;
	lineHeight: number;
	marginTop?: number;
	weight?: FontWeightName;
	letterSpacing?: number;
	/** Opacity of the foreground colour. */
	alpha?: number;
	muted?: boolean;
	uppercase?: boolean;
	heading?: boolean;
}

/** Article typography, tuned for long reading (the web uses 17px / 1.8). */
const NORMAL: BlockStyle = { fontSize: 17, lineHeight: 30, alpha: 0.9 };
const STYLES: Record<string, BlockStyle> = {
	normal: NORMAL,
	h1: { fontSize: 28, lineHeight: 36, marginTop: 16, weight: "semibold", letterSpacing: -0.7, heading: true },
	h2: { fontSize: 24, lineHeight: 32, marginTop: 24, weight: "semibold", letterSpacing: -0.6, heading: true },
	h3: { fontSize: 20, lineHeight: 28, marginTop: 16, weight: "semibold", letterSpacing: -0.5, heading: true },
	h4: { fontSize: 18, lineHeight: 28, marginTop: 8, weight: "semibold", heading: true },
	h5: { fontSize: 17, lineHeight: 28, weight: "semibold", heading: true },
	h6: {
		fontSize: 15,
		lineHeight: 24,
		weight: "semibold",
		letterSpacing: 0.4,
		muted: true,
		uppercase: true,
		heading: true,
	},
	blockquote: { fontSize: 18, lineHeight: 32, alpha: 0.8 },
};

/** Lets the article's narration highlight the blocks it reads (see lib/article-audio.ts). */
export interface ReadAlong {
	/** Post whose narration the blocks belong to. */
	slug: string;
	/** A block has started being read: the screen may scroll it into view. */
	onActiveBlock: (view: ViewRef) => void;
}

interface TextBlockProps {
	block: ApiPortableTextTextBlock;
	onLink: (href: string) => void;
	readAlong?: ReadAlong;
}

/** A paragraph, heading or quote with its marks. */
export function TextBlock({ readAlong, ...props }: TextBlockProps) {
	if (readAlong) return <ReadAlongTextBlock {...props} readAlong={readAlong} />;
	return <TextBlockContent {...props} />;
}

/** A text block that follows the narration, and plays from here on a long press. */
function ReadAlongTextBlock({ readAlong, block, onLink }: TextBlockProps & { readAlong: ReadAlong }) {
	const word = useReadAlongWord(readAlong.slug, block._key);
	const playFromHere = usePlayFromHere(readAlong.slug, block._key);
	const view = useRef<ViewRef | null>(null);
	const active = word !== null;
	const onActive = useEffectEvent(() => {
		if (view.current) readAlong.onActiveBlock(view.current);
	});

	useEffect(() => {
		if (active) onActive();
	}, [active]);

	return (
		<ReadAlongTint ref={view} active={active} onLongPress={playFromHere}>
			<TextBlockContent block={block} onLink={onLink} word={word} onPlayFromHere={playFromHere} />
		</ReadAlongTint>
	);
}

interface TextBlockContentProps extends Omit<TextBlockProps, "readAlong"> {
	/** Index of the word being read; null or -1 marks none. */
	word?: number | null;
	onPlayFromHere?: () => void;
}

function TextBlockContent({ block, onLink, word = null, onPlayFromHere }: TextBlockContentProps) {
	const palette = usePalette();
	const name = block.style ?? "normal";
	const style = STYLES[name] ?? NORMAL;
	const spans = useMemo(() => toSpans(block, style, palette), [block, style, palette]);
	const range = word === null ? null : wordRange(block.children.map((span) => span.text), word);
	const describe = useAccessibility(
		{ role: style.heading ? "header" : undefined, actionLabel: onPlayFromHere ? "Play from here" : undefined },
		{ onAction: onPlayFromHere },
	);

	const text = (
		<RichText
			ref={describe}
			spans={spans}
			highlight={range ? { ...range, color: withAlpha(palette.accent, 0.25) } : undefined}
			onLinkPress={onLink}
			// Selection gives way while the narration plays: both start with a long press.
			selectable={!onPlayFromHere}
			color={style.muted ? palette.muted : withAlpha(palette.foreground, style.alpha ?? 1)}
			font={FONTS[style.weight ?? "regular"]}
			fontSize={style.fontSize}
			lineHeight={style.lineHeight}
			letterSpacing={style.letterSpacing}
			layout={{ marginTop: style.marginTop }}
		/>
	);

	if (name !== "blockquote") return text;
	return (
		<View layout={{ flexDirection: "row", gap: 16 }}>
			<View layout={{ width: 2 }} style={{ background: palette.accent }} />
			<View layout={{ flex: 1 }}>{text}</View>
		</View>
	);
}

function toSpans(block: ApiPortableTextTextBlock, style: BlockStyle, palette: Palette): RichTextSpan[] {
	const defs = new Map<string, ApiPortableTextMarkDef>();
	for (const def of block.markDefs ?? []) defs.set(def._key, def);
	return block.children.map((span) => toSpan(span, defs, style, palette));
}

function toSpan(
	span: ApiPortableTextSpan,
	defs: Map<string, ApiPortableTextMarkDef>,
	style: BlockStyle,
	palette: Palette,
): RichTextSpan {
	const text = style.uppercase ? span.text.toUpperCase() : span.text;
	const marks = span.marks ?? [];
	if (marks.length === 0) return { text };

	let href: string | undefined;
	for (const mark of marks) {
		const def = defs.get(mark);
		if (def?._type === "link" && typeof def.href === "string") href = def.href;
	}
	const has = (mark: string) => marks.includes(mark);
	const code = has("code");
	const strong = has("strong");
	const emphasis = has("em");
	const raised = has("superscript");
	const lowered = has("subscript");

	const result: RichTextSpan = { text };
	if (code) {
		result.monospace = true;
		result.backgroundColor = processColor(palette.control);
	} else if (strong) {
		// Google Sans has no bold italic file: slant the semibold one.
		result.font = FONTS.semibold;
		result.slanted = emphasis;
	} else if (emphasis) {
		result.font = FONTS.italic;
	} else if (href) {
		result.font = FONTS.medium;
	}
	if (raised || lowered) {
		result.fontSize = 12;
		result.baselineOffset = raised ? 5 : -3;
	} else if (code) {
		result.fontSize = 15;
	}
	if (href) result.color = processColor(palette.accent);
	else if (code || strong) result.color = processColor(palette.foreground);
	result.underline = has("underline") || href !== undefined;
	result.strikethrough = has("strike-through");
	result.link = href;
	return result;
}
