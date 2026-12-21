import type { SharedViewProps } from "nitro-ui-renderer";

/** Flexbox and size props of a NitroUI view. */
export type Layout = NonNullable<SharedViewProps["layout"]>;

/** Covers the parent, out of the flex flow. */
export const FILL: Layout = { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 };

/** Corner radii shared with apps/mobile and the web: cards are 24, images inside them 16. */
export const RADIUS = { md: 6, lg: 8, xl: 12, "2xl": 16, "3xl": 24, field: 14, full: 999 } as const;
