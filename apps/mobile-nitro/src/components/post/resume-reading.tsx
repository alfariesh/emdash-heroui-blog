import { useSafeAreaInsets, View } from "nitro-ui-renderer";
import { Glass } from "@/components/ui/glass";
import { Icon } from "@/components/ui/icon";
import { Presence } from "@/components/ui/presence";
import { Pressable } from "@/components/ui/pressable";
import { Typography } from "@/components/ui/typography";
import { BookOpenIcon, CloseIcon } from "@/lib/icons";

const HEIGHT = 46;

interface ResumeReadingProps {
	visible: boolean;
	/** Share of the body read on the last visit, 0–1. */
	progress: number;
	onResume: () => void;
	onDismiss: () => void;
	/** Extra distance from the bottom safe area, e.g. above the audio mini player. */
	bottomOffset: number;
}

/** Floating "Continue reading" pill at the bottom of the article: jumps back to where the last visit ended. */
export function ResumeReading({ visible, progress, onResume, onDismiss, bottomOffset }: ResumeReadingProps) {
	const { bottom } = useSafeAreaInsets();
	const percent = Math.round(progress * 100);

	return (
		<Presence
			visible={visible}
			layout={{ position: "absolute", left: 0, right: 0, bottom: bottom + 16 + bottomOffset, alignItems: "center" }}
		>
			<View layout={{ height: HEIGHT, flexDirection: "row", alignItems: "center" }}>
				<Glass cornerRadius={HEIGHT / 2} />
				<Pressable
					label={`Continue reading from ${percent}%`}
					onPress={onResume}
					layout={{
						height: HEIGHT,
						flexDirection: "row",
						alignItems: "center",
						gap: 8,
						paddingLeft: 16,
						paddingRight: 4,
					}}
				>
					<Icon icon={BookOpenIcon} size={18} tone="accent" />
					<Typography type="body-sm" weight="semibold" lines={1}>
						Continue reading
					</Typography>
					<Typography type="body-sm" tone="muted" lines={1}>
						{`${percent}%`}
					</Typography>
				</Pressable>
				<Pressable
					label="Close"
					onPress={onDismiss}
					layout={{ width: 44, height: HEIGHT, alignItems: "center", justifyContent: "center" }}
				>
					<Icon icon={CloseIcon} size={16} tone="muted" />
				</Pressable>
			</View>
		</Presence>
	);
}
