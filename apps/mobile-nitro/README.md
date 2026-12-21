# @blog/mobile-nitro

The blog reader for iOS and Android, built with [NitroUI](https://nitro-ui.com) 0.7: React on real UIKit and Android views, without Expo or React Native. It shows the same screens as the Expo app in [`apps/mobile`](../mobile/README.md) and reads the same public API of `apps/web` (`/api/v1`), so it ships no token or secret.

The two apps are independent: each has its own app ID (`com.example.blog` and `com.example.blog.nitro`) and link scheme, so both can be installed on one phone.

## Features

| Screen | What it shows |
|---|---|
| Home | Site title and tagline, category chips, a featured post, and the latest list with infinite scroll and pull to refresh |
| Explore | Category cards (icon, post count) and a tag cloud |
| Search | Debounced search across posts and pages, highlighted matches, tag suggestions |
| Saved | Bookmarked posts, stored on the device (readable offline) |
| Post | Parallax hero image, a top bar that fades in, a back-to-top button with a reading-progress ring, native Portable Text, "Listen to this article" with read-along, tags, discussion, "Read next", save and share, and a "Continue reading" offer |
| Category / Tag / Page | An archive for one term, and static pages (for example About) |
| Settings | Theme (system/light/dark), pages from the site menu, open the website, clear the cache |

### Differences from the Expo app

NitroUI is young, and some things have no equivalent yet:

- **No push notifications.** The server sends them through Expo's push service, which needs a token that only an Expo app can get. Settings shows the row as not available.
- **Blur** is iOS 26's Liquid Glass where the system has it. Elsewhere the floating buttons and the article's top bar are solid.
- **The audio slider** is dragged; a tap on the track does not jump there.
- **The status bar's icons** follow the theme and do not change over a dark photo, so the hero has a light or dark veil behind them.
- **No browser preview** and no over-the-air updates service: NitroUI runs on iOS and Android only.

## Requirements

| | |
|---|---|
| Both | Node.js 24, pnpm (Bun, which runs NitroUI's CLI, is installed with the workspace) |
| Android | JDK 17, Android SDK 36, NDK 29.0.14206865, CMake 3.22.1; phones from Android 8 (API 26) |
| iOS | macOS with Xcode 27; iPhones from iOS 16 |

There is no app like Expo Go: the first run compiles the native app, C++ runtime included, which takes several minutes. Later runs are quick.

## Run

```bash
# from the repo root
pnpm --filter @blog/web dev --host             # API (and admin) on port 4321
pnpm --filter @blog/mobile-nitro android       # build, install and open the app, with live reload
pnpm --filter @blog/mobile-nitro ios
```

`pnpm dev:mobile-nitro` starts only the dev server, for an app that is already installed.

During development the app reads `http://10.0.2.2:4321` on the Android emulator and `http://localhost:4321` on the iOS simulator. A physical phone cannot reach those: copy `.env.example` to `.env` and set your computer's address on the network, or a deployed site:

```bash
NITRO_PUBLIC_API_URL=https://blog.example.com
```

The value is built into the app, so restart the dev server (or rebuild) after changing it.

## Commands

| Command | What it does |
|---|---|
| `pnpm start` | Dev server |
| `pnpm android` / `pnpm ios` | Build, install and open the app |
| `pnpm typecheck` | Generate the native bindings and config, then `tsc` |
| `pnpm test` | Unit tests (Node's built-in test runner) |
| `pnpm export` | Production Android + iOS JavaScript bundles in `dist/`, to confirm the bundler and Hermes succeed |
| `pnpm build:android` | Release APK (`android/app/build/outputs/apk/release/`) |
| `pnpm icons` | Write the icon SVGs again after changing the list in `scripts/generate-icons.ts` |

## Build and release

The `android/` and `ios/` projects are checked in and built with Gradle and Xcode; there is no prebuild step or build service.

1. Set `NITRO_PUBLIC_API_URL` in `.env` (required: a release build without it only shows a setup message).
2. Set the app's identity. Android reads `APP_NAME` and `APP_ID` from the environment or `.env`; iOS reads the same names from `ios/Local.xcconfig` (copy `ios/Local.xcconfig.example`), with your `DEVELOPMENT_TEAM`.
3. Android: `pnpm build:android` makes a release APK signed with the debug key, which is enough to test. For the Play Store, add your own [signing config](https://developer.android.com/studio/publish/app-signing) in `android/app/build.gradle.kts` and run `./gradlew :app:bundleRelease` in `android/`.
4. iOS: open `ios/NitroUI.xcodeproj` and use Product → Archive.

### App links (Universal Links / App Links)

Links to `/posts/…`, `/pages/…`, `/category/…` and `/tag/…` on the blog's domain can open this app too. The website side is the same as for the Expo app (see [its README](../mobile/README.md#app-links-universal-links--app-links)); add this app's IDs next to the Expo app's, separated by commas, in `vars` of `apps/web/wrangler.jsonc`:

- `APP_LINKS_ANDROID_PACKAGE` = this app's `APP_ID`, and its signing certificate in `APP_LINKS_ANDROID_SHA256`. The app registers the host of `NITRO_PUBLIC_API_URL` when it is https.
- `APP_LINKS_IOS_APP_IDS` = `<Team ID>.<APP_ID>`. In `ios/Local.xcconfig` also set `APP_LINK_DOMAIN` and `CODE_SIGN_ENTITLEMENTS`, as the example file shows.

With both apps installed, the phone decides which one opens a link, so publish one of them per domain. `blognitro://posts/<slug>` always opens this app.

## Layout

```
src/
├── screens/          One file per screen
├── navigation/       Native tabs and stack, the typed router
├── components/       UI: ui/ (primitives), post/, portable-text/, search/
├── lib/              Data and logic without JSX: API, queries, cache, links, icons, saved posts, audio
└── theme/            Palette, fonts, light/dark preference
Modules/              Native modules of this app, in Swift and Kotlin
├── AudioPlayer/      Narration in the background with lock-screen controls
├── Device/           Share sheet, in-app browser, haptics, online state, app version
└── ReaderViews/      Rich text with links and selection, progress ring, accessibility, scrolling
android/, ios/        The native projects
```

The code-style guide for AI agents and contributors is in `AGENTS.md`.
