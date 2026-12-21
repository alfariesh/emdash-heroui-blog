import { AnimationCurve, View, type ViewRef } from "nitro-ui-renderer";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createAnimation } from "@/lib/animate";
import type { Layout } from "./layout";

const ENTER_SECONDS = 0.22;
const EXIT_SECONDS = 0.18;
/** Distance the content rises while it appears. */
const RISE = 16;

interface PresenceProps {
	visible: boolean;
	/** Keep it renderable while `visible` is false: it stays on screen until the exit has played. */
	children: ReactNode;
	layout?: Layout;
}

/** Fades and slides a floating control in and out, and unmounts it in between. */
export function Presence({ visible, children, layout }: PresenceProps) {
	const view = useRef<ViewRef | null>(null);
	const [animate] = useState(createAnimation);
	const [mounted, setMounted] = useState(visible);
	if (visible && !mounted) setMounted(true);

	useLayoutEffect(() => {
		const target = view.current;
		if (!target) return;
		const show = () => {
			target.opacity = 1;
			target.setTranslation(0, 0, 0);
		};
		const hide = () => {
			target.opacity = 0;
			target.setTranslation(0, RISE, 0);
		};
		if (visible) {
			animate(target, ENTER_SECONDS, show);
			return;
		}
		animate(target, EXIT_SECONDS, hide, AnimationCurve.EaseIn);
		const timer = setTimeout(() => setMounted(false), EXIT_SECONDS * 1000);
		return () => clearTimeout(timer);
	}, [visible, animate]);

	if (!mounted) return null;
	return (
		<View
			ref={view}
			layout={layout}
			style={{ opacity: 0, translateY: RISE }}
			isUserInteractionEnabled={visible}
		>
			{children}
		</View>
	);
}
