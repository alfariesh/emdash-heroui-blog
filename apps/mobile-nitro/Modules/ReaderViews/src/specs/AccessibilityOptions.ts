import type { AccessibilityRole } from "./AccessibilityRole";

/** Screen reader settings for one view. Unset fields go back to the view's own behaviour. */
export interface AccessibilityOptions {
	/** Read instead of the texts inside the view, which becomes a single element. */
	label?: string;
	hint?: string;
	/** Current value, for example "1.25×". */
	value?: string;
	role?: AccessibilityRole;
	selected?: boolean;
	disabled?: boolean;
	/** Skips the view and everything inside it. */
	hidden?: boolean;
	/** Name of an extra action, performed by the `onAction` callback of ViewTools.setAccessibility. */
	actionLabel?: string;
}
