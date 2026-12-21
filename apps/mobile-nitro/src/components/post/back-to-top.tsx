import { ProgressRing, type NativeProgressRing } from "app-readerviews";
import { useSafeAreaInsets, View } from "nitro-ui-renderer";
import { useRef } from "react";
import { Glass } from "@/components/ui/glass";
import { Icon } from "@/components/ui/icon";
import { FILL } from "@/components/ui/layout";
import { Presence } from "@/components/ui/presence";
import { Pressable } from "@/components/ui/pressable";
import { ArrowUpIcon } from "@/lib/icons";
import { useSignalEffect, type Signal } from "@/lib/signal";
import { usePalette } from "@/theme/use-theme";

export const BACK_TO_TOP_SIZE = 48;

interface BackToTopProps {
	visible: boolean;
	/** 0–1 share of the article read, drawn as the ring around the button. */
	progress: Signal<number>;
	onPress: () => void;
}

/** Floating back-to-top button with a reading-progress ring. */
export function BackToTop({ visible, progress, onPress }: BackToTopProps) {
	const { bottom } = useSafeAreaInsets();
	return (
		<Presence visible={visible} layout={{ position: "absolute", right: 16, bottom: bottom + 16 }}>
			<Pressable
				label="Back to top"
				onPress={onPress}
				layout={{
					width: BACK_TO_TOP_SIZE,
					height: BACK_TO_TOP_SIZE,
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				<Glass cornerRadius={BACK_TO_TOP_SIZE / 2} />
				<ReadingRing progress={progress} />
				<Icon icon={ArrowUpIcon} size={20} />
			</Pressable>
		</Presence>
	);
}

/** Mounted only while the button shows, and always starts from the current progress. */
function ReadingRing({ progress }: { progress: Signal<number> }) {
	const palette = usePalette();
	const ring = useRef<NativeProgressRing | null>(null);
	useSignalEffect(progress, (value) => {
		if (ring.current) ring.current.progress = value;
	});
	return (
		<View layout={FILL} isUserInteractionEnabled={false}>
			<ProgressRing ref={ring} lineWidth={2.5} color={palette.accent} trackColor={palette.border} layout={FILL} />
		</View>
	);
}
