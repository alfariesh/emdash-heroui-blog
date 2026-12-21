/**
 * The colour palette of apps/mobile (`src/global.css`) and the web app, as plain values: NitroUI has no
 * stylesheets. Change a colour in every app or in none. `packages/shared/src/palette-contrast.test.ts`
 * checks the text pairs in this file too.
 */
export interface Palette {
	background: string;
	foreground: string;
	surface: string;
	surfaceSecondary: string;
	surfaceTertiary: string;
	overlay: string;
	muted: string;
	accent: string;
	accentForeground: string;
	/** Accent at 15%: tiles and soft chips. */
	accentSoft: string;
	/** Text on `accentSoft`. */
	accentSoftForeground: string;
	/** Neutral fill of buttons, chips and tracks. */
	control: string;
	controlForeground: string;
	border: string;
	separator: string;
	danger: string;
	success: string;
}

export const LIGHT_PALETTE: Palette = {
	background: "#f5f3f1",
	foreground: "#000000",
	surface: "#fdfcfc",
	surfaceSecondary: "#f5f3f1",
	surfaceTertiary: "#ebe8e4",
	overlay: "#fdfcfc",
	muted: "#6d675f",
	accent: "#bf3302",
	accentForeground: "#fdfcfc",
	accentSoft: "#bf330226",
	accentSoftForeground: "#8d2301",
	control: "#ebe8e4",
	controlForeground: "#44403b",
	border: "#ebe8e4",
	separator: "#ccc7c1",
	danger: "#ff383c",
	success: "#17c964",
};

export const DARK_PALETTE: Palette = {
	background: "#0c0b0a",
	foreground: "#fdfcfc",
	surface: "#171513",
	surfaceSecondary: "#221f1c",
	surfaceTertiary: "#2c2925",
	overlay: "#171513",
	muted: "#a59f97",
	accent: "#ff4704",
	accentForeground: "#000000",
	accentSoft: "#ff470426",
	accentSoftForeground: "#ff7550",
	control: "#2c2925",
	controlForeground: "#fdfcfc",
	border: "#34302c",
	separator: "#4a4640",
	danger: "#db3b3e",
	success: "#17c964",
};

/** A `#rrggbb` colour with an opacity from 0 to 1. */
export function withAlpha(color: string, alpha: number): string {
	const channel = Math.round(Math.min(1, Math.max(0, alpha)) * 255);
	return `${color.slice(0, 7)}${channel.toString(16).padStart(2, "0")}`;
}
