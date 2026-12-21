/**
 * Hugeicons (free set) used by the app, as SVG files written by `scripts/generate-icons.ts` (`pnpm icons`).
 * Category icon *keys* are shared with the other apps via @blog/shared; the `satisfies` check fails the build
 * when a key is added there but not here (compare apps/mobile/src/lib/icons.ts).
 */
import { getCategoryIcon, type CategoryIconKey } from "@blog/shared";
import type { ImageLoader } from "nitro-ui-renderer/hybrids";
import bookCategory from "@/assets/icons/category-book.svg";
import cameraCategory from "@/assets/icons/category-camera.svg";
import codeCategory from "@/assets/icons/category-code.svg";
import designCategory from "@/assets/icons/category-design.svg";
import folderCategory from "@/assets/icons/category-folder.svg";
import foodCategory from "@/assets/icons/category-food.svg";
import ideaCategory from "@/assets/icons/category-idea.svg";
import newsCategory from "@/assets/icons/category-news.svg";
import noteCategory from "@/assets/icons/category-note.svg";
import travelCategory from "@/assets/icons/category-travel.svg";
import workCategory from "@/assets/icons/category-work.svg";
import worldCategory from "@/assets/icons/category-world.svg";

/** A bundled single-colour vector; tint it with the `Icon` component. */
export type IconImage = ImageLoader;

export { default as AlertIcon } from "@/assets/icons/alert.svg";
export { default as ArrowDownIcon } from "@/assets/icons/arrow-down.svg";
export { default as ArrowLeftIcon } from "@/assets/icons/arrow-left.svg";
export { default as ArrowRightIcon } from "@/assets/icons/arrow-right.svg";
export { default as ArrowUpIcon } from "@/assets/icons/arrow-up.svg";
export { default as ArrowUpRightIcon } from "@/assets/icons/arrow-up-right.svg";
export { default as AudioPauseIcon } from "@/assets/icons/audio-pause.svg";
export { default as AudioPlayIcon } from "@/assets/icons/audio-play.svg";
export { default as AudioSeekBackIcon } from "@/assets/icons/audio-seek-back.svg";
export { default as AudioSeekForwardIcon } from "@/assets/icons/audio-seek-forward.svg";
export { default as AudioWaveIcon } from "@/assets/icons/audio-wave.svg";
export { default as BookmarkIcon } from "@/assets/icons/bookmark.svg";
export { default as BookOpenIcon } from "@/assets/icons/book-open.svg";
export { default as CheckIcon } from "@/assets/icons/check.svg";
export { default as CloseIcon } from "@/assets/icons/close.svg";
export { default as CommentWriteIcon } from "@/assets/icons/comment-write.svg";
export { default as CompassIcon } from "@/assets/icons/compass.svg";
export { default as DatabaseIcon } from "@/assets/icons/database.svg";
export { default as FileNotFoundIcon } from "@/assets/icons/file-not-found.svg";
export { default as GlobeIcon } from "@/assets/icons/globe.svg";
export { default as HashtagIcon } from "@/assets/icons/hashtag.svg";
export { default as HeadphonesIcon } from "@/assets/icons/headphones.svg";
export { default as HomeIcon } from "@/assets/icons/home.svg";
export { default as InformationIcon } from "@/assets/icons/information.svg";
export { default as LinkIcon } from "@/assets/icons/link.svg";
export { default as MoonIcon } from "@/assets/icons/moon.svg";
export { default as NotificationIcon } from "@/assets/icons/notification.svg";
export { default as PlayIcon } from "@/assets/icons/play.svg";
export { default as RefreshIcon } from "@/assets/icons/refresh.svg";
export { default as SearchIcon } from "@/assets/icons/search.svg";
export { default as SearchRemoveIcon } from "@/assets/icons/search-remove.svg";
export { default as SettingsIcon } from "@/assets/icons/settings.svg";
export { default as ShareIcon } from "@/assets/icons/share.svg";
export { default as SmartPhoneIcon } from "@/assets/icons/smart-phone.svg";
export { default as SunIcon } from "@/assets/icons/sun.svg";
export { default as WifiOffIcon } from "@/assets/icons/wifi-off.svg";

export const CATEGORY_ICON_MAP = {
	folder: folderCategory,
	code: codeCategory,
	design: designCategory,
	note: noteCategory,
	idea: ideaCategory,
	book: bookCategory,
	camera: cameraCategory,
	travel: travelCategory,
	food: foodCategory,
	news: newsCategory,
	work: workCategory,
	world: worldCategory,
} satisfies Record<CategoryIconKey, IconImage>;

/**
 * Icon for a category. Prefers the key the API sent (`ApiTermRef.icon`), so a newer server key falls back to
 * the slug map and then to the folder icon.
 */
export function categoryIcon(slug: string, key?: string | null): IconImage {
	if (key && key in CATEGORY_ICON_MAP) return CATEGORY_ICON_MAP[key as CategoryIconKey];
	return CATEGORY_ICON_MAP[getCategoryIcon(slug)];
}
