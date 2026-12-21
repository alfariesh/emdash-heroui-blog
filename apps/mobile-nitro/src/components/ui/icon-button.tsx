import { View } from "nitro-ui-renderer";
import type { IconImage } from "@/lib/icons";
import type { Palette } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";
import { Glass } from "./glass";
import { Icon } from "./icon";
import type { Layout } from "./layout";
import { Pressable } from "./pressable";

const SIZE = 40;
/** Extra touch area around the button, so the target is 48 points. */
const SLOP = 4;

interface IconButtonProps {
	icon: IconImage;
	label: string;
	onPress: () => void;
	tone?: keyof Palette;
	/** Selected state, for example a saved bookmark (announced to screen readers). */
	selected?: boolean;
	disabled?: boolean;
	/** `glass` floats over images and content, `filled` is a neutral button, `plain` has no background. */
	variant?: "glass" | "filled" | "plain";
	iconSize?: number;
	layout?: Layout;
}

/** A round button with only an icon. */
export function IconButton({
	icon,
	label,
	onPress,
	tone = "foreground",
	selected,
	disabled,
	variant = "glass",
	iconSize = 20,
	layout,
}: IconButtonProps) {
	const palette = usePalette();
	return (
		<Pressable
			label={label}
			onPress={onPress}
			selected={selected}
			disabled={disabled}
			layout={{ padding: SLOP, margin: -SLOP, ...layout }}
		>
			<View
				layout={{ width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center" }}
				style={{ background: variant === "filled" ? palette.control : undefined, cornerRadius: SIZE / 2 }}
			>
				{variant === "glass" ? <Glass cornerRadius={SIZE / 2} /> : null}
				<Icon icon={icon} size={iconSize} tone={tone} />
			</View>
		</Pressable>
	);
}
