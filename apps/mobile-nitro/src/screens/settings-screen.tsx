import type { ApiMenuItem } from "@blog/shared";
import { useQuery } from "@tanstack/react-query";
import { Device } from "app-device";
import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer";
import type { ReactNode } from "react";
import { GUTTER } from "@/components/ui/feed";
import { Icon } from "@/components/ui/icon";
import { ListGroup, ListRow } from "@/components/ui/list-group";
import { StackScreen } from "@/components/ui/stack-screen";
import { SwitchTrack } from "@/components/ui/switch";
import { Typography } from "@/components/ui/typography";
import { API_URL } from "@/lib/config";
import {
	ArrowRightIcon,
	CheckIcon,
	DatabaseIcon,
	GlobeIcon,
	InformationIcon,
	MoonIcon,
	NotificationIcon,
	SmartPhoneIcon,
	SunIcon,
	type IconImage,
} from "@/lib/icons";
import { openExternal } from "@/lib/links";
import { siteQuery } from "@/lib/queries";
import { persistOptions, queryClient } from "@/lib/query-client";
import { routeForUrl } from "@/lib/routes";
import { showToast } from "@/lib/toast";
import { router } from "@/navigation/router";
import { setThemePreference, useThemePreference, type ThemePreference } from "@/theme/use-theme";

const THEMES: { value: ThemePreference; label: string; description: string; icon: IconImage }[] = [
	{ value: "system", label: "Match system", description: "Light or dark to match this device", icon: SmartPhoneIcon },
	{ value: "light", label: "Light", description: "Always use the light appearance", icon: SunIcon },
	{ value: "dark", label: "Dark", description: "Always use the dark appearance", icon: MoonIcon },
];

/** Theme, links to the site's pages, and the offline cache. */
export function SettingsScreen() {
	const { bottom } = useSafeAreaInsets();
	const preference = useThemePreference();
	const { data: site } = useQuery(siteQuery());

	// Static pages from the site's primary menu ("About"…), opened natively.
	const pages = (site?.menu ?? []).flatMap(flattenMenu).flatMap((item) => {
		const route = routeForUrl(item.url, API_URL);
		return route?.name === "Page" ? [{ label: item.label, route }] : [];
	});

	const clearCache = async () => {
		queryClient.clear();
		await persistOptions.persister.removeClient();
		showToast("Offline cache cleared", { success: true });
	};

	return (
		<StackScreen title="Settings">
			<ScrollView contentInsetAdjustmentBehavior="never">
				<ScrollViewContent layout={{ paddingBottom: bottom + 32 }}>
					<Section title="Appearance">
						{THEMES.map(({ value, label, description, icon }) => (
							<ListRow
								key={value}
								icon={icon}
								title={label}
								description={description}
								selected={preference === value}
								onPress={() => setThemePreference(value)}
							>
								{/* The empty box keeps the rows aligned. */}
								<View layout={{ width: 20, height: 20 }}>
									{preference === value ? <Icon icon={CheckIcon} size={20} tone="accent" /> : null}
								</View>
							</ListRow>
						))}
					</Section>

					{/* The server sends pushes through Expo's service, which needs a token only an Expo app can get. */}
					<Section title="Notifications">
						<ListRow
							icon={NotificationIcon}
							title="New posts"
							description="Not set up for this version of the app."
							role="switch"
							selected={false}
							disabled
							onPress={() => undefined}
						>
							<SwitchTrack on={false} />
						</ListRow>
					</Section>

					<Section title="About">
						{pages.map(({ label, route }) => (
							<ListRow key={route.slug} icon={InformationIcon} title={label} onPress={() => router.open(route)}>
								<Icon icon={ArrowRightIcon} size={16} tone="muted" />
							</ListRow>
						))}
						<ListRow
							icon={GlobeIcon}
							title="Open website"
							description={site?.url.replace(/^https?:\/\//, "")}
							role="link"
							onPress={() => {
								if (site) void openExternal(site.url);
							}}
						>
							<Icon icon={ArrowRightIcon} size={16} tone="muted" />
						</ListRow>
					</Section>

					<Section title="Data">
						<ListRow
							icon={DatabaseIcon}
							title="Clear offline cache"
							description="Posts reload from the server. Saved posts stay on this device."
							onPress={() => void clearCache()}
						/>
					</Section>

					<Typography type="body-xs" tone="muted" align="center" layout={{ paddingTop: 16 }}>
						{`${site?.title ?? "Blog"} · version ${Device.appVersion}`}
					</Typography>
				</ScrollViewContent>
			</ScrollView>
		</StackScreen>
	);
}

function flattenMenu(item: ApiMenuItem): ApiMenuItem[] {
	return [item, ...item.children.flatMap(flattenMenu)];
}

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<View layout={{ gap: 8, paddingHorizontal: GUTTER, paddingTop: 24 }}>
			<Typography type="overline" tone="muted" heading layout={{ paddingHorizontal: 16 }}>
				{title}
			</Typography>
			<ListGroup>{children}</ListGroup>
		</View>
	);
}
