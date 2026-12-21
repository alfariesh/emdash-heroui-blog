import type { AccessibilityRole } from "app-readerviews";
import { View } from "nitro-ui-renderer";
import { Children, Fragment, type ReactNode } from "react";
import type { IconImage } from "@/lib/icons";
import { usePalette } from "@/theme/use-theme";
import { Card } from "./card";
import { Icon } from "./icon";
import { Pressable } from "./pressable";
import { Typography } from "./typography";

/** A card of rows with a hairline between them. */
export function ListGroup({ children }: { children: ReactNode }) {
	const palette = usePalette();
	return (
		<Card layout={{ overflow: "hidden" }}>
			{Children.toArray(children).map((row, index) => (
				<Fragment key={index}>
					{index > 0 ? (
						<View layout={{ height: 1, marginHorizontal: 16 }} style={{ background: palette.separator }} />
					) : null}
					{row}
				</Fragment>
			))}
		</Card>
	);
}

interface ListRowProps {
	icon: IconImage;
	title: string;
	description?: string;
	onPress: () => void;
	role?: AccessibilityRole;
	/** Chosen option or switched on; also tints the icon. */
	selected?: boolean;
	disabled?: boolean;
	/** Trailing content: a check mark, a switch or an arrow. */
	children?: ReactNode;
}

/** One row of a ListGroup: icon, title, description and trailing content. The whole row is the button. */
export function ListRow({
	icon,
	title,
	description,
	onPress,
	role,
	selected,
	disabled,
	children,
}: ListRowProps) {
	return (
		<Pressable
			label={description ? `${title}, ${description}` : title}
			role={role}
			selected={selected}
			disabled={disabled}
			onPress={onPress}
			layout={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 16 }}
		>
			<Icon icon={icon} size={22} tone={selected ? "accent" : "muted"} />
			<View layout={{ flex: 1, minWidth: 0 }}>
				<Typography weight="medium" lineHeight={24}>
					{title}
				</Typography>
				{description ? (
					<Typography type="body-sm" tone="muted" lineHeight={20}>
						{description}
					</Typography>
				) : null}
			</View>
			{children}
		</Pressable>
	);
}
