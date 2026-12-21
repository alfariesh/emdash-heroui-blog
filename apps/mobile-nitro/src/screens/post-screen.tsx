import type { ApiPost, ApiPostSummary } from "@blog/shared";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Device } from "app-device";
import { ScrollView, ScrollViewContent, useSafeAreaInsets, View } from "nitro-ui-renderer";
import { useEffect, useEffectEvent, useState } from "react";
import { AdSlot } from "@/components/ad-slot";
import { PortableText } from "@/components/portable-text/portable-text";
import {
	AudioDock,
	audioTrack,
	DOCK_BOTTOM_GAP,
	ListenButton,
	MINI_PLAYER_HEIGHT,
} from "@/components/post/article-audio";
import { ArticleHeader } from "@/components/post/article-header";
import { ArticleHero } from "@/components/post/article-hero";
import { ArticleTopBar, TOP_BAR_HEIGHT } from "@/components/post/article-top-bar";
import { BACK_TO_TOP_SIZE, BackToTop } from "@/components/post/back-to-top";
import { PostCard } from "@/components/post/post-card";
import { PostComments } from "@/components/post/post-comments";
import { ResumeReading } from "@/components/post/resume-reading";
import { TermChips } from "@/components/post/term-chips";
import { GAP, GUTTER } from "@/components/ui/feed";
import { IconButton } from "@/components/ui/icon-button";
import { RADIUS } from "@/components/ui/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorView } from "@/components/ui/state-view";
import { Typography } from "@/components/ui/typography";
import { attachNarration, useActiveTrack, useLoadAttempt } from "@/lib/article-audio";
import { toggleBookmark, useIsBookmarked } from "@/lib/bookmarks";
import { BookmarkIcon, ShareIcon } from "@/lib/icons";
import { postWebUrl } from "@/lib/links";
import { findCachedSummary, flattenPages, postAudioQuery, postQuery, postsQuery } from "@/lib/queries";
import { queryClient } from "@/lib/query-client";
import { createSignal, useSignal } from "@/lib/signal";
import { showToast } from "@/lib/toast";
import { useAccessibility } from "@/lib/use-accessibility";
import { useAimAtComments, useArticleScroll, type ArticleScrollSignals } from "@/lib/use-article-scroll";
import { useReadingPosition } from "@/lib/use-reading-position";
import { useScreenSize } from "@/lib/use-screen-size";
import type { ScreenProps } from "@/navigation/router";
import { usePalette } from "@/theme/use-theme";

const MAX_HERO_HEIGHT = 520;
/** How far the rounded top of the article overlaps the hero. */
const SHEET_OVERLAP = 32;
const COLUMN_PADDING = 20;

/** An article: hero, header, body, narration, comments and what to read next. */
export function PostScreen({ route }: ScreenProps<"Post">) {
	const { slug, comments = false } = route.params;
	const palette = usePalette();

	// Paint the title, image and byline from a cached list summary while the full post (Portable Text) loads.
	const { data: post, error, isPlaceholderData, refetch } = useQuery({
		...postQuery(slug),
		placeholderData: () => {
			const summary = findCachedSummary(queryClient, slug);
			return summary ? ({ ...summary, updatedAt: "", content: [] } satisfies ApiPost) : undefined;
		},
	});

	if (!post) {
		return (
			<View layout={{ flex: 1 }} style={{ background: palette.background }}>
				{error ? (
					<View layout={{ flex: 1, justifyContent: "center" }}>
						<ErrorView error={error} onRetry={() => void refetch()} />
					</View>
				) : (
					<ArticleSkeleton />
				)}
				<StaticTopBar />
			</View>
		);
	}

	return (
		<Article
			post={post}
			contentLoading={isPlaceholderData}
			contentError={error}
			onRetry={() => void refetch()}
			openAtComments={comments}
		/>
	);
}

interface ArticleProps {
	post: ApiPost;
	contentLoading: boolean;
	contentError: Error | null;
	onRetry: () => void;
	/** Scroll to "Discussion" once it is there (a link to …#comments). */
	openAtComments: boolean;
}

