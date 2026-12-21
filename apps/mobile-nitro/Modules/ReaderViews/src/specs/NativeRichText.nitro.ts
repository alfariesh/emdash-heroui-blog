import { Android, iOS } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";
import type { RichTextAlignment } from "./RichTextAlignment";
import type { RichTextSpan } from "./RichTextSpan";

export * from "#nitro/NativeRichText";

/** A paragraph of styled runs with tappable links and text selection. */
@iOS({ language: "swift", implementation: { className: "HybridNativeRichText" } })
@Android({ language: "kotlin", implementation: { className: "HybridNativeRichText" } })
export declare class NativeRichText extends View {
	public constructor();

	setSpans(spans: RichTextSpan[]): void;
	/**
	 * Marks the characters from `start` up to `end` (UTF-16 offsets into the joined spans) with a
	 * background color, without laying the text out again. An empty range removes the mark.
	 */
	setHighlight(start: number, end: number, color: number): void;
	setOnLinkPress(callback: ((url: string) => void) | undefined): void;

	/** Text color as 0xRRGGBBAA. */
	color: number;
	/** Points on iOS and scaled pixels on Android, like the framework's Label. */
	fontSize: number;
	lineHeight?: number;
	/** Extra space between characters, in the units of fontSize. */
	letterSpacing: number;
	/** Font asset for runs without their own. The system font when unset. */
	font?: string;
	textAlign: RichTextAlignment;
	/** Maximum number of lines, 0 for no limit. Longer text ends in an ellipsis. */
	numberOfLines: number;
	/** False keeps every line of the text whole, however wide that makes the view. For code that scrolls sideways. */
	wraps: boolean;
	/** Lets the reader select and copy the text. */
	selectable: boolean;
}
