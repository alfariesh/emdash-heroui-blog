import { GestureRecognizerState, LongPressGestureRecognizer, View, type ViewRef } from "nitro-ui-renderer";
import { useLayoutEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { RADIUS } from "@/components/ui/layout";
import { withAlpha } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";

/** How far the tint reaches past the text on both sides. */
const BLEED = 8;

interface ReadAlongTintProps {
	/** The narration is reading this block. */
	active: boolean;
	onLongPress: (() => void) | undefined;
	children: ReactNode;
	ref?: Ref<ViewRef>;
}

/**
 * The tint behind the block being read: barely there, the word on top of it is the one to follow. The wrapper
 * is always there, with its padding pulled out by a negative margin, so the tint never shifts the layout.
 */
export function ReadAlongTint({ active, onLongPress, children, ref }: ReadAlongTintProps) {
	const palette = usePalette();
	const handler = useRef(onLongPress);
	useLayoutEffect(() => {
		handler.current = onLongPress;
	});
	const [recognizers] = useState(() => {
		const hold = new LongPressGestureRecognizer();
		hold.onLongPress = ({ state }) => {
			if (state === GestureRecognizerState.Began) handler.current?.();
		};
		return [hold];
	});

	return (
		<View
			ref={ref}
			layout={{ marginHorizontal: -BLEED, paddingHorizontal: BLEED }}
			style={{ background: active ? withAlpha(palette.accent, 0.07) : undefined, cornerRadius: RADIUS.lg }}
			gestureRecognizers={onLongPress ? recognizers : undefined}
		>
			{children}
		</View>
	);
}
