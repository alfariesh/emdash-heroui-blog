import { ProgressRing, type NativeProgressRing } from "app-readerviews";
import { useEffect, useRef } from "react";
import { useAccessibility } from "@/lib/use-accessibility";
import { withAlpha, type Palette } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";

const DEGREES_PER_SECOND = 360;

interface SpinnerProps {
	size?: number;
	tone?: keyof Palette;
	label?: string;
}

/** An indeterminate progress ring. */
export function Spinner({ size = 24, tone = "accent", label = "Loading" }: SpinnerProps) {
	const palette = usePalette();
	const ring = useRef<NativeProgressRing | null>(null);
	const describe = useAccessibility({ label });

	useEffect(() => {
		let frame = 0;
		const start = performance.now();
		const turn = (now: number) => {
			ring.current?.setRotation((((now - start) / 1000) * DEGREES_PER_SECOND) % 360);
			frame = requestAnimationFrame(turn);
		};
		frame = requestAnimationFrame(turn);
		return () => cancelAnimationFrame(frame);
	}, []);

	return (
		<ProgressRing
			ref={(instance) => {
				ring.current = instance;
				describe(instance);
			}}
			progress={0.28}
			lineWidth={Math.max(2, size / 10)}
			color={palette[tone]}
			trackColor={withAlpha(palette[tone], 0.18)}
			layout={{ width: size, height: size }}
		/>
	);
}
