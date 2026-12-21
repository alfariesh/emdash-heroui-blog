import { useSafeAreaInsets, View } from "nitro-ui-renderer";
import { CheckIcon } from "@/lib/icons";
import { useToast } from "@/lib/toast";
import { usePalette } from "@/theme/use-theme";
import { Icon } from "./icon";
import { RADIUS } from "./layout";
import { Presence } from "./presence";
import { Typography } from "./typography";

/** Draws the current toast above everything else. Touches pass through it. */
export function ToastHost() {
	const palette = usePalette();
	const { bottom } = useSafeAreaInsets();
	const { toast, visible } = useToast();
	if (!toast) return null;

	return (
		<View
			layout={{ position: "absolute", left: 16, right: 16, bottom: bottom + 16 }}
			isUserInteractionEnabled={false}
		>
			<Presence visible={visible}>
				<View
					layout={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 16, borderWidth: 1 }}
					style={{
						background: palette.overlay,
						borderColor: palette.border,
						cornerRadius: RADIUS["3xl"],
						boxShadow: [{ offsetX: 0, offsetY: 4, blurRadius: 16, color: "#0000001f" }],
					}}
				>
					{toast.success ? <Icon icon={CheckIcon} size={20} tone="success" /> : null}
					<Typography weight="medium" lineHeight={24} layout={{ flex: 1 }}>
						{toast.label}
					</Typography>
				</View>
			</Presence>
		</View>
	);
}