function Article({ post, contentLoading, contentError, onRetry, openAtComments }: ArticleProps) {
	const palette = usePalette();
	const { width, height: windowHeight } = useScreenSize();
	const { top, bottom } = useSafeAreaInsets();

	const hero = post.featuredImage;
	const heroHeight = Math.min(Math.round(width * 1.1), MAX_HERO_HEIGHT);
	const barHeight = top + TOP_BAR_HEIGHT;
	const webUrl = postWebUrl(post.slug);
	const bodyFailed = contentError !== null && post.content.length === 0;
	const bodyReady = !contentLoading && !bodyFailed;

	// "Listen to this article": the pill beside the byline starts the narration and opens the full player docked
	// at the bottom; scrolling shrinks it into the mini player.
	const track = audioTrack(post);
	const activeTrack = useActiveTrack();
	useNarrationTimings(post.slug, track?.url, activeTrack?.url === track?.url);
	const [audioExpanded, setAudioExpanded] = useState(false);
	const dockOpen = activeTrack !== null;
	const expanded = dockOpen && audioExpanded;
	// Space the collapsed dock takes at the bottom (content padding, pills above it).
	const dockOffset = dockOpen ? MINI_PLAYER_HEIGHT + 12 : 0;

	const scroll = useArticleScroll({
		barHeight,
		coveredBottom: bottom + dockOffset + DOCK_BOTTOM_GAP,
		onReaderScroll: () => {
			aiming.stop();
			// Reading on: the full player shrinks into the mini player.
			setAudioExpanded(false);
		},
	});
	const aiming = useAimAtComments(scroll, { enabled: openAtComments && bodyReady, top: barHeight + 12 });
	const { signals } = scroll;

	const reading = useReadingPosition({
		slug: post.slug,
		ready: bodyReady,
		offer: !openAtComments,
		current: () =>
			scroll.hasScrolled() ? { offset: signals.offset.get(), progress: signals.progress.get() } : null,
	});
	const resumeVisible = reading.offered && !expanded;

	const pastFold = useSignal(signals.offset, (offset) => offset >= windowHeight / 2);
	// Waits for the resume pill, and for the full player: on a phone-width screen they would overlap.
	const backToTopVisible = pastFold && !reading.offered && !expanded;

	return (
		<View layout={{ flex: 1 }} style={{ background: palette.background }}>
			<ScrollView
				ref={scroll.scroller}
				onScroll={scroll.onScroll}
				contentInsetAdjustmentBehavior="never"
				showsVerticalScrollIndicator={false}
			>
				<ScrollViewContent
					layout={{ paddingTop: hero ? 0 : barHeight, paddingBottom: bottom + 32 + dockOffset }}
				>
					{hero ? (
						<ArticleHero image={hero} height={heroHeight} veilHeight={barHeight + 40} offset={signals.offset} />
					) : null}

					<View
						ref={scroll.body}
						layout={{
							gap: 24,
							marginTop: hero ? -SHEET_OVERLAP : 0,
							paddingTop: hero ? 28 : 8,
							paddingHorizontal: COLUMN_PADDING,
						}}
						style={{
							background: palette.background,
							cornerRadius: hero ? SHEET_OVERLAP : 0,
							maskedCorners: ["topLeft", "topRight"],
						}}
					>
						<ArticleHeader
							post={post}
							titleRef={scroll.title}
							listen={track ? <ListenButton track={track} onOpen={() => setAudioExpanded(true)} /> : null}
						/>
						<View layout={{ height: 1 }} style={{ background: palette.separator }} />
						{contentLoading ? (
							<BodySkeleton />
						) : bodyFailed ? (
							<ErrorView error={contentError} onRetry={onRetry} layout={{ paddingVertical: 32 }} />
						) : (
							<PortableText
								value={post.content}
								webUrl={webUrl}
								readAlong={track ? { slug: post.slug, onActiveBlock: scroll.follow } : undefined}
							/>
						)}
						{post.tags.length > 0 ? (
							<View layout={{ paddingTop: 16 }}>
								<TermChips categories={[]} tags={post.tags} max={post.tags.length} interactive size="md" />
							</View>
						) : null}
					</View>

					{/* After the body has loaded, so these requests never compete with it. */}
					{bodyReady ? (
						<>
							<AdSlot placement="post_bottom" layout={{ marginHorizontal: GUTTER, marginTop: 40 }} />
							<View ref={scroll.comments} layout={{ marginHorizontal: GUTTER, marginTop: 48 }}>
								<PostComments slug={post.slug} webUrl={webUrl} />
							</View>
						</>
					) : null}

					<RelatedPosts post={post} />
				</ScrollViewContent>
			</ScrollView>

			<ArticleTopBar
				title={post.title}
				signals={signals}
				solidAt={hero ? heroHeight - barHeight - 24 : 8}
				actions={<ArticleActions post={post} webUrl={webUrl} />}
			/>

			<BackToTop
				visible={backToTopVisible}
				progress={signals.progress}
				onPress={() => {
					Device.haptic("light");
					scroll.scrollTo(0);
				}}
			/>

			<ResumeReading
				visible={resumeVisible}
				progress={reading.saved?.progress ?? 0}
				onResume={() => {
					if (reading.saved) scroll.scrollTo(reading.saved.offset);
					reading.dismiss();
				}}
				onDismiss={reading.dismiss}
				bottomOffset={dockOffset}
			/>

			<AudioDock
				slug={post.slug}
				expanded={expanded}
				onExpand={() => setAudioExpanded(true)}
				onCollapse={() => setAudioExpanded(false)}
				endInset={backToTopVisible ? GUTTER + BACK_TO_TOP_SIZE + 8 : GUTTER}
			/>
		</View>
	);
}

