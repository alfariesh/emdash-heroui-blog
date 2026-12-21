import type { ApiPost } from "@blog/shared";
import { wordRange } from "@blog/shared/reader";
import { RichText } from "app-readerviews";
import { View, type ViewRef } from "nitro-ui-renderer";
import type { ReactNode, Ref } from "react";
import { ReadAlongTint } from "@/components/portable-text/read-along-tint";
import { useReadAlongWord } from "@/lib/article-audio";
import { useAccessibility } from "@/lib/use-accessibility";
import { usePlayFromHere } from "@/lib/use-play-from-here";
import { FONTS } from "@/theme/fonts";
import { withAlpha } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";
import { Byline } from "./byline";
import { PostMeta } from "./post-meta";
import { TermChips } from "./term-chips";

/** Key of the title among the narration's blocks. */
const TITLE_KEY = "title";

interface ArticleHeaderProps {
	post: ApiPost;
	/** "Listen" pill beside the byline, when the post has narration. */
	listen: ReactNode;
	/** The heading, whose position decides when the top bar shows the title. */
	titleRef: Ref<ViewRef>;
}

/** Category, heading, excerpt and byline of an article. */
export function ArticleHeader({ post, listen, titleRef }: ArticleHeaderProps) {
	const palette = usePalette();
	return (
		<View layout={{ gap: 16 }}>
			<TermChips categories={post.categories} tags={[]} interactive size="md" />
			<ArticleTitle post={post} ref={titleRef} />
			{post.excerpt ? (
				<RichText
					spans={[{ text: post.excerpt }]}
					color={palette.muted}
					font={FONTS.regular}
					fontSize={18}
					lineHeight={28}
					selectable
				/>
			) : null}
			<View layout={{ flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 4 }}>
				{/* The Listen pill already gives a length; reading time beside it would crowd the row. */}
				<Byline
					bylines={post.bylines}
					max={2}
					size="md"
					showRole
					readingTime={listen ? undefined : post.readingTime}
					layout={{ flex: 1, minWidth: 0 }}
				>
					<PostMeta publishedAt={post.publishedAt} dateStyle="long" />
				</Byline>
				{listen}
			</View>
		</View>
	);
}

/** The heading, tinted like a body block while the narration reads the title. */
function ArticleTitle({ post, ref }: { post: ApiPost; ref: Ref<ViewRef> }) {
	const palette = usePalette();
	const key = post.audio ? TITLE_KEY : undefined;
	const word = useReadAlongWord(post.slug, key);
	const playFromHere = usePlayFromHere(post.slug, key);
	const range = word === null ? null : wordRange([post.title], word);
	const describe = useAccessibility(
		{ role: "header", actionLabel: playFromHere ? "Play from here" : undefined },
		{ onAction: playFromHere },
	);
	return (
		<ReadAlongTint ref={ref} active={word !== null} onLongPress={playFromHere}>
			<RichText
				ref={describe}
				spans={[{ text: post.title }]}
				highlight={range ? { ...range, color: withAlpha(palette.accent, 0.25) } : undefined}
				selectable={!playFromHere}
				color={palette.foreground}
				font={FONTS.semibold}
				fontSize={30}
				lineHeight={38}
				letterSpacing={-0.75}
			/>
		</ReadAlongTint>
	);
}
