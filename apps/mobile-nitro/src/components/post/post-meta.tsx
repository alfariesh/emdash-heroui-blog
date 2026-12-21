import { formatDate } from "@blog/shared";
import { Typography } from "@/components/ui/typography";

interface PostMetaProps {
	publishedAt: string | null;
	/** short: "Nov 4, 2026"; long: "November 4, 2026". */
	dateStyle?: "short" | "long";
}

/** Publication date below the author names; reading time belongs on the names' row. */
export function PostMeta({ publishedAt, dateStyle = "short" }: PostMetaProps) {
	if (!publishedAt) return null;
	return (
		<Typography type="body-xs" tone="muted" lines={1}>
			{formatDate(publishedAt, dateStyle)}
		</Typography>
	);
}
