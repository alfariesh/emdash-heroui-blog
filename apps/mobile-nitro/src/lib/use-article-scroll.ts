import { followScrollTarget, mayFollowScroll } from "@blog/shared/reader";
import { ViewTools } from "app-readerviews";
import { Device } from "app-device";
import type { ScrollEvent, ScrollViewRef, ViewRef } from "nitro-ui-renderer";
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { createSignal, type Signal } from "./signal";

/** Scroll events for this long after a programmatic scroll belong to its animation, not to the reader. */
const PROGRAMMATIC_MS = 700;
/** How long a #comments link keeps re-aiming while comments and "Read next" load below the card. */
const AIM_MS = 3000;
const AIM_INTERVAL_MS = 250;

/** What the floating controls follow. JavaScript runs on the UI thread, so they move with the scroll. */
export interface ArticleScrollSignals {
	/** Scroll offset in points. */
	offset: Signal<number>;
	/** Share of the body read, 0–1: comments and "Read next" below it count as finished. */
	progress: Signal<number>;
	/** How far the bottom of the article's heading is above the bottom of the top bar, in points. */
	titlePassed: Signal<number>;
}

interface ArticleScrollOptions {
	/** Height of the floating top bar, status bar included. */
	barHeight: number;
	/** Height at the bottom that floating controls cover. */
	coveredBottom: number;
	/** The reader scrolls on their own, as opposed to `scrollTo`. */
	onReaderScroll: () => void;
}

interface ArticleScroll {
	signals: ArticleScrollSignals;
	onScroll: (event: ScrollEvent) => void;
	scrollTo: (offset: number) => void;
	/** Follow-along: brings a block into the reading band, unless the reader has just scrolled. */
	follow: (block: ViewRef) => void;
	/** Whether the article has moved at all since it opened. */
	hasScrolled: () => boolean;
	scroller: RefObject<ScrollViewRef | null>;
	title: RefObject<ViewRef | null>;
	body: RefObject<ViewRef | null>;
	/** The comments card, for `useAimAtComments`. */
	comments: RefObject<ViewRef | null>;
}

/**
 * Scroll state of the article screen. NitroUI reports no layout events, so the positions of the heading and
 * the body are read from the native views on every scroll event, which also keeps them right while images load.
 */
export function useArticleScroll({ barHeight, coveredBottom, onReaderScroll }: ArticleScrollOptions): ArticleScroll {
	const [signals] = useState<ArticleScrollSignals>(() => ({
		offset: createSignal(0),
		progress: createSignal(0),
		titlePassed: createSignal(Number.NEGATIVE_INFINITY),
	}));
	const scroller = useRef<ScrollViewRef | null>(null);
	const title = useRef<ViewRef | null>(null);
	const body = useRef<ViewRef | null>(null);
	const comments = useRef<ViewRef | null>(null);
	const moved = useRef(false);
	const programmaticUntil = useRef(0);
	const lastReaderScroll = useRef(Number.NEGATIVE_INFINITY);

	const onScroll = ({ contentOffset: { y } }: ScrollEvent) => {
		if (y === signals.offset.get()) return;
		const now = Date.now();
		moved.current = true;
		if (now > programmaticUntil.current) {
			lastReaderScroll.current = now;
			onReaderScroll();
		}
		signals.offset.set(y);
		if (title.current) signals.titlePassed.set(barHeight - bottomInWindow(title.current));
		if (scroller.current && body.current) {
			// Offset at which the end of the body meets the bottom of the screen.
			const end = y + bottomInWindow(body.current) - bottomInWindow(scroller.current);
			signals.progress.set(end > 0 ? Math.min(1, Math.max(0, y / end)) : 1);
		}
	};

	const scrollTo = (offset: number) => {
		if (!scroller.current) return;
		programmaticUntil.current = Date.now() + PROGRAMMATIC_MS;
		ViewTools.scrollTo(scroller.current, offset, !Device.prefersReducedMotion);
	};

	const follow = (block: ViewRef) => {
		if (!scroller.current || !mayFollowScroll(Date.now(), lastReaderScroll.current)) return;
		const { y, height } = block.getFrameInWindow();
		const target = followScrollTarget({
			scrollY: signals.offset.get(),
			blockTop: y,
			blockHeight: height,
			viewportTop: barHeight,
			viewportHeight: bottomInWindow(scroller.current) - barHeight - coveredBottom,
		});
		if (target !== null) scrollTo(target);
	};

	return {
		signals,
		onScroll,
		scrollTo,
		follow,
		hasScrolled: () => moved.current,
		scroller,
		title,
		body,
		comments,
	};
}

function bottomInWindow(view: { getFrameInWindow(): { y: number; height: number } }): number {
	const { y, height } = view.getFrameInWindow();
	return y + height;
}

interface AimOptions {
	/** The screen was opened by a link to the comments, and the card is on it. */
	enabled: boolean;
	/** Where the top of the card should end up in the window. */
	top: number;
}

/**
 * Scrolls to the comments card after a "#comments" link. The page below the card loads later and can be too
 * short to bring the card to the top at first, so this aims again for a moment, until the reader takes over.
 */
export function useAimAtComments(scroll: ArticleScroll, { enabled, top }: AimOptions): { stop: () => void } {
	const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
	const lastOffset = useRef<number | null>(null);

	const aim = useEffectEvent(() => {
		if (!scroll.comments.current) return;
		const offset = scroll.signals.offset.get();
		const distance = scroll.comments.current.getFrameInWindow().y - top;
		// While an earlier scroll is still running the offset keeps changing: let it finish.
		if (offset !== lastOffset.current && lastOffset.current !== null) {
			lastOffset.current = offset;
			return;
		}
		lastOffset.current = offset;
		if (Math.abs(distance) > 2) scroll.scrollTo(Math.max(0, offset + distance));
	});

	useEffect(() => {
		if (!enabled) return;
		const deadline = Date.now() + AIM_MS;
		timer.current = setInterval(() => {
			if (Date.now() > deadline) clearInterval(timer.current);
			else aim();
		}, AIM_INTERVAL_MS);
		return () => clearInterval(timer.current);
	}, [enabled]);

	return { stop: () => clearInterval(timer.current) };
}
