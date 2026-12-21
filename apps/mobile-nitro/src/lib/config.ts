import { Platform } from "nitro-ui-core";

/** Where `pnpm dev` in apps/web answers, as seen from an emulator and from the iOS simulator. */
const DEV_ORIGIN = Platform.select({ android: "http://10.0.2.2:4321", ios: "http://localhost:4321" });

/**
 * Origin of apps/web, whose public `/api/v1` the app reads.
 *
 * 1. `NITRO_PUBLIC_API_URL` (apps/mobile-nitro/.env), inlined at build time. Only the literal
 *    `process.env.NITRO_PUBLIC_*` expression is inlined, so do not read it dynamically.
 * 2. In development only: the web dev server on this computer. A physical phone cannot reach that
 *    address, so set the variable to the computer's LAN address there.
 */
function resolveApiUrl(): string | null {
	const fromEnv = process.env.NITRO_PUBLIC_API_URL?.trim();
	if (fromEnv) return fromEnv.replace(/\/+$/, "");
	return __DEV__ ? DEV_ORIGIN : null;
}

export const API_URL = resolveApiUrl();

/** The app's own link scheme (`scheme` in app.json, checked by native-config.test.ts). */
export const URL_SCHEME = "blognitro";
