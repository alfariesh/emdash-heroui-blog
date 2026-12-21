import {
	processColor,
	registerView,
	viewPropsSetters,
	type ColorValue,
	type FontAsset,
	type SharedViewProps,
} from "nitro-ui-renderer";
import { NativeRichText } from "./specs/NativeRichText.nitro";
import type { RichTextAlignment } from "./specs/RichTextAlignment";
import type { RichTextSpan } from "./specs/RichTextSpan";

/** Characters to mark, as UTF-16 offsets into the joined spans. */
export interface RichTextHighlight {
	start: number;
	end: number;
	color: ColorValue;
}

/** Props for {@link RichText}. */
export interface RichTextProps extends Omit<SharedViewProps, "children"> {
	spans: RichTextSpan[];
	/** A mark that moves often, such as the word being read aloud. Changing it does not lay out the text. */
	highlight?: RichTextHighlight;
	/** Receives a span's `link` when the reader taps it. */
	onLinkPress?: (url: string) => void;
	color?: ColorValue;
	fontSize?: number;
	lineHeight?: number;
	letterSpacing?: number;
	font?: FontAsset;
	textAlign?: RichTextAlignment;
	numberOfLines?: number;
	/** False keeps every line whole, for code in a sideways scroll view. True by default. */
	wraps?: boolean;
	selectable?: boolean;
}

declare module "nitro-ui-renderer" {
	interface ViewDefinitionMap {
		RichText: { view: NativeRichText; props: RichTextProps };
	}
}

/** One paragraph with inline styles, links and selection: what the framework's Text (plain strings only) lacks. */
export const RichText = registerView("RichText", () => new NativeRichText(), {
	...viewPropsSetters,
	spans: (view, spans) => view.setSpans(spans),
	highlight: (view, highlight) => {
		if (highlight) view.setHighlight(highlight.start, highlight.end, processColor(highlight.color));
		else view.setHighlight(0, 0, 0);
	},
	onLinkPress: (view, callback) => view.setOnLinkPress(callback),
	color: (view, color) => {
		view.color = color === undefined ? 0x000000ff : processColor(color);
	},
	fontSize: (view, size) => {
		view.fontSize = size ?? 17;
	},
	lineHeight: (view, height) => {
		view.lineHeight = height;
	},
	letterSpacing: (view, spacing) => {
		view.letterSpacing = spacing ?? 0;
	},
	font: (view, font) => {
		view.font = font;
	},
	textAlign: (view, alignment) => {
		view.textAlign = alignment ?? "start";
	},
	numberOfLines: (view, lines) => {
		view.numberOfLines = lines ?? 0;
	},
	wraps: (view, wraps) => {
		view.wraps = wraps ?? true;
	},
	selectable: (view, selectable) => {
		view.selectable = selectable ?? false;
	},
});
