import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets, View, type ViewRef } from "nitro-ui-renderer";
import { useRef } from "react";
import { AdSlot } from "@/components/ad-slot";
import { CategoryRail } from "@/components/category-rail";
import { PostList } from "@/components/post/post-list";
import { BrandLogo } from "@/components/ui/brand-logo";
import { GUTTER, scrollToTop } from "@/components/ui/feed";
import { IconButton } from "@/components/ui/icon-button";
import { ScreenHeader } from "@/components/ui/screen-header";
import { Typography } from "@/components/ui/typography";
import { SettingsIcon } from "@/lib/icons";
import { siteQuery } from "@/lib/queries";
import { today } from "@/lib/today";
import { router } from "@/navigation/router";
import { useTabScreen } from "@/navigation/use-tab-screen";
import { usePalette } from "@/theme/use-theme";

/** The feed: site header, category chips and the latest posts. */
export function HomeScreen() {
	const palette = usePalette();
	const { top, bottom } = useSafeAreaInsets();
	const list = useRef<ViewRef | null>(null);
	useTabScreen(() => scrollToTop(list.current));

	return (
		<View layout={{ flex: 1, paddingTop: top }} style={{ background: palette.background }}>
			<PostList
				ref={list}
				featureFirst
				bottomInset={bottom + 16}
				header={<HomeHeader />}
				footer={<AdSlot placement="home" layout={{ marginHorizontal: GUTTER, marginTop: 12 }} />}
			/>
		</View>
	);
}

function HomeHeader() {
	const { data: site } = useQuery(siteQuery());

	return (
		<View layout={{ paddingBottom: 8 }}>
			<ScreenHeader
				overline={today()}
				title={site?.title ?? "Blog"}
				titleContent={<BrandLogo height={40} />}
				description={site?.tagline}
				actions={
					<IconButton
						icon={SettingsIcon}
						label="Settings"
						variant="plain"
						iconSize={22}
						onPress={() => router.open({ name: "Settings" })}
					/>
				}
			/>
			<CategoryRail />
			<Typography type="h5" layout={{ paddingHorizontal: 20, paddingTop: 28, paddingBottom: 12 }}>
				Latest posts
			</Typography>
		</View>
	);
}
