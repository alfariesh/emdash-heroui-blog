import { ViewTools } from "app-readerviews";
import {
	List,
	View,
	type ListItem,
	type ListRenderers,
	type ScrollEvent,
	type ViewRef,
} from "nitro-ui-renderer";
import { createContext, use, useEffect, useMemo, useState, type ReactNode, type Ref } from "react";
import { useLatestCallback } from "@/lib/use-latest-callback";
import { useListRows } from "@/lib/use-list-rows";
import { usePalette } from "@/theme/use-theme";

/** Rows from the end at which the next page is requested. */
const PREFETCH_ROWS = 3;
/** Side margin of the cards in a feed. */
export const GUTTER = 16;
/** Space between them. */
export const GAP = 12;

export interface FeedItem<Item> {
	key: string;
	/** Compared by reference: pass the same object while the content is the same. */
	data: Item;
	/** Recycled apart from the others, for a card with a different layout. */
	large?: boolean;
}

/** Each type has its own recycling pool. Header, status and footer read their content from the context. */
type Rows = {
	header: null;
	item: unknown;
	large: unknown;
	status: null;
	footer: null;
};

const ROW_TYPES = ["header", "item", "large", "status", "footer"] as const;

interface FeedContextValue {
	header: ReactNode;
	status: ReactNode;
	footer: ReactNode;
	renderItem: (item: unknown, large: boolean) => ReactNode;
	/** Key of the item that asks for the next page when it appears. */
	trigger: string | undefined;
	loadMore: () => void;
}

const FeedContext = createContext<FeedContextValue | null>(null);

function useFeed(): FeedContextValue {
	const value = use(FeedContext);
	if (!value) throw new Error("Feed rows must be inside a Feed.");
	return value;
}

/** Content that changes on its own (a loading state, a banner) without touching the items around it. */
function Slot({ name }: { name: "header" | "status" | "footer" }) {
	return <View>{useFeed()[name]}</View>;
}

function Item({ itemKey, data, large }: { itemKey: string; data: unknown; large: boolean }) {
	const { renderItem, trigger, loadMore } = useFeed();
	const isTrigger = trigger === itemKey;
	// Cells mount shortly before they scroll in, which makes this the list's "end reached".
	useEffect(() => {
		if (isTrigger) loadMore();
	}, [isTrigger, loadMore]);
	return <View layout={{ paddingHorizontal: GUTTER, paddingBottom: GAP }}>{renderItem(data, large)}</View>;
}

const RENDERERS: ListRenderers<Rows> = {
	header: () => <Slot name="header" />,
	item: ({ item }) => <Item itemKey={item.key} data={item.data} large={false} />,
	large: ({ item }) => <Item itemKey={item.key} data={item.data} large />,
	status: () => <Slot name="status" />,
	footer: () => <Slot name="footer" />,
};

interface FeedProps<Item> {
	items: ReadonlyArray<FeedItem<Item>>;
	renderItem: (item: Item, large: boolean) => ReactNode;
	/** Edge to edge above the items; scrolls with them. */
	header?: ReactNode;
	/** Shown instead of the items while there are none: loading, empty or an error. */
	status: ReactNode;
	/** Shown after the items. */
	footer?: ReactNode;
	/** Loads the next page. Leave it out when there is none. */
	onEndReached?: () => void;
	/** Enables pull to refresh. */
	onRefresh?: () => Promise<unknown>;
	onScroll?: (event: ScrollEvent) => void;
	topInset?: number;
	bottomInset: number;
	/** A representative item height, until iOS has measured the cells. */
	estimatedItemSize?: number;
	/** The view that holds the list, for `scrollToTop`. */
	ref?: Ref<ViewRef>;
}

/** Scrolls the list or scroll view inside `container` back to its start. */
export function scrollToTop(container: ViewRef | null): void {
	if (container) ViewTools.scrollTo(container, 0, true);
}

/** A vertical list of cards on the native recycling List, with a header, a footer and paging. */
export function Feed<Item>({
	items,
	renderItem,
	header,
	status,
	footer,
	onEndReached,
	onRefresh,
	onScroll,
	topInset = 0,
	bottomInset,
	estimatedItemSize = 136,
	ref,
}: FeedProps<Item>) {
	const palette = usePalette();
	const [refreshing, setRefreshing] = useState(false);
	const rows = useMemo(() => toRows(items), [items]);
	const source = useListRows<Rows>(ROW_TYPES, rows);
	const loadMore = useLatestCallback(() => onEndReached?.());

	const refresh = async () => {
		setRefreshing(true);
		try {
			await onRefresh?.();
		} finally {
			setRefreshing(false);
		}
	};

	const context: FeedContextValue = {
		header,
		status,
		footer,
		// The list holds the caller's own items, so they come back as the type they went in with.
		renderItem: renderItem as FeedContextValue["renderItem"],
		trigger: onEndReached ? (items.at(-PREFETCH_ROWS) ?? items.at(-1))?.key : undefined,
		loadMore,
	};

	return (
		<FeedContext value={context}>
			<View ref={ref} layout={{ flex: 1 }}>
				<List
					dataSource={source}
					renderers={RENDERERS}
					estimatedItemSize={estimatedItemSize}
					contentPadding={{ top: topInset, bottom: bottomInset }}
					onScroll={onScroll}
					refreshControl={
						onRefresh
							? {
									onRefresh: () => void refresh(),
									refreshing,
									tintColor: palette.accent,
									progressViewOffset: topInset,
								}
							: undefined
					}
					showsVerticalScrollIndicator={false}
				/>
			</View>
		</FeedContext>
	);
}

function toRows(items: ReadonlyArray<FeedItem<unknown>>): ListItem<Rows>[] {
	const rows: ListItem<Rows>[] = [{ type: "header", key: "header", data: null }];
	if (items.length === 0) rows.push({ type: "status", key: "status", data: null });
	for (const { key, data, large } of items) rows.push({ type: large ? "large" : "item", key, data });
	if (items.length > 0) rows.push({ type: "footer", key: "footer", data: null });
	return rows;
}
