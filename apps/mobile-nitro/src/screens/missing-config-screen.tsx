import { RichText } from "app-readerviews";
import { View } from "nitro-ui-renderer";
import { StateView } from "@/components/ui/state-view";
import { InformationIcon } from "@/lib/icons";
import { usePalette } from "@/theme/use-theme";

/** Shown when no API origin is configured (a release build without NITRO_PUBLIC_API_URL). */
export function MissingConfigScreen() {
	const palette = usePalette();
	return (
		<View layout={{ flex: 1, justifyContent: "center" }} style={{ background: palette.background }}>
			<StateView
				icon={InformationIcon}
				title="Server address is not set"
				description="This app does not know where to load posts from."
			/>
			{__DEV__ ? (
				<RichText
					spans={[{ text: "NITRO_PUBLIC_API_URL=https://blog.example.com", monospace: true }]}
					color={palette.foreground}
					fontSize={13}
					lineHeight={20}
					textAlign="center"
					layout={{ marginHorizontal: 16 }}
				/>
			) : null}
		</View>
	);
}
