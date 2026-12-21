/**
 * Light / dark / system theme. NitroUI's Appearance owns the active scheme, so native controls, the tab
 * bar and the keyboard follow it; this module remembers the reader's choice and maps it to the palette.
 */
import { Appearance, useColorScheme, type ColorSchemeName } from "nitro-ui-renderer";
import { useSyncExternalStore } from "react";
import { storage } from "@/lib/storage";
import { DARK_PALETTE, LIGHT_PALETTE, type Palette } from "./palette";

export type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();

let current: ThemePreference = "system";

function isThemePreference(value: unknown): value is ThemePreference {
	return value === "system" || value === "light" || value === "dark";
}

function apply(preference: ThemePreference): void {
	Appearance.setColorScheme(preference === "system" ? "auto" : preference);
}

/** Restores the stored choice. Runs once, before the first render, so the wrong theme never flashes. */
export function applyStoredTheme(): void {
	const stored = storage.getItem(STORAGE_KEY);
	current = isThemePreference(stored) ? stored : "system";
	if (current !== "system") apply(current);
}

/** Switches the theme now and on later launches. */
export function setThemePreference(preference: ThemePreference): void {
	if (preference === current) return;
	current = preference;
	apply(preference);
	storage.setItem(STORAGE_KEY, preference);
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

/** The stored choice, "system" included. */
export function useThemePreference(): ThemePreference {
	return useSyncExternalStore(subscribe, () => current);
}

function paletteFor(scheme: ColorSchemeName): Palette {
	return scheme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
}

/** The colours at startup, for code that runs before React. */
export function initialPalette(): Palette {
	return paletteFor(Appearance.getColorScheme());
}

/** The colours of the active scheme. */
export function usePalette(): Palette {
	return paletteFor(useColorScheme());
}
