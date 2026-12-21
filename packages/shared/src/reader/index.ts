/**
 * Rules shared by the two reader apps (apps/mobile and apps/mobile-nitro):
 * read-along timing, resume positions, ad leases, list nesting and text
 * helpers. Pure functions, unit-tested here; storage, players and views stay
 * in the apps. The web app does not use them, so they have their own entry
 * point: `@blog/shared/reader`.
 */
export {
	AD_REFRESH_LEAD_MS,
	adRefreshDelay,
	createAdSnapshot,
	MAX_AD_LEASE_MS,
	type AdSnapshot,
} from "./ad-snapshot";
export {
	groupBlocks,
	isTextBlock,
	type ListItemNode,
	type ListNode,
	type ListType,
	type RenderNode,
} from "./group-blocks";
export * from "./read-along";
export { parsePositions, recordPosition, type ReadingPosition, type ReadingPositions } from "./reading-positions";
export { initials, splitLinks, type TextRun } from "./text";
