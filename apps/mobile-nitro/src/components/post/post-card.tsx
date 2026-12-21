import type { ApiPostSummary } from "@blog/shared";
import { View } from "nitro-ui-renderer";
import { useAccessibility } from "@/lib/use-accessibility";
import { Icon } from "@/components/ui/icon";
import { FILL, RADIUS } from "@/components/ui/layout";
import { Pressable } from "@/components/ui/pressable";
import { RemoteImage } from "@/components/ui/remote-image";
import { Typography } from "@/components/ui/typography";
import { categoryIcon } from "@/lib/icons";
import { prefetchPost } from "@/lib/queries";
import { queryClient } from "@/lib/query-client";
import { router } from "@/navigation/router";
import { usePalette } from "@/theme/use-theme";
import { Byline } from "./byline";
import { PostMeta } from "./post-meta";
import { TermChips } from "./term-chips";

export type PostCardVariant = "feature" | "row";

interface PostCardProps {
	post: ApiPostSummary;
	/** feature: large image card (top of the feed). row: compact list item with a thumbnail. */
	variant?: PostCardVariant;
	/** Hide the category on that category's own archive. */
	hideCategory?: boolean;
}

/**
 * A post in a list. The whole card is one pressable; pressing in starts fetching the full post, so the
 * article usually opens fully loaded. Cards have 24-point corners with images inset by 8 at 16, so the
 * corners stay concentric, as on the web.
 */
export function PostCard({ post, variant = "row", hideCategory = false }: PostCardProps) {
	const palette = usePalette();
	const categories = hideCategory ? [] : post.categories;
	const feature = variant === "feature";

	return (
		<Pressable
			label={post.title}
			hint="Open post"
			role="link"
			feedback="scale"
			onPress={() => router.open({ name: "Post", slug: post.slug })}
			onPressIn={() => prefetchPost(queryClient, post.slug)}
			layout={
				feature ? { padding: 8 } : { flexDirection: "row", alignItems: "center", gap: 16, padding: 8, paddingLeft: 16 }
			}
			style={{ background: palette.surface, cornerRadius: RADIUS["3xl"] }}
		>
			{feature ? (
				<FeatureContent post={post} categories={categories} />
			) : (
				<RowContent post={post} categories={categories} />
			)}
		</Pressable>
	);
}

interface CardContentProps {
	post: ApiPostSummary;
	categories: ApiPostSummary["categories"];
}

function FeatureContent({ post, categories }: CardContentProps) {
	return (
		<>
			<CardImage post={post} category={categories[0]} large />
			<View layout={{ gap: 12, paddingHorizontal: 12, paddingTop: 16, paddingBottom: 12 }}>
				<TermChips categories={categories} tags={post.tags} max={3} />
				<Typography type="h3" fontSize={26} lines={3}>
					{post.title}
				</Typography>
				{post.excerpt ? (
					<Typography tone="muted" lines={3}>
						{post.excerpt}
					</Typography>
				) : null}
			</View>
			<View layout={{ paddingHorizontal: 12, paddingBottom: 8 }}>
				<Byline bylines={post.bylines} readingTime={post.readingTime}>
					<PostMeta publishedAt={post.publishedAt} />
				</Byline>
			</View>
		</>
	);
}

function RowContent({ post, categories }: CardContentProps) {
	const category = categories[0];
	return (
		<>
			<View layout={{ flex: 1, minWidth: 0, gap: 6, paddingVertical: 8 }}>
				{category ? (
					<Typography type="body-xs" tone="accent" weight="semibold" lines={1}>
						{category.label}
					</Typography>
				) : null}
				<Typography type="h6" fontSize={17} lines={3}>
					{post.title}
				</Typography>
				<Byline bylines={post.bylines} layout={{ marginTop: 4 }} />
			</View>
			<CardImage post={post} category={category} />
		</>
	);
}

interface CardImageProps {
	post: ApiPostSummary;
	category: ApiPostSummary["categories"][number] | undefined;
	large?: boolean;
}

/** The featured image, or the category icon on a soft accent tile when the post has none. */
function CardImage({ post, category, large = false }: CardImageProps) {
	const palette = usePalette();
	const { featuredImage } = post;
	const decorative = useAccessibility({ hidden: true });
	return (
		<View
			ref={decorative}
			layout={{
				alignItems: "center",
				justifyContent: "center",
				overflow: "hidden",
				...(large ? { width: "100%", aspectRatio: 4 / 3 } : { width: 96, height: 96, flexShrink: 0 }),
			}}
			style={{
				background: featuredImage ? palette.surfaceSecondary : palette.accentSoft,
				cornerRadius: RADIUS["2xl"],
			}}
		>
			{featuredImage ? (
				<RemoteImage url={featuredImage.url} layout={FILL} />
			) : (
				<Icon icon={categoryIcon(category?.slug ?? "", category?.icon)} size={large ? 48 : 28} tone="accent" />
			)}
		</View>
	);
}
