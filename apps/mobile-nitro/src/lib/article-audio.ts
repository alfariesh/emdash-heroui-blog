/**
 * "Listen to this article": one narration at a time, played by the app-audioplayer module and shared by every
 * screen through a small external store, so it keeps playing while the reader moves around. The timing rules
 * live in @blog/shared/reader; compare apps/mobile/src/lib/article-audio.ts.
 */
import type { ApiPostAudio } from "@blog/shared";
import {
	clampSeek,
	isStalled,
	nextSpeed,
	positionAt,
	positionToSave,
	resumeStartMs,
	type ReadAlongPosition,
} from "@blog/shared/reader";
import { AudioPlayer, type AudioStatus } from "app-audioplayer";
import { useSyncExternalStore } from "react";
import { storage } from "./storage";

/** What is playing: enough for the controls and the lock screen. */
export interface AudioTrack {
	slug: string;
	title: string;
	/** MP3 URL; it also identifies the narration's version. */
	url: string;
	durationMs: number;
	/** Narrator, shown as the lock screen's artist. */
	voice: string;
	artworkUrl: string | null;
}

export interface PlaybackState {
	track: AudioTrack | null;
	playing: boolean;
	buffering: boolean;
	positionMs: number;
	durationMs: number;
	speed: number;
	/** The file failed to load, or stalled: playback stopped until `retryPlayback()`. */
	failed: boolean;
}

const SEEK_STEP_MS = 10_000;
/** Saving the resume position while playing; pausing and stopping save at once. */
const SAVE_EVERY_MS = 5000;
const FOLLOW_KEY = "article-audio:follow";
/** Per file, so a regenerated narration starts from the beginning. */
const positionKey = (url: string) => `article-audio:position:${url}`;

const IDLE: PlaybackState = {
	track: null,
	playing: false,
	buffering: false,
	positionMs: 0,
	durationMs: 0,
	speed: 1,
	failed: false,
};

let state: PlaybackState = IDLE;
/** Timings for `state.track`, once fetched. */
let narration: ApiPostAudio | null = null;
let position: ReadAlongPosition | null = null;
let followAlong: boolean | null = null;
/** The reader asked to play (the status may still say "not loaded"). */
let wantsToPlay = false;
let lastProgressAt = 0;
let lastSavedAt = 0;
let watchdog: ReturnType<typeof setInterval> | null = null;
/** Bumped by every (re)load, so screens can retry requests that failed with the file. */
let loadAttempt = 0;

const listeners = new Set<() => void>();

