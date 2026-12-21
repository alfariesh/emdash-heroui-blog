import { ViewTools, type AccessibilityOptions } from "app-readerviews";
import type { ViewSpec } from "nitro-ui-renderer";
import { useCallback, useLayoutEffect, useRef, type RefCallback } from "react";

interface AccessibilityHandlers {
	/** Runs when a screen reader user activates the view. */
	onActivate?: () => void;
	/** Runs when they pick the action named by `actionLabel`. */
	onAction?: () => void;
}

/**
 * Describes a view to VoiceOver and TalkBack: NitroUI 0.7 has no accessibility props, so the app-readerviews
 * module sets them on the native view. Pass the returned ref to that view.
 */
export function useAccessibility(
	{ label, hint, value, role, selected, disabled, hidden, actionLabel }: AccessibilityOptions,
	{ onActivate, onAction }: AccessibilityHandlers = {},
): RefCallback<ViewSpec> {
	const view = useRef<ViewSpec | null>(null);
	const handlers = useRef<AccessibilityHandlers>({ onActivate, onAction });
	const canActivate = onActivate !== undefined;
	const canAct = onAction !== undefined;

	useLayoutEffect(() => {
		handlers.current = { onActivate, onAction };
	});

	useLayoutEffect(() => {
		if (!view.current) return;
		ViewTools.setAccessibility(
			view.current,
			{ label, hint, value, role, selected, disabled, hidden, actionLabel },
			canActivate ? () => handlers.current.onActivate?.() : undefined,
			canAct ? () => handlers.current.onAction?.() : undefined,
		);
	}, [label, hint, value, role, selected, disabled, hidden, actionLabel, canActivate, canAct]);

	return useCallback((instance: ViewSpec | null) => {
		view.current = instance;
	}, []);
}
