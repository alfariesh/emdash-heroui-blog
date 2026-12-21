/**
 * Writes the app's Hugeicons (free set) as SVG files in `src/assets/icons`.
 *
 * NitroUI bundles image files, so the icon data of `@hugeicons/core-free-icons` becomes one SVG per icon:
 * a vector asset on iOS and a VectorDrawable on Android. The strokes are black and coloured at runtime with
 * `tintColor`. The files are committed; run `pnpm icons` after changing the list, then rebuild the app.
 */
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

type IconNode = [tag: string, attributes: Record<string, string | number>];

interface IconEntry {
	/** Export name in `@hugeicons/core-free-icons`. */
	name: string;
	strokeWidth?: number;
}

const DEFAULT_STROKE_WIDTH = 1.75;
/** For icons that are only used small or on a filled button. */
const STRONG_STROKE_WIDTH = 2;

/** File name → icon. The same icons as `apps/mobile/src/lib/icons.ts`. */
const ICONS: Record<string, IconEntry> = {
	alert: { name: "Alert02Icon" },
	"arrow-down": { name: "ArrowDown01Icon" },
	"arrow-left": { name: "ArrowLeft01Icon" },
	"arrow-right": { name: "ArrowRight01Icon" },
	"arrow-up": { name: "ArrowUp01Icon" },
	"arrow-up-right": { name: "ArrowUpRight01Icon" },
	"audio-pause": { name: "PauseIcon", strokeWidth: STRONG_STROKE_WIDTH },
	"audio-play": { name: "PlayIcon", strokeWidth: STRONG_STROKE_WIDTH },
	"audio-seek-back": { name: "GoBackward10SecIcon" },
	"audio-seek-forward": { name: "GoForward10SecIcon" },
	"audio-wave": { name: "AudioWave01Icon", strokeWidth: STRONG_STROKE_WIDTH },
	"book-open": { name: "BookOpen01Icon" },
	bookmark: { name: "Bookmark02Icon" },
	calendar: { name: "Calendar03Icon" },
	check: { name: "Tick02Icon", strokeWidth: STRONG_STROKE_WIDTH },
	clock: { name: "Clock01Icon" },
	close: { name: "Cancel01Icon" },
	comment: { name: "BubbleChatIcon" },
	"comment-write": { name: "BubbleChatEditIcon" },
	compass: { name: "Compass01Icon" },
	database: { name: "Database01Icon" },
	"file-not-found": { name: "FileNotFoundIcon" },
	globe: { name: "Globe02Icon" },
	hashtag: { name: "HashtagIcon" },
	headphones: { name: "HeadphonesIcon", strokeWidth: STRONG_STROKE_WIDTH },
	home: { name: "Home11Icon" },
	information: { name: "InformationCircleIcon" },
	link: { name: "LinkSquare02Icon" },
	moon: { name: "Moon02Icon" },
	notification: { name: "Notification03Icon" },
	play: { name: "PlayCircleIcon" },
	refresh: { name: "Refresh01Icon" },
	search: { name: "Search01Icon" },
	"search-remove": { name: "SearchRemoveIcon" },
	settings: { name: "Settings02Icon" },
	share: { name: "Share08Icon" },
	"smart-phone": { name: "SmartPhone01Icon" },
	sun: { name: "Sun03Icon" },
	trash: { name: "Delete02Icon" },
	"wifi-off": { name: "WifiDisconnected01Icon" },
	"category-book": { name: "Book02Icon" },
	"category-camera": { name: "Camera01Icon" },
	"category-code": { name: "SourceCodeIcon" },
	"category-design": { name: "PaintBoardIcon" },
	"category-folder": { name: "Folder01Icon" },
	"category-food": { name: "Restaurant01Icon" },
	"category-idea": { name: "Idea01Icon" },
	"category-news": { name: "News01Icon" },
	"category-note": { name: "Note01Icon" },
	"category-travel": { name: "Airplane01Icon" },
	"category-work": { name: "Briefcase01Icon" },
	"category-world": { name: "Globe02Icon" },
};

const outputDirectory = new URL("../src/assets/icons/", import.meta.url);

function kebabCase(name: string): string {
	return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function renderNode([tag, attributes]: IconNode, strokeWidth: number): string {
	const rendered = Object.entries(attributes)
		.filter(([name]) => name !== "key")
		.map(([name, value]) => {
			if (name === "strokeWidth") return `stroke-width="${strokeWidth}"`;
			return `${kebabCase(name)}="${value === "currentColor" ? "#000000" : value}"`;
		});
	return `<${tag} ${rendered.join(" ")}/>`;
}

function renderIcon(nodes: IconNode[], strokeWidth: number): string {
	return [
		'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">',
		...nodes.map((node) => `\t${renderNode(node, strokeWidth)}`),
		"</svg>",
		"",
	].join("\n");
}

await mkdir(outputDirectory, { recursive: true });
for (const file of await readdir(outputDirectory)) {
	if (file.endsWith(".svg") && !(file.slice(0, -4) in ICONS)) await rm(new URL(file, outputDirectory));
}
await Promise.all(
	Object.entries(ICONS).map(async ([file, { name, strokeWidth = DEFAULT_STROKE_WIDTH }]) => {
		const module = (await import(`@hugeicons/core-free-icons/${name}`)) as { default: IconNode[] };
		await writeFile(new URL(`${file}.svg`, outputDirectory), renderIcon(module.default, strokeWidth));
	}),
);
console.log(`Wrote ${Object.keys(ICONS).length} icons to ${fileURLToPath(outputDirectory)}`);
