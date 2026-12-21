import type { IconImage } from "@/lib/icons";
import type { Palette } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";
import { Icon } from "./icon";
import type { Layout } from "./layout";
import { Pressable } from "./pressable";
import { Typography } from "./typography";

const SIZES = {
	sm: { height: 40, paddingHorizontal: 14, gap: 6, fontSize: 14, lineHeight: 20 },
	md: { height: 48, paddingHorizontal: 16, gap: 8, fontSize: 16, lineHeight: 24 },
} as const;

const VARIANTS = {
	primary: { background: "accent", text: "accentForeground" },
	secondary: { background: "control", text: "accentSoftForeground" },
	outline: { background: undefined, text: "controlForeground" },
	ghost: { background: undefined, text: "controlForeground" },
} as const satisfies Record<string, { background: keyof Palette | undefined; text: keyof Palette }>;

interface ButtonProps {
	children: string;
	onPress: () => void;
	variant?: keyof typeof VARIANTS;
	size?: keyof typeof SIZES;
	icon?: IconImage;
	/** Replaces the visible text for screen readers. */
	label?: string;
	hint?: string;
	/** "link" when the button leaves the app. */
	role?: "button" | "link";
	disabled?: boolean;
	layout?: Layout;
}

/** HeroUI's pill button. */
export function Button({
	children,
	onPress,
	variant = "primary",
	size = "md",
	icon,
	label = children,
	hint,
	role,
	disabled,
	layout,
}: ButtonProps) {
	const palette = usePalette();
	const { height, paddingHorizontal, gap, fontSize, lineHeight } = SIZES[size];
	const { background, text } = VARIANTS[variant];
	return (
		<Pressable
			label={label}
			hint={hint}
			role={role}
			onPress={onPress}
			disabled={disabled}
			feedback="scale"
			layout={{
				minHeight: height,
				paddingHorizontal,
				gap,
				flexDirection: "row",
				alignItems: "center",
				justifyContent: "center",
				borderWidth: variant === "outline" ? 1 : 0,
				...layout,
			}}
			style={{
				background: background ? palette[background] : undefined,
				borderColor: palette.border,
				cornerRadius: height / 2,
			}}
		>
			{icon ? <Icon icon={icon} size={size === "sm" ? 16 : 18} tone={text} /> : null}
			<Typography
				tone={text}
				weight="medium"
				fontSize={fontSize}
				lineHeight={lineHeight}
				lines={1}
				layout={{ flexShrink: 1 }}
			>
				{children}
			</Typography>
		</Pressable>
	);
}
