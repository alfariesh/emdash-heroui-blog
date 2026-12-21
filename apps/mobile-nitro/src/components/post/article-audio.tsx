import type { ApiPost } from "@blog/shared";
import { formatTime, listenLabel, listenMinutes, speedLabel } from "@blog/shared/reader";
import { ProgressRing } from "app-readerviews";
import { Device } from "app-device";
import { useSafeAreaInsets, View } from "nitro-ui-renderer";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Glass } from "@/components/ui/glass";
import { Icon } from "@/components/ui/icon";
import { FILL, RADIUS } from "@/components/ui/layout";
import { Presence } from "@/components/ui/presence";
import { Pressable } from "@/components/ui/pressable";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { SwitchTrack } from "@/components/ui/switch";
import { Typography } from "@/components/ui/typography";
import {
	cycleSpeed,
	playTrack,
	retryPlayback,
	seekTo,
	setFollowAlong,
	skipBack,
	skipForward,
	stopPlayback,
	togglePlayback,
	useFollowAlong,
	usePlayback,
	type AudioTrack,
	type PlaybackState,
} from "@/lib/article-audio";
import {
	ArrowDownIcon,
	AudioPauseIcon,
	AudioPlayIcon,
	AudioSeekBackIcon,
	AudioSeekForwardIcon,
	AudioWaveIcon,
	CloseIcon,
	HeadphonesIcon,
	RefreshIcon,
	type IconImage,
} from "@/lib/icons";
import { router } from "@/navigation/router";
import { usePalette } from "@/theme/use-theme";

/** Same size and bottom offset as the back-to-top button, so the two share a row. */
export const MINI_PLAYER_HEIGHT = 48;
export const DOCK_BOTTOM_GAP = 16;
const FULL_PLAYER_RADIUS = 28;

/** The narration of a post as a player track, or null when the post has none. */
export function audioTrack(post: ApiPost): AudioTrack | null {
	if (!post.audio) return null;
	return {
		slug: post.slug,
		title: post.title,
		url: post.audio.url,
		durationMs: post.audio.durationMs,
		voice: post.audio.voice,
		artworkUrl: post.featuredImage?.url ?? null,
	};
}

interface ListenButtonProps {
	track: AudioTrack;
	/** Opens the full player (after starting this narration if needed). */
	onOpen: () => void;
}

/**
 * "Listen · 6 min" pill beside the article byline. It starts this post's narration and opens the player docked
 * at the bottom; while this post is playing it reads "Playing" and just opens the player.
 */
export function ListenButton({ track, onOpen }: ListenButtonProps) {
	const palette = usePalette();
	const playback = usePlayback();
	const playing = playback.track?.url === track.url && playback.playing;

	return (
		<Pressable
			label={playing ? "Playing. Open the audio player" : `Listen to this article, ${listenLabel(track.durationMs)}`}
			onPress={() => {
				Device.haptic("light");
				if (!playing) playTrack(track);
				onOpen();
			}}
			layout={{
				height: 36,
				flexShrink: 0,
				flexDirection: "row",
				alignItems: "center",
				gap: 6,
				paddingHorizontal: 14,
			}}
			style={{ background: palette.accentSoft, cornerRadius: 18 }}
		>
			<Icon icon={playing ? AudioWaveIcon : HeadphonesIcon} size={16} tone="accentSoftForeground" />
			<Typography type="body-sm" weight="semibold" tone="accentSoftForeground" lines={1}>
				{playing ? "Playing" : `Listen · ${listenMinutes(track.durationMs)} min`}
			</Typography>
		</Pressable>
	);
}

interface AudioDockProps {
	/** Slug of the article on screen: another post's narration offers a link to it. */
	slug: string;
	expanded: boolean;
	onExpand: () => void;
	onCollapse: () => void;
	/** Right inset of the mini player: leaves room for the back-to-top button in the same row. */
	endInset: number;
}

/**
 * The narration player docked at the bottom of article screens: the full card (opened from the Listen pill or
 * by tapping the mini player) or the mini player it shrinks into when the reader scrolls.
 */