function emit() {
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

function update(patch: Partial<PlaybackState>) {
	state = { ...state, ...patch };
	position = narration ? positionAt(narration.blocks, state.positionMs) : null;
	emit();
}

function savePosition() {
	const track = state.track;
	if (!track) return;
	lastSavedAt = Date.now();
	const ms = positionToSave(state.positionMs, state.durationMs);
	if (ms === null) storage.removeItem(positionKey(track.url));
	else storage.setItem(positionKey(track.url), String(ms));
}

function savedStartMs(track: AudioTrack): number {
	return resumeStartMs(Number(storage.getItem(positionKey(track.url))), track.durationMs);
}

/** A file that never loads may report no error; "no progress for a while" becomes a failure the controls offer to retry. */
function startWatchdog() {
	lastProgressAt = Date.now();
	watchdog ??= setInterval(() => {
		if (isStalled({ wantsToPlay, lastProgressAt, now: Date.now() })) fail();
	}, 1000);
}

function stopWatchdog() {
	if (watchdog) clearInterval(watchdog);
	watchdog = null;
}

function fail() {
	wantsToPlay = false;
	stopWatchdog();
	AudioPlayer.pause();
	update({ playing: false, buffering: false, failed: true });
}

function onStatus(status: AudioStatus) {
	if (!state.track) return;
	if (status.error) {
		// The status keeps reporting the error until the next load; fail once.
		if (!state.failed) fail();
		return;
	}
	// Until the file is ready the position is not real yet: keep the one it will start from.
	if (!status.isLoaded) {
		update({ playing: false, buffering: wantsToPlay });
		return;
	}
	const durationMs = status.durationMs > 0 ? status.durationMs : state.durationMs;
	const positionMs = status.hasEnded ? durationMs : status.positionMs;
	if (positionMs !== state.positionMs) lastProgressAt = Date.now();
	const wasPlaying = state.playing;
	// Follows the lock screen too: its buttons change playback without passing through this file.
	if (status.wantsToPlay && !wantsToPlay) {
		wantsToPlay = true;
		startWatchdog();
	} else if (!status.wantsToPlay && wantsToPlay) {
		wantsToPlay = false;
		stopWatchdog();
	}
	update({
		playing: status.isPlaying,
		buffering: status.wantsToPlay && !status.isPlaying,
		// At the end the position stays on the last frame, so "play" can tell to start over.
		positionMs,
		durationMs,
		// A stalled file can become ready after we gave up: keep offering "Try again" until something plays it.
		failed: state.failed && !status.wantsToPlay,
	});
	if (wasPlaying && (!status.isPlaying || Date.now() - lastSavedAt >= SAVE_EVERY_MS)) savePosition();
}

function load(track: AudioTrack, startMs: number) {
	loadAttempt += 1;
	AudioPlayer.setStatusListener(onStatus);
	AudioPlayer.load(
		{ url: track.url, title: track.title, artist: track.voice, artworkUrl: track.artworkUrl ?? undefined },
		startMs,
	);
	AudioPlayer.setRate(state.speed);
}

function play() {
	wantsToPlay = true;
	startWatchdog();
	AudioPlayer.play();
}

/**
 * Starts (or resumes) a post's narration, from where the reader left it last time; another post's narration
 * stops.
 */
export function playTrack(track: AudioTrack): void {
	if (state.track?.url === track.url) {
		if (state.failed) retryPlayback();
		else if (!state.playing) resume();
		return;
	}
	savePosition();
	narration = null;
	const startMs = savedStartMs(track);
	state = { ...IDLE, track, durationMs: track.durationMs, speed: state.speed, positionMs: startMs, buffering: true };
	load(track, startMs);
	play();
	update({});
}

/** Reloads a file that failed and plays on from the same position. */
export function retryPlayback(): void {
	if (!state.track) return;
	load(state.track, state.positionMs);
	update({ failed: false, buffering: true });
	play();
}

function resume() {
	if (!state.track) return;
	if (state.failed) {
		retryPlayback();
		return;
	}
	// Finished: "play" starts over.
	if (state.positionMs >= state.durationMs - 250) seekTo(0);
	play();
	update({ playing: true });
}

export function togglePlayback(): void {
	if (!state.track) return;
	if (state.playing || wantsToPlay) {
		wantsToPlay = false;
		stopWatchdog();
		AudioPlayer.pause();
		update({ playing: false, buffering: false });
		savePosition();
	} else resume();
}

export function seekTo(ms: number): void {
	if (!state.track) return;
	const target = clampSeek(ms, state.durationMs);
	// A failed file has nothing to seek in; the retry loads it at this position.
	if (!state.failed) AudioPlayer.seekTo(target);
	lastProgressAt = Date.now();
	// Move the controls and highlight now; the next status update confirms.
	update({ positionMs: target });
}

export const skipBack = () => seekTo(state.positionMs - SEEK_STEP_MS);
export const skipForward = () => seekTo(state.positionMs + SEEK_STEP_MS);

/** Plays from the start of a narrated block ("Play from here"); false when it is not narrated. */
export function playFromBlock(key: string): boolean {
	const block = narration?.blocks.find((candidate) => candidate.key === key);
	if (!block) return false;
	seekTo(block.startMs);
	if (!state.playing) resume();
	return true;
}

/** The next playback speed; applies to the current and later narrations. */
export function cycleSpeed(): void {
	const speed = nextSpeed(state.speed);
	if (state.track) AudioPlayer.setRate(speed);
	update({ speed });
}

/** Stops the narration and removes the mini player and lock screen controls. */
export function stopPlayback(): void {
	savePosition();
	wantsToPlay = false;
	stopWatchdog();
	AudioPlayer.setStatusListener(undefined);
	AudioPlayer.unload();
	narration = null;
	state = { ...IDLE, speed: state.speed };
	update({});
}

/** Attaches fetched timings, if they belong to the file that is playing. */
export function attachNarration(data: ApiPostAudio): void {
	if (state.track?.url !== data.url || narration === data) return;
	narration = data;
	update({});
}

function readFollowAlong(): boolean {
	followAlong ??= storage.getItem(FOLLOW_KEY) !== "off";
	return followAlong;
}

/** "Follow along": highlight and scroll with the narration. On by default, remembered. */
export function setFollowAlong(on: boolean): void {
	followAlong = on;
	storage.setItem(FOLLOW_KEY, on ? "on" : "off");
	emit();
}

export function usePlayback(): PlaybackState {
	return useSyncExternalStore(subscribe, () => state);
}

/** The loaded narration's track; changes only when another one starts or it stops. */
export function useActiveTrack(): AudioTrack | null {
	return useSyncExternalStore(subscribe, () => state.track);
}

export function useFollowAlong(): boolean {
	return useSyncExternalStore(subscribe, readFollowAlong);
}

/** Changes whenever a narration is (re)loaded, e.g. after "Try again". */
export function useLoadAttempt(): number {
	return useSyncExternalStore(subscribe, () => loadAttempt);
}

/** This post's narration is loaded with its timings, so blocks can be played from. */
export function useNarrationReady(slug: string): boolean {
	return useSyncExternalStore(subscribe, () => narration !== null && state.track?.slug === slug);
}

/**
 * Read-along state of one rendered block: null when it is not being read (or follow-along is off), -1 to
 * highlight the whole block (estimated timings, or between words), else the index of the word being read.
 */
export function useReadAlongWord(slug: string, key: string | undefined): number | null {
	return useSyncExternalStore(subscribe, () => {
		if (!key || !position || !narration || state.track?.slug !== slug || !readFollowAlong()) return null;
		if (narration.blocks[position.block]?.key !== key) return null;
		return narration.timing === "word" ? position.word : -1;
	});
}
