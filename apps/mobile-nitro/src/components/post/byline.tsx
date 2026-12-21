import { formatReadingTime, type ApiByline } from "@blog/shared";
import { View } from "nitro-ui-renderer";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import type { Layout } from "@/components/ui/layout";
import { Typography } from "@/components/ui/typography";

const AVATAR_SIZES = { sm: 28, md: 48 } as const;
const OVERLAP = 10;

interface BylineProps {
	bylines: ApiByline[];
	/** Names spelled out before the rest collapse into "+N". */
	max?: number;
	size?: keyof typeof AVATAR_SIZES;
	/** Show each author's role ("Guest contributor") under the names. */
	showRole?: boolean;
	/** Optional metadata for full-size cards and article headers. Compact cards omit it. */
	children?: ReactNode;
	/** Full-size cards and article headers align reading time with the author names. */
	readingTime?: number;
	layout?: Layout;
}

/** Overlapping avatars and author names, like the web's Byline.astro. */
export function Byline({ bylines, max = 1, size = "sm", showRole = false, children, readingTime, layout }: BylineProps) {
	const duration =
		readingTime === undefined ? null : (
			<Typography type="body-xs" tone="muted" lines={1} layout={{ flexShrink: 0 }}>
				{formatReadingTime(readingTime)}
			</Typography>
		);
	if (bylines.length === 0) {
		if (!children && !duration) return null;
		return (
			<View layout={layout}>
				{duration}
				{children}
			</View>
		);
	}

	const names = bylines.slice(0, max).map((byline) => byline.name);
	const hidden = bylines.length - names.length;
	const role = showRole ? bylines.find((byline) => byline.role)?.role : null;

	return (
		<View layout={{ flexDirection: "row", alignItems: "center", gap: 10, ...layout }}>
			<View layout={{ flexDirection: "row" }}>
				{bylines.slice(0, 3).map((byline, index) => (
					<Avatar
						key={`${byline.name}-${index}`}
						name={byline.name}
						imageUrl={byline.avatarUrl}
						size={AVATAR_SIZES[size]}
						layout={index > 0 ? { marginLeft: -OVERLAP } : undefined}
					/>
				))}
			</View>
			<View layout={{ flex: 1, minWidth: 0 }}>
				<View layout={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
					<View layout={{ flex: 1, minWidth: 0, flexDirection: "row", gap: 4 }}>
						<Typography type="body-sm" weight="medium" lines={1} layout={{ flexShrink: 1 }}>
							{names.join(", ")}
						</Typography>
						{hidden > 0 ? (
							<Typography type="body-sm" tone="muted" lines={1} layout={{ flexShrink: 0 }}>
								{`+${hidden}`}
							</Typography>
						) : null}
					</View>
					{duration}
				</View>
				{children}
				{role ? (
					<Typography type="body-xs" tone="muted" lines={1}>
						{role}
					</Typography>
				) : null}
			</View>
		</View>
	);
}
