import { Platform } from "nitro-ui-core";
import { useSafeAreaInsets, View } from "nitro-ui-renderer";
import type { ReactNode } from "react";
import { ArrowLeftIcon } from "@/lib/icons";
import { router } from "@/navigation/router";
import { usePalette } from "@/theme/use-theme";
import { IconButton } from "./icon-button";
import { Typography } from "./typography";

const BAR_HEIGHT = 52;
const BUTTON = 40;

interface StackScreenProps {
	title: string;
	children: ReactNode;
}

/**
 * A pushed screen with a flat bar on the page background: back button and title. The native bar is hidden
 * because it cannot take the blog's font and colours; the swipe and system back gestures stay native.
 */
export function StackScreen({ title, children }: StackScreenProps) {
	const palette = usePalette();
	const { top } = useSafeAreaInsets();
	return (
		<View layout={{ flex: 1, paddingTop: top }} style={{ background: palette.background }}>
			<View layout={{ height: BAR_HEIGHT, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12 }}>
				<IconButton icon={ArrowLeftIcon} label="Back" variant="plain" iconSize={24} onPress={() => router.back()} />
				<Typography
					type="h6"
					fontSize={17}
					lines={1}
					align={Platform.OS === "ios" ? "center" : "start"}
					layout={{ flex: 1 }}
				>
					{title}
				</Typography>
				{/* As wide as the back button, so a centred title is centred on the screen. */}
				<View layout={{ width: BUTTON }} />
			</View>
			{children}
		</View>
	);
}
