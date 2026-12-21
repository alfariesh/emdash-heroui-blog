import { formatCount, formatDate, type ApiComment } from "@blog/shared";
import { splitLinks } from "@blog/shared/reader";
import { useQuery } from "@tanstack/react-query";
import { RichText } from "app-readerviews";
import { processColor, View } from "nitro-ui-renderer";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Skeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { CommentWriteIcon, RefreshIcon } from "@/lib/icons";
import { openExternal, openLink } from "@/lib/links";
import { postCommentsQuery } from "@/lib/queries";
import { useAccessibility } from "@/lib/use-accessibility";
import { FONTS } from "@/theme/fonts";
import { withAlpha } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";

/** Threads shown before "Show …": a long discussion would otherwise bury "Read next". */
const INITIAL_THREADS = 5;
const AVATAR = 36;
const AVATAR_GAP = 12;

interface PostCommentsProps {
	slug: string;
	/** Public web URL of the post; "Write a comment" opens its comment form. */
	webUrl: string;
}

/**
 * "Discussion": approved comments under an article, like the web's comment card. The app only reads them;
 * writing happens on the web form, which keeps EmDash's spam checks and moderation in one place.
 */
export function PostComments({ slug, webUrl }: PostCommentsProps) {
	const { data, error, isPending, fetchStatus, refetch } = useQuery(postCommentsQuery(slug));
	const [expanded, setExpanded] = useState(false);

	// Comments turned off in the admin: no card at all, as on the web.
	if (data && !data.enabled) return null;

	const threads = data?.comments ?? [];
	const visible = expanded ? threads : threads.slice(0, INITIAL_THREADS);
	const hiddenCount = threads.slice(visible.length).reduce((sum, thread) => sum + 1 + thread.replies.length, 0);

	return (
		<Card layout={{ gap: 20, padding: 20 }}>
			<View layout={{ gap: 4 }}>
				<Typography type="h5">Discussion</Typography>
				{data ? (
					<Typography type="body-sm" tone="muted">
						{data.total === 0 ? "No comments yet" : formatCount(data.total, "comment")}
					</Typography>
				) : null}
			</View>

			{data ? (
				visible.map((thread) => <CommentThread key={thread.id} comment={thread} />)
			) : isPending && fetchStatus === "fetching" ? (
				<CommentsSkeleton />
			) : (
				<View layout={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
					<Typography type="body-sm" tone="muted" layout={{ flex: 1 }}>
						{error ? "Comments failed to load." : "Comments will appear when this device is online."}
					</Typography>
					{error ? (
						<Button variant="secondary" size="sm" icon={RefreshIcon} onPress={() => void refetch()}>
							Try again
						</Button>
					) : null}
				</View>
			)}

			{hiddenCount > 0 ? (
				<Button variant="ghost" size="sm" onPress={() => setExpanded(true)} layout={{ alignSelf: "flex-start" }}>
					{`Show ${formatCount(hiddenCount, "more comment")}`}
				</Button>
			) : null}

			<Button
				variant="secondary"
				icon={CommentWriteIcon}
				hint="Opens the comment form on the website"
				role="link"
				onPress={() => void openExternal(`${webUrl}#comments`)}
			>
				Write a comment
			</Button>
		</Card>
	);
}

/** A top-level comment with its replies indented under it (replies are one level deep). */
function CommentThread({ comment }: { comment: ApiComment }) {
	const palette = usePalette();
	return (
		<View layout={{ gap: 16 }}>
			<CommentItem comment={comment} />
			{comment.replies.length > 0 ? (
				// The rail lines up with the parent's text.
				<View layout={{ flexDirection: "row", gap: 16, marginLeft: AVATAR + AVATAR_GAP }}>
					<View layout={{ width: 1 }} style={{ background: palette.separator }} />
					<View layout={{ flex: 1, minWidth: 0, gap: 16 }}>
						{comment.replies.map((reply) => (
							<CommentItem key={reply.id} comment={reply} />
						))}
					</View>
				</View>
			) : null}
		</View>
	);
}

function CommentItem({ comment }: { comment: ApiComment }) {
	const palette = usePalette();
	const { authorName, isMember, createdAt, body } = comment;
	return (
		<View layout={{ flexDirection: "row", gap: AVATAR_GAP }}>
			<Avatar name={authorName} size={AVATAR} tone={isMember ? "accent" : "neutral"} />
			<View layout={{ flex: 1, minWidth: 0, gap: 4 }}>
				<View layout={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 8, rowGap: 4 }}>
					<Typography type="body-sm" weight="semibold" lines={1} layout={{ flexShrink: 1 }}>
						{authorName}
					</Typography>
					{isMember ? (
						<Chip size="sm" tone="accent">
							Author
						</Chip>
					) : null}
				</View>
				<Typography type="body-xs" tone="muted">
					{formatDate(createdAt, "short")}
				</Typography>
				<RichText
					spans={splitLinks(body).map(({ text, url }) =>
						url
							? { text, link: url, font: FONTS.medium, color: processColor(palette.accent), underline: true }
							: { text },
					)}
					onLinkPress={openLink}
					color={withAlpha(palette.foreground, 0.9)}
					font={FONTS.regular}
					fontSize={15}
					lineHeight={24}
					selectable
					layout={{ marginTop: 4 }}
				/>
			</View>
		</View>
	);
}

/** Two comment rows, the footprint of a short discussion. */
function CommentsSkeleton() {
	const describe = useAccessibility({ label: "Loading comments" });
	return (
		<View ref={describe} layout={{ gap: 20 }}>
			{(["92%", "75%"] as const).map((width) => (
				<View key={width} layout={{ flexDirection: "row", gap: AVATAR_GAP }}>
					<Skeleton layout={{ width: AVATAR, height: AVATAR }} cornerRadius={AVATAR / 2} />
					<View layout={{ flex: 1, gap: 8, paddingTop: 4 }}>
						<Skeleton layout={{ width: 112, height: 14 }} />
						<Skeleton layout={{ width: 80, height: 12 }} />
						<Skeleton layout={{ width, height: 16, marginTop: 4 }} />
					</View>
				</View>
			))}
		</View>
	);
}