export function AudioDock({ slug, expanded, onExpand, onCollapse, endInset }: AudioDockProps) {
	const { bottom } = useSafeAreaInsets();
	const playback = usePlayback();
	const track = playback.track;
	if (!track) return null;

	return (
		// Keyed, so each of the two shapes arrives with the entrance animation.
		<Presence
			key={expanded ? "full" : "mini"}
			visible
			layout={{
				position: "absolute",
				left: 16,
				right: expanded ? 16 : endInset,
				bottom: bottom + DOCK_BOTTOM_GAP,
			}}
		>
			<Glass cornerRadius={expanded ? FULL_PLAYER_RADIUS : MINI_PLAYER_HEIGHT / 2} />
			{expanded ? (
				<FullPlayer playback={playback} track={track} otherPost={track.slug !== slug} onCollapse={onCollapse} />
			) : (
				<MiniPlayer playback={playback} track={track} onExpand={onExpand} />
			)}
		</Presence>
	);
}

interface FullPlayerProps {
	playback: PlaybackState;
	track: AudioTrack;
	/** The narration belongs to another article than the one on screen. */
	otherPost: boolean;
	onCollapse: () => void;
}

function FullPlayer({ playback, track, otherPost, onCollapse }: FullPlayerProps) {
	const palette = usePalette();
	const { durationMs } = playback;
	// While the thumb is dragged the times show the drag; it seeks once, on release.
	const [dragMs, setDragMs] = useState<number | null>(null);
	const shownMs = dragMs ?? playback.positionMs;

	return (
		<View layout={{ gap: 12, padding: 16 }}>
			<View layout={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
				<View
					layout={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}
					style={{ background: palette.accentSoft, cornerRadius: 20 }}
				>
					<Icon icon={HeadphonesIcon} size={20} tone="accent" />
				</View>
				<View layout={{ flex: 1, minWidth: 0 }}>
					<Typography weight="semibold" lineHeight={24} lines={1}>
						{otherPost ? track.title : "Listen to this article"}
					</Typography>
					<Typography type="body-xs" tone="muted" lines={1}>
						{`${listenLabel(track.durationMs)} · ${track.voice}`}
					</Typography>
				</View>
				<RoundButton icon={ArrowDownIcon} label="Minimize player" onPress={onCollapse} size="sm" />
			</View>

			{otherPost ? (
				<Button
					variant="ghost"
					size="sm"
					layout={{ alignSelf: "flex-start" }}
					onPress={() => router.open({ name: "Post", slug: track.slug })}
				>
					Open article
				</Button>
			) : null}

			<View layout={{ gap: 4 }}>
				<Slider
					value={durationMs > 0 ? playback.positionMs / durationMs : 0}
					label="Playback position"
					valueText={`${formatTime(shownMs)} of ${formatTime(durationMs)}`}
					onChange={(value) => setDragMs(value * durationMs)}
					onCommit={(value) => {
						seekTo(value * durationMs);
						setDragMs(null);
					}}
				/>
				<View layout={{ flexDirection: "row", justifyContent: "space-between" }}>
					<Typography type="body-xs" tone="muted" lines={1}>
						{formatTime(shownMs)}
					</Typography>
					<Typography type="body-xs" tone="muted" lines={1}>
						{formatTime(durationMs)}
					</Typography>
				</View>
			</View>

			{playback.failed ? (
				<View
					layout={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 12, paddingVertical: 8 }}
					style={{ background: palette.control, cornerRadius: RADIUS["2xl"] }}
				>
					<Typography type="body-sm" layout={{ flex: 1 }}>
						Couldn't load the audio.
					</Typography>
					<Button variant="secondary" size="sm" icon={RefreshIcon} onPress={retryPlayback}>
						Try again
					</Button>
				</View>
			) : null}

			<View layout={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
				<SpeedButton speed={playback.speed} />
				<View layout={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
					<RoundButton icon={AudioSeekBackIcon} label="Back 10 seconds" onPress={skipBack} />
					<PlayButton playback={playback} />
					<RoundButton icon={AudioSeekForwardIcon} label="Forward 10 seconds" onPress={skipForward} />
				</View>
				<RoundButton icon={CloseIcon} label="Stop listening" onPress={stopPlayback} size="sm" />
			</View>

			<View layout={{ height: 1 }} style={{ background: palette.separator }} />
			<FollowAlongRow />
		</View>
	);
}

function FollowAlongRow() {
	const follow = useFollowAlong();
	const description = "Highlight and scroll to the text being read. Long-press a paragraph to play from it.";
	return (
		<Pressable
			label="Follow along"
			hint={description}
			role="switch"
			selected={follow}
			onPress={() => setFollowAlong(!follow)}
			layout={{ flexDirection: "row", alignItems: "center", gap: 12 }}
		>
			<View layout={{ flex: 1 }}>
				<Typography type="body-sm" weight="medium">
					Follow along
				</Typography>
				<Typography type="body-xs" tone="muted">
					{description}
				</Typography>
			</View>
			<SwitchTrack on={follow} />
		</Pressable>
	);
}

interface MiniPlayerProps {
	playback: PlaybackState;
	track: AudioTrack;
	onExpand: () => void;
}

/** One row as tall as the back-to-top button: progress ring around play/pause, title and time, speed. */
function MiniPlayer({ playback, track, onExpand }: MiniPlayerProps) {
	return (
		<View
			layout={{
				height: MINI_PLAYER_HEIGHT,
				flexDirection: "row",
				alignItems: "center",
				gap: 8,
				paddingLeft: 4,
				paddingRight: 6,
			}}
		>
			<RingPlayButton playback={playback} />
			<Pressable
				label={`${track.title}. Open the audio player`}
				onPress={onExpand}
				layout={{ flex: 1, minWidth: 0, justifyContent: "center" }}
			>
				<Typography type="body-sm" weight="semibold" lineHeight={20} lines={1}>
					{track.title}
				</Typography>
				<Typography type="body-xs" tone="muted" lineHeight={16} lines={1}>
					{playback.failed
						? "Couldn't load the audio"
						: `${formatTime(playback.positionMs)} / ${formatTime(playback.durationMs)}`}
				</Typography>
			</Pressable>
			<SpeedButton speed={playback.speed} compact />
		</View>
	);
}

/** What the play button does and shows right now. While the file buffers it can already be paused. */
function playAction({ failed, playing, buffering }: PlaybackState): {
	label: string;
	icon: IconImage;
	loading: boolean;
	onPress: () => void;
} {
	if (failed) return { label: "Try again", icon: RefreshIcon, loading: false, onPress: retryPlayback };
	const active = playing || buffering;
	return {
		label: active ? "Pause" : "Play",
		icon: active ? AudioPauseIcon : AudioPlayIcon,
		loading: buffering,
		onPress: togglePlayback,
	};
}

/** The full player's large button. */
function PlayButton({ playback }: { playback: PlaybackState }) {
	const palette = usePalette();
	const { label, icon, loading, onPress } = playAction(playback);
	return (
		<Pressable
			label={label}
			onPress={onPress}
			layout={{ width: 56, height: 56, alignItems: "center", justifyContent: "center" }}
			style={{ background: palette.accent, cornerRadius: 28 }}
		>
			{loading ? (
				<Spinner size={20} tone="accentForeground" />
			) : (
				<Icon icon={icon} size={26} tone="accentForeground" />
			)}
		</Pressable>
	);
}

/** The mini player's button, with playback progress drawn around it. */
function RingPlayButton({ playback }: { playback: PlaybackState }) {
	const palette = usePalette();
	const { label, icon, loading, onPress } = playAction(playback);
	const progress = playback.durationMs > 0 ? Math.min(1, playback.positionMs / playback.durationMs) : 0;
	return (
		<Pressable
			label={label}
			value={`${Math.round(progress * 100)}%`}
			onPress={onPress}
			layout={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}
		>
			<ProgressRing
				progress={progress}
				lineWidth={2.5}
				color={palette.accent}
				trackColor={palette.border}
				layout={FILL}
			/>
			{loading ? (
				<Spinner size={18} />
			) : (
				<Icon icon={icon} size={18} tone={playback.failed ? "danger" : "foreground"} />
			)}
		</Pressable>
	);
}

interface RoundButtonProps {
	icon: IconImage;
	label: string;
	onPress: () => void;
	size?: "sm" | "md";
}

function RoundButton({ icon, label, onPress, size = "md" }: RoundButtonProps) {
	const palette = usePalette();
	const side = size === "md" ? 44 : 36;
	return (
		<Pressable
			label={label}
			onPress={onPress}
			layout={{ width: side, height: side, alignItems: "center", justifyContent: "center" }}
			style={{ background: palette.control, cornerRadius: side / 2 }}
		>
			<Icon icon={icon} size={size === "md" ? 22 : 18} />
		</Pressable>
	);
}

function SpeedButton({ speed, compact = false }: { speed: number; compact?: boolean }) {
	const palette = usePalette();
	const height = compact ? 32 : 36;
	return (
		<Pressable
			label={`Playback speed ${speed}×`}
			hint="Changes the playback speed"
			onPress={cycleSpeed}
			layout={{ width: compact ? 48 : 56, height, alignItems: "center", justifyContent: "center" }}
			style={{ background: palette.control, cornerRadius: height / 2 }}
		>
			<Typography type="body-sm" weight="semibold" lines={1}>
				{speedLabel(speed)}
			</Typography>
		</Pressable>
	);
}
