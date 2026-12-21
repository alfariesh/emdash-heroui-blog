/**
 * A run of text with one style. Colors are `0xRRGGBBAA` numbers (`processColor`).
 * Fonts are the asset names an imported .ttf file resolves to.
 */
export interface RichTextSpan {
	text: string;
	/** Font asset. The paragraph's font when unset. */
	font?: string;
	/** Uses the platform's monospaced font instead of a font asset. */
	monospace?: boolean;
	/** Slants an upright font, for styles that have no italic file. */
	slanted?: boolean;
	/** Same units as the paragraph's fontSize. The paragraph's size when unset. */
	fontSize?: number;
	color?: number;
	backgroundColor?: number;
	underline?: boolean;
	strikethrough?: boolean;
	/** Raises (positive) or lowers (negative) the run, in the units of fontSize. */
	baselineOffset?: number;
	/** Reported to the link callback when the run is tapped. */
	link?: string;
}
