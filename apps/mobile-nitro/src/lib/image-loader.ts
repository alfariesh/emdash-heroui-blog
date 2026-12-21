/**
 * Remote images. NitroUI loads images from bytes, not URLs, so this fetches them (the native HTTP stack keeps
 * its own disk cache) and keeps the most recent loaders in memory: a recycled list cell shows its picture at
 * once instead of downloading and decoding it again.
 */
import { ImageLoader } from "nitro-ui-renderer/hybrids";

export type ImageStatus = "loading" | "loaded" | "failed";

export interface RemoteImage {
	readonly loader: ImageLoader;
	readonly status: ImageStatus;
	/** Reports the end of the download; returns a function that stops it. */
	subscribe(listener: () => void): () => void;
}

const MAX_IMAGES = 80;
const images = new Map<string, RemoteImage>();

function createRemoteImage(url: string): RemoteImage {
	let status: ImageStatus = "loading";
	const listeners = new Set<() => void>();
	const settle = (next: ImageStatus) => {
		status = next;
		for (const listener of listeners) listener();
	};

	const loader = new ImageLoader(async () => {
		try {
			const response = await fetch(url);
			if (!response.ok) throw new Error(`Image request failed with status ${response.status}.`);
			const bytes = await response.arrayBuffer();
			settle("loaded");
			return bytes;
		} catch (error) {
			// Forget it, so the next view that shows this image tries again.
			images.delete(url);
			settle("failed");
			throw error;
		}
	});

	return {
		loader,
		get status() {
			return status;
		},
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
	};
}

/** The shared loader for a URL. */
export function remoteImage(url: string): RemoteImage {
	const cached = images.get(url);
	if (cached) {
		// Re-inserted at the end: the map's order is the eviction order.
		images.delete(url);
		images.set(url, cached);
		return cached;
	}
	const created = createRemoteImage(url);
	images.set(url, created);
	if (images.size > MAX_IMAGES) {
		const oldest = images.keys().next().value;
		if (oldest !== undefined) images.delete(oldest);
	}
	return created;
}
