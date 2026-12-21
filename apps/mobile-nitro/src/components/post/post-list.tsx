import type { ApiPostSummary } from "@blog/shared";
import { useInfiniteQuery } from "@tanstack/react-query";
import { View, type ViewRef } from "nitro-ui-renderer";
import { useMemo, type ReactNode, type Ref } from "react";
import { Button } from "@/components/ui/button";
import { Feed, GAP, GUTTER, type FeedItem } from "@/components/ui/feed";
import { Spinner } from "@/components/ui/spinner";
import { ErrorView, StateView } from "@/components/ui/state-view";
import { Typography } from "@/components/ui/typography";
import { BookOpenIcon, WifiOffIcon } from "@/lib/icons";
import { flattenPages, postsQuery, type PostFilter } from "@/lib/queries";
import { usePalette } from "@/theme/use-theme";
import { PostCard } from "./post-card";
import { PostCardSkeleton } from "./post-card-skeleton";

interface PostListProps {
	filter?: PostFilter;
	/** Rendered edge to edge above the posts; scrolls with the list. */
	header?: ReactNode;
	/** Optional content after the last page, so pagination never moves it between posts. */
	footer?: ReactNode;
	/** Show the newest post that has an image as a large feature card. */
	featureFirst?: boolean;
	hideCategory?: boolean;
	topInset?: number;
	bottomInset: number;
	emptyTitle?: string;
	emptyDescription?: string;
	/** The view that holds the list, for `scrollToTop`. */
	ref?: Ref<ViewRef>;
}

/**
 * Infinite, cursor-paginated list of posts. Handles first load, pull-to-refresh, offline, errors and the end
 * of the list.
 */
export function PostList({
	filter,
	header,
	footer,
	featureFirst = false,
	hideCategory = false,
	topInset,
	bottomInset,
	emptyTitle = "No posts yet",
	emptyDescription = "Published posts will show up here.",
	ref,
}: PostListProps) {
	const query = useInfiniteQuery(postsQuery(filter));
	const { data, hasNextPage, isFetchingNextPage, isError, fetchNextPage } = query;
	const items = useMemo(() => toItems(flattenPages(data), featureFirst), [data, featureFirst]);

	return (
		<Feed
			ref={ref}
			items={items}
			renderItem={(post, large) => (
				<PostCard post={post} variant={large ? "feature" : "row"} hideCategory={hideCategory} />
			)}
			header={header}
			status={
				query.isPending ? (
					query.fetchStatus === "paused" ? (
						<StateView
							icon={WifiOffIcon}
							title="You are offline"
							description="Posts will load once this device is online."
						/>
					) : (
						<LoadingRows featureFirst={featureFirst} />
					)
				) : isError ? (
					<ErrorView error={query.error} onRetry={() => void query.refetch()} />
				) : (
					<StateView icon={BookOpenIcon} title={emptyTitle} description={emptyDescription} />
				)
			}
			footer={
				<>
					{hasNextPage ? null : footer}
					<ListFooter
						loading={isFetchingNextPage}
						failed={query.isFetchNextPageError}
						done={!hasNextPage}
						onRetry={() => void fetchNextPage()}
					/>
				</>
			}
			onEndReached={
				hasNextPage
					? () => {
							if (!isFetchingNextPage && !isError) void fetchNextPage();
						}
					: undefined
			}
			onRefresh={() => query.refetch()}
			topInset={topInset}
			bottomInset={bottomInset}
		/>
	);
}

function toItems(posts: ApiPostSummary[], featureFirst: boolean): FeedItem<ApiPostSummary>[] {
	// The feature card leads the list even when an image-less post is newer.
	const feature = featureFirst ? posts.find((post) => post.featuredImage) : undefined;
	const items: FeedItem<ApiPostSummary>[] = feature ? [{ key: feature.slug, data: feature, large: true }] : [];
	const seen = new Set(feature ? [feature.slug] : []);
	for (const post of posts) {
		// A post published while paging can arrive on two pages; the list rejects duplicate keys.
		if (seen.has(post.slug)) continue;
		seen.add(post.slug);
		items.push({ key: post.slug, data: post });
	}
	return items;
}

function LoadingRows({ featureFirst }: { featureFirst: boolean }) {
	return (
		<View layout={{ gap: GAP, paddingHorizontal: GUTTER }}>
			{featureFirst ? <PostCardSkeleton variant="feature" /> : null}
			<PostCardSkeleton />
			<PostCardSkeleton />
			<PostCardSkeleton />
		</View>
	);
}

interface ListFooterProps {
	loading: boolean;
	failed: boolean;
	done: boolean;
	onRetry: () => void;
}

function ListFooter({ loading, failed, done, onRetry }: ListFooterProps) {
	const palette = usePalette();
	const rule = <View layout={{ width: 32, height: 1 }} style={{ background: palette.separator }} />;
	return (
		<View layout={{ minHeight: 80, alignItems: "center", justifyContent: "center", paddingVertical: 24 }}>
			{loading ? (
				<Spinner size={20} />
			) : failed ? (
				<Button variant="ghost" size="sm" onPress={onRetry}>
					Could not load. Try again
				</Button>
			) : done ? (
				<View layout={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
					{rule}
					<Typography type="body-xs" tone="muted">
						You have reached the end
					</Typography>
					{rule}
				</View>
			) : null}
		</View>
	);
}
