import type { ReadingPosition } from "@blog/shared/reader";
import { Application } from "nitro-ui-core";
import { useEffect, useEffectEvent, useState } from "react";
import { getReadingPosition, saveReadingPosition } from "./reading-progress";

/** After this long the reader has clearly chosen to start over. */
const OFFER_MS = 10_000;

interface ReadingPositionOptions {
	slug: string;
	/** The full body has rendered (not the placeholder), so offsets are real. */
	ready: boolean;
	/** False when the screen opens somewhere specific (a #comments link). */
	offer: boolean;
	/** Where the reader is now, or null while they have not scrolled (nothing to save). */
	current: () => ReadingPositionNow | null;
}

export interface ReadingPositionNow {
	/** Scroll offset in points. */
	offset: number;
	/** Share of the body read, 0–1. */
	progress: number;
}

interface ReadingPositionState {
	/** Where the last visit ended, if it is worth resuming. */
	saved: ReadingPosition | undefined;
	/** Whether to offer it right now. */
	offered: boolean;
	dismiss: () => void;
}

/**
 * "Continue reading" for one article screen. Saves the position when the screen closes or the app leaves the
 * foreground, and exposes the previous visit's position for a resume offer.
 */
export function useReadingPosition({ slug, ready, offer, current }: ReadingPositionOptions): ReadingPositionState {
	// Read once on open: the offer is about the previous visit, not this one.
	const [saved] = useState(() => getReadingPosition(slug));
	const [dismissed, setDismissed] = useState(false);
	const save = useEffectEvent(() => {
		const position = current();
		if (position) saveReadingPosition(slug, position.offset, position.progress);
	});

	useEffect(() => {
		if (!ready) return;
		const subscription = Application.addOnStateChangedListener((state) => {
			if (state !== "active") save();
		});
		return () => {
			subscription.remove();
			save();
		};
	}, [ready]);

	const offered = ready && offer && !dismissed && saved !== undefined;
	useEffect(() => {
		if (!offered) return;
		const timer = setTimeout(() => setDismissed(true), OFFER_MS);
		return () => clearTimeout(timer);
	}, [offered]);

	return { saved, offered, dismiss: () => setDismissed(true) };
}
