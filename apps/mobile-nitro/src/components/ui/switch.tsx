import { View, type ViewRef } from "nitro-ui-renderer";
import { useLayoutEffect, useRef, useState } from "react";
import { createAnimation } from "@/lib/animate";
import { usePalette } from "@/theme/use-theme";

const TRACK = { width: 48, height: 24 };
const THUMB = { width: 28, height: 20 };
const INSET = 2;
const TRAVEL = TRACK.width - THUMB.width - INSET * 2;

interface SwitchTrackProps {
	on: boolean;
}

/**
 * The visual part of a HeroUI switch. The touch target and the screen reader description belong to the row
 * around it (a Pressable with `role="switch"`).
 */
export function SwitchTrack({ on }: SwitchTrackProps) {
	const palette = usePalette();
	const thumb = useRef<ViewRef | null>(null);
	const mounted = useRef(false);
	const [animate] = useState(createAnimation);

	useLayoutEffect(() => {
		const view = thumb.current;
		if (!view) return;
		const move = () => view.setTranslation(on ? TRAVEL : 0, 0, 0);
		if (mounted.current) animate(view, 0.18, move);
		else move();
		mounted.current = true;
	}, [on, animate]);

	return (
		<View
			layout={{ ...TRACK, padding: INSET }}
			style={{ background: on ? palette.accent : palette.control, cornerRadius: TRACK.height / 2 }}
			isUserInteractionEnabled={false}
		>
			<View
				ref={thumb}
				layout={THUMB}
				style={{ background: on ? palette.accentForeground : palette.surface, cornerRadius: THUMB.height / 2 }}
			/>
		</View>
	);
}
