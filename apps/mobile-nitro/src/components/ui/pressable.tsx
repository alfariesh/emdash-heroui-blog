import type { AccessibilityRole } from "app-readerviews";
import {
	AnimationCurve,
	GestureRecognizerState,
	LongPressGestureRecognizer,
	TapGestureRecognizer,
	View,
	type ViewProps,
	type ViewSpec,
} from "nitro-ui-renderer";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createAnimation } from "@/lib/animate";
import { useAccessibility } from "@/lib/use-accessibility";
import type { Layout } from "./layout";

type PressFeedback = "scale" | "dim" | "none";

interface PressHandlers {
	onPress: () => void;
	/** Runs shortly after touch down, for example to prefetch. */
	onPressIn?: () => void;
	onLongPress?: () => void;
}

export interface PressableProps extends PressHandlers {
	children?: ReactNode;
	/** What screen readers announce instead of the texts inside. */
	label: string;
	hint?: string;
	value?: string;
	role?: AccessibilityRole;
	selected?: boolean;
	disabled?: boolean;
	/** Name of the long press action for screen readers, for example "Play from here". */
	longPressLabel?: string;
	/** How the view answers a touch: cards shrink a little, rows and small controls dim. */
	feedback?: PressFeedback;
	layout?: Layout;
	style?: ViewProps["style"];
}

/** Seconds before a touch counts as a press, so a scroll that starts on a card does not flash it. */
const PRESS_DELAY = 0.06;
const LONG_PRESS_DELAY = 0.45;
/** Points a pressed view may move on screen before the touch is taken for a scroll. */
const SCROLL_TOLERANCE = 2;

function centerY(view: ViewSpec): number {
	const { y, height } = view.getFrameInWindow();
	return y + height / 2;
}

function showPressed(
	animate: ReturnType<typeof createAnimation>,
	view: ViewSpec,
	feedback: PressFeedback,
	pressed: boolean,
): void {
	if (feedback === "none") return;
	animate(
		view,
		0.15,
		() => {
			if (feedback === "dim") {
				view.opacity = pressed ? 0.6 : 1;
			} else {
				const scale = pressed ? 0.98 : 1;
				view.setScale(scale, scale, 1);
			}
		},
		AnimationCurve.EaseOut,
	);
}

/** The recognizers behind one Pressable. They live as long as the view and read the latest handlers. */
function createRecognizers(handlers: { current: PressHandlers & { feedback: PressFeedback } }) {
	const tap = new TapGestureRecognizer();
	tap.onTap = () => handlers.current.onPress();

	const animate = createAnimation();
	let restingY: number | null = null;
	const press = new LongPressGestureRecognizer();
	press.minimumPressDuration = PRESS_DELAY;
	press.allowableMovement = 8;
	// Only feedback: it must never keep a tap, a scroll or a long press from happening.
	press.shouldRecognizeSimultaneouslyWith = () => true;
	press.onLongPress = ({ state }, view) => {
		if (state === GestureRecognizerState.Began) {
			restingY = centerY(view);
			showPressed(animate, view, handlers.current.feedback, true);
			handlers.current.onPressIn?.();
			return;
		}
		if (restingY === null) return;
		const scrolled = Math.abs(centerY(view) - restingY) > SCROLL_TOLERANCE;
		if (state === GestureRecognizerState.Changed && !scrolled) return;
		restingY = null;
		showPressed(animate, view, handlers.current.feedback, false);
	};

	const hold = new LongPressGestureRecognizer();
	hold.minimumPressDuration = LONG_PRESS_DELAY;
	hold.onLongPress = ({ state }) => {
		if (state === GestureRecognizerState.Began) handlers.current.onLongPress?.();
	};

	return { tap, press, hold };
}

/** A touchable view with press feedback and a screen reader description. */
export function Pressable({
	children,
	onPress,
	onPressIn,
	onLongPress,
	label,
	hint,
	value,
	role = "button",
	selected,
	disabled = false,
	longPressLabel,
	feedback = "dim",
	layout,
	style,
}: PressableProps) {
	const handlers = useRef({ onPress, onPressIn, onLongPress, feedback });
	const [recognizers] = useState(() => createRecognizers(handlers));
	useLayoutEffect(() => {
		handlers.current = { onPress, onPressIn, onLongPress, feedback };
	});

	const ref = useAccessibility(
		{ label, hint, value, role, selected, disabled, actionLabel: onLongPress ? longPressLabel : undefined },
		{ onActivate: disabled ? undefined : onPress, onAction: onLongPress },
	);

	const { tap, press, hold } = recognizers;
	return (
		<View
			ref={ref}
			layout={layout}
			style={disabled ? { ...style, opacity: 0.5 } : style}
			isUserInteractionEnabled={!disabled}
			gestureRecognizers={onLongPress ? [tap, press, hold] : [tap, press]}
		>
			{children}
		</View>
	);
}
