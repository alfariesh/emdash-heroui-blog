import { formatCount } from "@blog/shared";
import { useSafeAreaInsets, View, type ViewRef } from "nitro-ui-renderer";
import { useMemo, useRef } from "react";
import { PostCard } from "@/components/post/post-card";
import { Feed, scrollToTop } from "@/components/ui/feed";
import { ScreenHeader } from "@/components/ui/screen-header";
import { StateView } from "@/components/ui/state-view";
import { useBookmarks } from "@/lib/bookmarks";
import { BookmarkIcon } from "@/lib/icons";
import { useTabScreen } from "@/navigation/use-tab-screen";
import { usePalette } from "@/theme/use-theme";

/** Bookmarked posts, stored on the device. */
export function SavedScreen() {
	const palette = usePalette();
	const { top, bottom } = useSafeAreaInsets();
	const bookmarks = useBookmarks();
	const list = useRef<ViewRef | null>(null);
	useTabScreen(() => scrollToTop(list.current));
	const items = useMemo(() => bookmarks.map(({ post }) => ({ key: post.slug, data: post })), [bookmarks]);

	return (
		<View layout={{ flex: 1, paddingTop: top }} style={{ background: palette.background }}>
			<Feed
				ref={list}
				items={items}
				renderItem={(post) => <PostCard post={post} />}
				header={
					<ScreenHeader
						title="Saved"
						description={
							bookmarks.length > 0
								? `${formatCount(bookmarks.length, "post")} to read later, saved on this device.`
								: null
						}
					/>
				}
				status={
					<StateView
						icon={BookmarkIcon}
						title="Nothing saved yet"
						description="Tap the bookmark icon while reading to save a post here."
					/>
				}
				bottomInset={bottom + 16}
			/>
		</View>
	);
}
