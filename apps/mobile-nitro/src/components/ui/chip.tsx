import { View, type ViewProps } from "nitro-ui-renderer";
import type { ReactNode } from "react";
import type { IconImage } from "@/lib/icons";
import { usePalette } from "@/theme/use-theme";
import { Icon } from "./icon";
import type { Layout } from "./layout";
import { Pressable } from "./pressable";
import { Typography } from "./typography";

const SIZES = {
	sm: { paddingHorizontal: 8, paddingVertical: 2, gap: 4, radius: 12, fontSize: 12, lineHeight: 16, icon: 12 },
	md: { paddingHorizontal: 12, paddingVertical: 4, gap: 4, radius: 16, fontSize: 14, lineHeight: 20, icon: 14 },
	lg: { paddingHorizontal: 16, paddingVertical: 6, gap: 6, radius: 24, fontSize: 16, lineHeight: 24, icon: 16 },
} as const;

interface ChipProps {
	children: string;
	/** Replaces the visible text for screen readers. */
	label?: string;
	/** Without it the chip is plain decoration, for example inside a pressable card. */
	onPress?: () => void;
	role?: "link" | "button";
	size?: keyof typeof SIZES;
	/** `accent` marks the category, `neutral` everything else. */
	tone?: "accent" | "neutral";
	icon?: IconImage;
	/** Shown after the text, for example a count. */
	trailing?: ReactNode;
}

/** HeroUI chip for a category, a tag or a suggestion. */
export function Chip({
	children,
	label = children,
	onPress,
	role = "link",
	size = "sm",
	tone = "neutral",
	icon,
	trailing,
}: ChipProps) {
	const palette = usePalette();
	const { radius, fontSize, lineHeight, icon: iconSize, ...padding } = SIZES[size];
	const accent = tone === "accent";
	const layout: Layout = { flexDirection: "row", alignItems: "center", maxWidth: "100%", ...padding };
	const style: ViewProps["style"] = {
		background: accent ? palette.accentSoft : palette.control,
		cornerRadius: radius,
	};
	const content = (
		<>
			{icon ? <Icon icon={icon} size={iconSize} tone="accent" /> : null}
			<Typography
				tone={accent ? "accentSoftForeground" : "controlForeground"}
				weight="medium"
				fontSize={fontSize}
				lineHeight={lineHeight}
				lines={1}
				layout={{ flexShrink: 1 }}
			>
				{children}
			</Typography>
			{trailing}
		</>
	);
	if (!onPress) {
		return (
			<View layout={layout} style={style}>
				{content}
			</View>
		);
	}
	return (
		<Pressable label={label} role={role} onPress={onPress} layout={layout} style={style}>
			{content}
		</Pressable>
	);
}
