import { AnimationCurve, View, type ViewRef } from "nitro-ui-renderer";
import { useEffect, useRef } from "react";
import { createAnimation } from "@/lib/animate";
import { usePalette } from "@/theme/use-theme";
import type { Layout } from "./layout";

const PULSE_SECONDS = 0.9;

// One timer pulses every skeleton on screen, so they stay in step.
const blocks = new Map<ViewRef, ReturnType<typeof createAnimation>>();
let dimmed = false;
let timer: ReturnType<typeof setInterval> | null = null;

function pulse(): void {
	dimmed = !dimmed;
	for (const [block, animate] of blocks) {
		animate(block, PULSE_SECONDS, () => (block.opacity = dimmed ? 0.5 : 1), AnimationCurve.EaseInOut);
	}
}

function register(block: ViewRef): () => void {
	blocks.set(block, createAnimation());
	timer ??= setInterval(pulse, PULSE_SECONDS * 1000);
	return () => {
		blocks.delete(block);
		if (blocks.size === 0 && timer !== null) {
			clearInterval(timer);
			timer = null;
		}
	};
}

interface SkeletonProps {
	layout: Layout;
	cornerRadius?: number;
}

/** A pulsing block where content is loading. */
export function Skeleton({ layout, cornerRadius = 6 }: SkeletonProps) {
	const palette = usePalette();
	const ref = useRef<ViewRef | null>(null);
	useEffect(() => (ref.current ? register(ref.current) : undefined), []);
	return <View ref={ref} layout={layout} style={{ background: palette.surfaceTertiary, cornerRadius }} />;
}
