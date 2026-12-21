import { View } from "nitro-ui-renderer";
import type { ReactNode } from "react";
import { useAccessibility } from "@/lib/use-accessibility";
import { Typography } from "./typography";

interface ScreenHeaderProps {
	title: string;
	/** Replaces the text title, e.g. with a logo. `title` stays the accessible name. */
	titleContent?: ReactNode;
	/** Small line above the title, e.g. today's date. */
	overline?: string;
	description?: string | null;
	/** Icon buttons on the trailing side of the title row. */
	actions?: ReactNode;
}

/** Editorial large-title header for the top of a tab screen (inside its scroll view). */
export function ScreenHeader({ title, titleContent, overline, description, actions }: ScreenHeaderProps) {
	const titleRef = useAccessibility({ label: title, role: "header" });
	return (
		<View layout={{ gap: 8, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 }}>
			<View layout={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
				<View layout={{ flex: 1, gap: 4 }}>
					{overline ? (
						<Typography type="overline" tone="muted">
							{overline}
						</Typography>
					) : null}
					{titleContent ? (
						<View ref={titleRef} layout={{ alignSelf: "flex-start" }}>
							{titleContent}
						</View>
					) : (
						<Typography type="display">{title}</Typography>
					)}
				</View>
				{actions ? (
					<View layout={{ flexDirection: "row", alignItems: "center", gap: 4, paddingTop: 4 }}>{actions}</View>
				) : null}
			</View>
			{description ? <Typography tone="muted">{description}</Typography> : null}
		</View>
	);
}
