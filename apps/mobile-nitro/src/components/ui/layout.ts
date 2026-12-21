import type { SharedViewProps } from "nitro-ui-renderer";

/** Flexbox and size props of a NitroUI view. */
export type Layout = NonNullable<SharedViewProps["layout"]>;

/** Covers the parent, out of the flex flow. */
export const FILL: Layout = { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 };

/** Corner radii shared with apps/mobile and the web: cards are 24, images inside them 16. */
export const RADIUS = { md: 6, lg: 8, xl: 12, "2xl": 16, "3xl": 24, field: 14, full: 999 } as const;

/**
 * For the content of a view that scrolls sideways: as wide as what is in it. The layout engine caps an
 * automatic width at the viewport minus the margins, so the content would end at the screen's edge and
 * nothing would scroll; a large negative margin lifts the cap.
 */
export const NATURAL_WIDTH: Layout = { flexShrink: 0, marginRight: -20_000 };
