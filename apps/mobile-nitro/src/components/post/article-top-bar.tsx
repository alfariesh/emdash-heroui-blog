import { useSafeAreaInsets, View, type ViewRef } from "nitro-ui-renderer";
import { useRef, type ReactNode } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Scrim } from "@/components/ui/scrim";
import { Typography } from "@/components/ui/typography";
import { ArrowLeftIcon } from "@/lib/icons";
import { progressBetween, useSignalEffect } from "@/lib/signal";
import type { ArticleScrollSignals } from "@/lib/use-article-scroll";
import { router } from "@/navigation/router";

export const TOP_BAR_HEIGHT = 56;
/** How far the background dissolves below the bar. */
const TAIL = 32;
/** Scroll distance over which the background fades in. */
const FADE = 48;
/** Scroll distance before and after the heading has slid under the bar over which the bar's title arrives. */
const TITLE_LEAD = 12;
const TITLE_TRAIL = 24;
const TITLE_RISE = 10;

interface ArticleTopBarProps {
	title: string;
	signals: ArticleScrollSignals;
	/** Offset at which the bar turns solid (the bottom of the hero image, or ~0). */
	solidAt: number;
	actions?: ReactNode;
}

/**
 * Floating top bar for the article screen. Over the hero it is just the round buttons; as the hero scrolls
 * away the background fades in, and the title rises into the bar as the article's heading disappears under it.
 */
export function ArticleTopBar({ title, signals, solidAt, actions }: ArticleTopBarProps) {
	const { top } = useSafeAreaInsets();
	const background = useRef<ViewRef | null>(null);
	const titleView = useRef<ViewRef | null>(null);

	useSignalEffect(signals.offset, (offset) => {
		if (background.current) background.current.opacity = progressBetween(offset, Math.max(0, solidAt - FADE), solidAt);
	});
	useSignalEffect(signals.titlePassed, (passed) => {
		const view = titleView.current;
		if (!view) return;
		const visible = progressBetween(passed, -TITLE_LEAD, TITLE_TRAIL);
		view.opacity = visible;
		view.setTranslation(0, (1 - visible) * TITLE_RISE, 0);
	});

	return (
		<View layout={{ position: "absolute", top: 0, left: 0, right: 0, paddingTop: top }}>
			<View
				ref={background}
				layout={{ position: "absolute", top: 0, left: 0, right: 0, height: top + TOP_BAR_HEIGHT + TAIL }}
				isUserInteractionEnabled={false}
			>
				<Scrim />
			</View>
			<View
				layout={{ height: TOP_BAR_HEIGHT, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16 }}
			>
				<IconButton icon={ArrowLeftIcon} label="Back" onPress={() => router.back()} />
				<View ref={titleView} layout={{ flex: 1, minWidth: 0 }} isUserInteractionEnabled={false}>
					<Typography type="body-sm" weight="semibold" align="center" lines={1}>
						{title}
					</Typography>
				</View>
				<View layout={{ flexDirection: "row", gap: 8 }}>{actions}</View>
			</View>
		</View>
	);
}
