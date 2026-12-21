import { Android, iOS, type HybridObject } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";
import type { AccessibilityOptions } from "./AccessibilityOptions";

export * from "#nitro/ViewTools";

/** Things NitroUI 0.7 views cannot do themselves: accessibility and programmatic scrolling. */
@iOS({ language: "swift", implementation: { className: "HybridViewTools" } })
@Android({ language: "kotlin", implementation: { className: "HybridViewTools" } })
export declare class ViewTools extends HybridObject {
	/**
	 * Describes a view to screen readers.
	 * @param onActivate Runs when a screen reader user activates the view.
	 * @param onAction Runs when they pick the action named by `options.actionLabel`.
	 */
	static setAccessibility(
		view: View,
		options: AccessibilityOptions,
		onActivate: (() => void) | undefined,
		onAction: (() => void) | undefined,
	): void;

	/** Reads a message aloud when a screen reader is on. */
	static announce(message: string): void;

	/**
	 * Scrolls `view`, or the first scroll view or list inside it, to a content offset in points.
	 * The offset is clamped to the scrollable range. Lists only support 0 (the top).
	 */
	static scrollTo(view: View, offset: number, animated: boolean): void;
}
