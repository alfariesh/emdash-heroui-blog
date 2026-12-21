import { Android, iOS, type HybridObject } from "nitro-core";
import type { AudioSource } from "./AudioSource";
import type { AudioStatus } from "./AudioStatus";

export * from "#nitro/AudioPlayer";

/**
 * The app's one audio player: spoken audio from a URL that keeps playing in
 * the background, with play, pause, seek and 10-second skips on the lock screen.
 */
@iOS({ language: "swift", implementation: { className: "HybridAudioPlayer" } })
@Android({ language: "kotlin", implementation: { className: "HybridAudioPlayer" } })
export declare class AudioPlayer extends HybridObject {
	/** Called on every change and about 10 times a second while playing. */
	static setStatusListener(listener: ((status: AudioStatus) => void) | undefined): void;

	/** Replaces the current file and seeks to `startMs` once it is ready. Does not start playback. */
	static load(source: AudioSource, startMs: number): void;

	static play(): void;
	static pause(): void;
	static seekTo(positionMs: number): void;
	/** Playback speed, 1 is normal. The pitch stays the same. */
	static setRate(rate: number): void;

	/** Stops playback and removes the lock screen controls. */
	static unload(): void;
}
