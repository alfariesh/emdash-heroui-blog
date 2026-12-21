import { useQuery } from "@tanstack/react-query";
import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer";
import { PortableText } from "@/components/portable-text/portable-text";
import { RADIUS } from "@/components/ui/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { StackScreen } from "@/components/ui/stack-screen";
import { ErrorView } from "@/components/ui/state-view";
import { Typography } from "@/components/ui/typography";
import { pageWebUrl } from "@/lib/links";
import { pageQuery } from "@/lib/queries";
import type { ScreenProps } from "@/navigation/router";

/** A static EmDash page (e.g. "about"), rendered natively. */
export function PageScreen({ route }: ScreenProps<"Page">) {
	const { slug } = route.params;
	const { bottom } = useSafeAreaInsets();
	const { data: page, error, refetch } = useQuery(pageQuery(slug));

	return (
		<StackScreen title={page?.title ?? ""}>
			<ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}>
				<ScrollViewContent layout={{ paddingBottom: bottom + 32 }}>
					{page ? (
						<View layout={{ gap: 24, paddingHorizontal: 20, paddingTop: 16 }}>
							<Typography type="title">{page.title}</Typography>
							<PortableText value={page.content} webUrl={pageWebUrl(page.slug)} />
						</View>
					) : error ? (
						<ErrorView error={error} onRetry={() => void refetch()} layout={{ paddingTop: 96 }} />
					) : (
						<View layout={{ gap: 12, paddingHorizontal: 20, paddingTop: 16 }}>
							<Skeleton layout={{ width: "50%", height: 36, marginBottom: 12 }} cornerRadius={RADIUS.lg} />
							<Skeleton layout={{ width: "100%", height: 16 }} />
							<Skeleton layout={{ width: "92%", height: 16 }} />
							<Skeleton layout={{ width: "100%", height: 16 }} />
							<Skeleton layout={{ width: "75%", height: 16 }} />
						</View>
					)}
				</ScrollViewContent>
			</ScrollView>
		</StackScreen>
	);
}
