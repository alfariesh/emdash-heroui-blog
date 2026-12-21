export interface AudioStatus {
	/** The file is ready to play from. */
	isLoaded: boolean;
	/** Audio is coming out right now. */
	isPlaying: boolean;
	/** Playback should be running: also true while buffering, false after a pause from the lock screen. */
	wantsToPlay: boolean;
	/** The file played to its end. */
	hasEnded: boolean;
	positionMs: number;
	/** 0 until the file's length is known. */
	durationMs: number;
	/** The file could not be loaded or decoded. */
	error?: string;
}
