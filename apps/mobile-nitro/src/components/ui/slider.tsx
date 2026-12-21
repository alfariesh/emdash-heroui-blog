import { GestureRecognizerState, PanGestureRecognizer, View, type ViewRef } from "nitro-ui-renderer";
import { useLayoutEffect, useRef, useState } from "react";
import { useAccessibility } from "@/lib/use-accessibility";
import { usePalette } from "@/theme/use-theme";

const TRACK_HEIGHT = 20;
const THUMB_WIDTH = 28;
/** Touch area above and below the track. */
const SLOP = 12;

interface SliderProps {
	/** 0–1. Ignored while the reader drags. */
	value: number;
	label: string;
	/** The value in words, for example "1:20 of 4:05". */
	valueText: string;
	/** The value under the finger. */
	onChange?: (value: number) => void;
	/** The value the finger was lifted at. */
	onCommit: (value: number) => void;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** HeroUI slider for a fraction, dragged from anywhere on the track. */
export function Slider({ value, label, valueText, onChange, onCommit }: SliderProps) {
	const palette = usePalette();
	const track = useRef<ViewRef | null>(null);
	const [dragged, setDragged] = useState<number | null>(null);
	const latest = useRef({ value, onChange, onCommit });
	useLayoutEffect(() => {
		latest.current = { value, onChange, onCommit };
	});

	const [pan] = useState(() => {
		const recognizer = new PanGestureRecognizer();
		let origin = 0;
		let current = 0;
		// Vertical drags belong to the page.
		recognizer.gestureRecognizerShouldBegin = (gesture, view) => {
			const { x, y } = gesture.translation(view);
			return Math.abs(x) > Math.abs(y);
		};
		recognizer.onPan = (gesture, view) => {
			const travel = (track.current?.getFrame().width ?? 0) - THUMB_WIDTH;
			if (gesture.state === GestureRecognizerState.Began) origin = clamp(latest.current.value);
			if (gesture.state === GestureRecognizerState.Began || gesture.state === GestureRecognizerState.Changed) {
				current = clamp(origin + (travel > 0 ? gesture.translation(view).x / travel : 0));
				setDragged(current);
				latest.current.onChange?.(current);
				return;
			}
			setDragged(null);
			if (gesture.state === GestureRecognizerState.Ended) latest.current.onCommit(current);
		};
		return recognizer;
	});

	const describe = useAccessibility({ label, value: valueText, role: "adjustable" });
	const shown = clamp(dragged ?? value);

	return (
		<View ref={describe} layout={{ paddingVertical: SLOP, marginVertical: -SLOP }} gestureRecognizers={[pan]}>
			<View
				ref={track}
				layout={{ height: TRACK_HEIGHT, flexDirection: "row", overflow: "hidden" }}
				style={{ background: palette.control, cornerRadius: 12 }}
			>
				<View
					layout={{ minWidth: THUMB_WIDTH, flexGrow: shown, flexShrink: 0, height: TRACK_HEIGHT, padding: 2 }}
					style={{ background: palette.accent, cornerRadius: 12 }}
				>
					<View
						layout={{ width: THUMB_WIDTH - 4, height: TRACK_HEIGHT - 4, alignSelf: "flex-end" }}
						style={{ background: palette.accentForeground, cornerRadius: 10 }}
					/>
				</View>
				<View layout={{ flexGrow: 1 - shown }} />
			</View>
		</View>
	);
}
