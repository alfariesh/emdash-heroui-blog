/**
 * Web paths that open in a mobile app instead of the browser, through
 * verified links (iOS Universal Links, Android App Links).
 *
 * Each entry is a path prefix followed by a slug. apps/web lists these paths
 * in /.well-known/apple-app-site-association, and each app has a screen for
 * them:
 *
 * - apps/mobile at the same path (src/app/<prefix>[slug].tsx), so Expo Router
 *   resolves an incoming https URL without any mapping. app.config.ts
 *   registers them as Android intent filters.
 * - apps/mobile-nitro through src/lib/routes.ts. The Android intent filters
 *   are in its checked-in AndroidManifest.xml (native-config.test.ts compares
 *   them with this list).
 *
 * This file has no imports so app.config.ts can load it directly.
 */
export const APP_LINK_PATH_PREFIXES = ["/posts/", "/pages/", "/category/", "/tag/"] as const;
