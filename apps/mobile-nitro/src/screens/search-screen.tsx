import type { ApiSearchResult } from "@blog/shared";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Keyboard, useSafeAreaInsets, View, type ScrollEvent, type TextInputRef, type ViewRef } from "nitro-ui-renderer";
import { useMemo, useRef, useState } from "react";
import { SearchField } from "@/components/search/search-field";
import { Snippet } from "@/components/search/snippet";
import { Chip } from "@/components/ui/chip";
import { Feed, GUTTER, scrollToTop, type FeedItem } from "@/components/ui/feed";
import { Icon } from "@/components/ui/icon";
import { RADIUS } from "@/components/ui/layout";
import { Pressable } from "@/components/ui/pressable";
import { Spinner } from "@/components/ui/spinner";
import { ErrorView, StateView } from "@/components/ui/state-view";
import { Typography } from "@/components/ui/typography";
import { ArrowRightIcon, SearchIcon, SearchRemoveIcon } from "@/lib/icons";
import { flattenPages, prefetchPost, SEARCH_MIN_LENGTH, searchQuery, tagsQuery } from "@/lib/queries";
import { queryClient } from "@/lib/query-client";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { router } from "@/navigation/router";
import { useTabScreen } from "@/navigation/use-tab-screen";
import { usePalette } from "@/theme/use-theme";

const DEBOUNCE_MS = 300;
/** Scrolling this far down puts the keyboard away. */
const DISMISS_DISTANCE = 8;

/** Full-text search over posts and pages. */
export function SearchScreen() {
	const palette = usePalette();
	const { top, bottom } = useSafeAreaInsets();
	const input = useRef<TextInputRef | null>(null);
	const list = useRef<ViewRef | null>(null);
	const offset = useRef(0);
	useTabScreen(() => scrollToTop(list.current));

	const [text, setText] = useState("");
	const q = useDebouncedValue(text.trim(), DEBOUNCE_MS);
	const active = q.length >= SEARCH_MIN_LENGTH;
	// Keep showing the previous results while the next query loads: no spinner flash per keystroke.
	const query = useInfiniteQuery({ ...searchQuery(q), placeholderData: keepPreviousData });
	const items = useMemo(() => (active ? toItems(flattenPages(query.data)) : []), [active, query.data]);

	/** Fills the field from outside; the native input does not report changes made this way. */
	const fill = (value: string) => {
		input.current?.setText(value);
		setText(value);
	};

	const onScroll = ({ contentOffset }: ScrollEvent) => {
		if (contentOffset.y > offset.current + DISMISS_DISTANCE) Keyboard.dismiss();
		offset.current = contentOffset.y;
	};

	return (
		<View layout={{ flex: 1, paddingTop: top }} style={{ background: palette.background }}>
			<View layout={{ gap: 16, paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 12 }}>
				<Typography type="display" layout={{ paddingHorizontal: 4 }}>
					Search
				</Typography>
				<SearchField
					ref={input}
					hasText={text.length > 0}
					placeholder="Search posts and pages…"
					onChange={setText}
					onClear={() => {
						fill("");
						input.current?.focus();
					}}
				/>
			</View>

			<Feed
				ref={list}
				items={items}
				renderItem={(result) => <SearchResultItem result={result} />}
				header={
					items.length > 0 ? (
						<Typography type="body-xs" tone="muted" layout={{ paddingHorizontal: 20, paddingBottom: 12 }}>
							{`Results for “${q}”`}
						</Typography>
					) : null
				}
				status={
					!active ? (
						<Suggestions onPick={fill} />
					) : query.isPending ? (
						<View layout={{ alignItems: "center", paddingVertical: 64 }}>
							<Spinner />
						</View>
					) : query.isError ? (
						<ErrorView error={query.error} onRetry={() => void query.refetch()} />
					) : (
						<StateView
							icon={SearchRemoveIcon}
							title="No results"
							description={`No posts or pages match “${q}”. Try another word.`}
						/>
					)
				}
				footer={
					query.isFetchingNextPage ? (
						<View layout={{ alignItems: "center", paddingVertical: 24 }}>
							<Spinner size={20} />
						</View>
					) : null
				}
				onEndReached={
					query.hasNextPage
						? () => {
								if (!query.isFetchingNextPage) void query.fetchNextPage();
							}
						: undefined
				}
				onScroll={onScroll}
				bottomInset={bottom + 16}
			/>
		</View>
	);
}

function toItems(results: ApiSearchResult[]): FeedItem<ApiSearchResult>[] {
	const items = new Map<string, FeedItem<ApiSearchResult>>();
	for (const result of results) {
		const key = `${result.collection}:${result.slug}`;
		if (!items.has(key)) items.set(key, { key, data: result });
	}
	return [...items.values()];
}

function SearchResultItem({ result }: { result: ApiSearchResult }) {
	const palette = usePalette();
	const { slug, title, snippet } = result;
	const isPost = result.collection === "posts";
	return (
		<Pressable
			label={title}
			role="link"
			feedback="scale"
			onPress={() => router.open({ name: isPost ? "Post" : "Page", slug })}
			onPressIn={isPost ? () => prefetchPost(queryClient, slug) : undefined}
			layout={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 16 }}
			style={{ background: palette.surface, cornerRadius: RADIUS["3xl"] }}
		>
			<View layout={{ flex: 1, minWidth: 0, gap: 6 }}>
				<Typography type="body-xs" tone={isPost ? "accent" : "muted"} weight="semibold" lines={1}>
					{isPost ? "Post" : "Page"}
				</Typography>
				<Typography type="h6" lines={2}>
					{title}
				</Typography>
				<Snippet html={snippet} title={title} />
			</View>
			<Icon icon={ArrowRightIcon} size={18} tone="muted" />
		</Pressable>
	);
}

/** Before typing: a hint plus popular tags as one-tap queries. */
function Suggestions({ onPick }: { onPick: (q: string) => void }) {
	const { data: tags } = useQuery(tagsQuery());
	const popular = (tags ?? [])
		.filter((tag) => tag.count > 0)
		.sort((a, b) => b.count - a.count)
		.slice(0, 8);

	return (
		<View layout={{ paddingHorizontal: GUTTER }}>
			<StateView
				icon={SearchIcon}
				title="Find a post"
				description="Type at least two letters to search titles and post text."
				layout={{ paddingVertical: 40 }}
			/>
			{popular.length > 0 ? (
				<View layout={{ alignItems: "center", gap: 12 }}>
					<Typography type="overline" tone="muted" align="center">
						Try searching
					</Typography>
					<View layout={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
						{popular.map((tag) => (
							<Chip key={tag.slug} size="lg" role="button" onPress={() => onPick(tag.label)}>
								{tag.label}
							</Chip>
						))}
					</View>
				</View>
			) : null}
		</View>
	);
}
