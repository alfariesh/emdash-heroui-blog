import { Device } from "app-device";
import { playFromBlock, useNarrationReady } from "./article-audio";

/**
 * "Play from here": the long press action of a narrated block. Undefined until this post's narration is loaded
 * with its timings, and for blocks without a key.
 */
export function usePlayFromHere(slug: string, key: string | undefined): (() => void) | undefined {
	const ready = useNarrationReady(slug);
	if (!ready || !key) return undefined;
	return () => {
		if (playFromBlock(key)) Device.haptic("medium");
	};
}
