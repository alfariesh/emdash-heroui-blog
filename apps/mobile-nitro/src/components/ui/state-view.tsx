import { onlineManager } from "@tanstack/react-query";
import { View } from "nitro-ui-renderer";
import type { ReactNode } from "react";
import { errorMessage, isNotFound } from "@/lib/errors";
import { AlertIcon, FileNotFoundIcon, RefreshIcon, WifiOffIcon, type IconImage } from "@/lib/icons";
import { usePalette } from "@/theme/use-theme";
import { Button } from "./button";
import { Icon } from "./icon";
import type { Layout } from "./layout";
import { Typography } from "./typography";

interface StateViewProps {
	icon: IconImage;
	title: string;
	description?: string;
	action?: ReactNode;
	layout?: Layout;
}

/** Centered icon and message for empty, error and offline states. */
export function StateView({ icon, title, description, action, layout }: StateViewProps) {
	const palette = usePalette();
	return (
		<View
			layout={{
				alignItems: "center",
				justifyContent: "center",
				gap: 12,
				paddingHorizontal: 32,
				paddingVertical: 64,
				...layout,
			}}
		>
			<View
				layout={{ width: 64, height: 64, marginBottom: 4, alignItems: "center", justifyContent: "center" }}
				style={{ background: palette.accentSoft, cornerRadius: 32 }}
			>
				<Icon icon={icon} size={28} tone="accent" />
			</View>
			<Typography type="h5" align="center">
				{title}
			</Typography>
			{description ? (
				<Typography type="body-sm" tone="muted" align="center" layout={{ maxWidth: 320 }}>
					{description}
				</Typography>
			) : null}
			{action ? <View layout={{ marginTop: 8 }}>{action}</View> : null}
		</View>
	);
}

interface ErrorViewProps {
	error: unknown;
	onRetry?: () => void;
	layout?: Layout;
}

/** Turns a query error into the right message: offline, not found, or a retryable failure. */
export function ErrorView({ error, onRetry, layout }: ErrorViewProps) {
	if (isNotFound(error)) {
		return (
			<StateView
				icon={FileNotFoundIcon}
				title="Not found"
				description="This content does not exist or has not been published."
				layout={layout}
			/>
		);
	}

	const offline = !onlineManager.isOnline();
	return (
		<StateView
			icon={offline ? WifiOffIcon : AlertIcon}
			title={offline ? "You are offline" : "Could not load"}
			description={offline ? "Connect this device to the internet, then try again." : errorMessage(error)}
			action={
				onRetry ? (
					<Button variant="secondary" size="sm" icon={RefreshIcon} onPress={onRetry}>
						Try again
					</Button>
				) : null
			}
			layout={layout}
		/>
	);
}