/** Fetches the read-along timings of a post's narration, once it is the one playing. */
function useNarrationTimings(slug: string, url: string | undefined, isActive: boolean): void {
	const enabled = isActive && url !== undefined;
	const { data, isError, refetch } = useQuery({ ...postAudioQuery(slug, url ?? ""), enabled });
	useEffect(() => {
		if (data) attachNarration(data);
	}, [data]);

	// Timings that failed with the file (offline) are fetched again when the reader retries.
	const loadAttempt = useLoadAttempt();
	const retry = useEffectEvent(() => {
		if (enabled && isError) void refetch();
	});
	useEffect(() => {
		retry();
	}, [loadAttempt]);
}

function ArticleActions({ post, webUrl }: { post: ApiPostSummary; webUrl: string }) {
	const saved = useIsBookmarked(post.slug);

	const onBookmark = () => {
		const nowSaved = toggleBookmark(post);
		Device.haptic("light");
		showToast(nowSaved ? "Saved" : "Removed from Saved", { success: nowSaved });
	};

	return (
		<>
			<IconButton
				icon={BookmarkIcon}
				label={saved ? "Remove from Saved" : "Save post"}
				selected={saved}
				tone={saved ? "accent" : "foreground"}
				onPress={onBookmark}
			/>
			<IconButton icon={ShareIcon} label="Share" onPress={() => Device.share({ title: post.title, url: webUrl })} />
		</>
	);
}

/** "Read next": newest posts from the same category (or overall), sharing that list's cache. */
function RelatedPosts({ post }: { post: ApiPost }) {
	const category = post.categories[0]?.slug;
	const { data } = useInfiniteQuery(postsQuery(category ? { category } : {}));
	const related = flattenPages(data)
		.filter((other) => other.slug !== post.slug)
		.slice(0, 3);
	if (related.length === 0) return null;

	return (
		<View layout={{ gap: GAP, paddingHorizontal: GUTTER, paddingTop: 48 }}>
			<Typography type="h5" layout={{ paddingHorizontal: 4 }}>
				Read next
			</Typography>
			{related.map((other) => (
				<PostCard key={other.slug} post={other} />
			))}
		</View>
	);
}

/** The bar while there is no article to scroll: just the back button. */
function StaticTopBar() {
	const [signals] = useState<ArticleScrollSignals>(() => ({
		offset: createSignal(0),
		progress: createSignal(0),
		titlePassed: createSignal(Number.NEGATIVE_INFINITY),
	}));
	return <ArticleTopBar title="" signals={signals} solidAt={0} />;
}

function ArticleSkeleton() {
	const { top } = useSafeAreaInsets();
	return (
		<View layout={{ gap: 16, paddingHorizontal: COLUMN_PADDING, paddingTop: top + TOP_BAR_HEIGHT + 8 }}>
			<Skeleton layout={{ width: 112, height: 28 }} cornerRadius={14} />
			<Skeleton layout={{ width: "100%", height: 36 }} cornerRadius={RADIUS.lg} />
			<Skeleton layout={{ width: "75%", height: 36 }} cornerRadius={RADIUS.lg} />
			<Skeleton layout={{ width: "50%", height: 20 }} />
			<BodySkeleton />
		</View>
	);
}

const LINES = ["100%", "92%", "100%", "80%", "100%", "66%"] as const;

function BodySkeleton() {
	const describe = useAccessibility({ label: "Loading post" });
	return (
		<View ref={describe} layout={{ gap: 12, paddingTop: 8 }}>
			{LINES.map((width, index) => (
				<Skeleton key={index} layout={{ width, height: 16 }} />
			))}
		</View>
	);
}
