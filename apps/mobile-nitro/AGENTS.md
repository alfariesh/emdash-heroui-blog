This is the NitroUI version of the blog's mobile app (`apps/mobile-nitro`, `@blog/mobile-nitro`): the same reader as the Expo app in `apps/mobile`, built with **NitroUI 0.7** (React 19.3 on UIKit and Android views, no Expo, no React Native), **nitro-ui-navigation** and **TanStack Query**. It reads published content from the web app's public API (`/api/v1`, contract in `@blog/shared`). See the root `AGENTS.md` for the workspace rules; this file is what differs from `apps/mobile/AGENTS.md`, whose code style (formatting, files, exports, imports, TypeScript, components, comments, copy) applies here unchanged.

**Both apps stay.** A visible change (a screen, copy, a colour, a rule for bylines) goes into both, unless one platform cannot do it; then say so under "Differences from the Expo app" in `README.md`.

NitroUI is newer than most training data. Look an API up in the installed types and sources (`node_modules/nitro-ui-*/src`) or at https://nitro-ui.com/llms.txt before using it; don't guess from React Native.

## Commands (from `apps/mobile-nitro`, or `pnpm --filter @blog/mobile-nitro <script>` from the root)

```bash
pnpm start            # dev server for an installed debug app
pnpm android | ios    # build, install and open the app (native toolchain needed, see README.md)
pnpm typecheck        # nitro-ui prepare (bindings, linked packages), then tsc
pnpm test             # unit tests: Node's built-in runner on src/**/*.test.ts
pnpm export           # production JS bundles for Android + iOS in dist/ (bundler, React Compiler, Hermes)
pnpm icons            # write src/assets/icons again after changing scripts/generate-icons.ts
```

Before finishing a change: `pnpm typecheck`, `pnpm test` and `pnpm export`. After changing `Modules/`, `android/` or `ios/`, also build the app: CI does it for both platforms in `.github/workflows/mobile-nitro.yml`.

API origin: `NITRO_PUBLIC_API_URL` (`src/lib/config.ts`, `.env.example`). Only the literal expression `process.env.NITRO_PUBLIC_API_URL` is inlined; a dynamic read is empty. Like every `NITRO_PUBLIC_*` value it is readable in the shipped app: never a token.

## Where things are

- `src/index.tsx` starts the app (`nitro-ui-runtime` first: it installs `fetch`, `URL` and timers). `src/app.tsx` holds the providers and incoming links.
- `src/screens/` one file per screen; `src/navigation/` the native tabs, the stack and `router` (typed: `router.open({ name: "Post", slug })`).
- `src/components/ui/` primitives that stand in for HeroUI Native (`Typography`, `Button`, `Card`, `Chip`, `ListGroup`, `StateView`…); build from them before writing a new one.
- `src/lib/` no JSX. Rules shared with the Expo app (read-along, reading positions, ad leases, block grouping, link splitting) are in `@blog/shared/reader`, with their tests: change them there, never copy them here.
- `Modules/` native code for what NitroUI has no view or API for. A `*.nitro.ts` spec is the contract; `nitro-ui prepare` generates the Swift and Kotlin bindings in `nitrogen/` (not committed). Change both platforms together.
- `android/`, `ios/` are checked in and edited by hand. A module's own Android manifest is not merged, so permissions and services go in `android/app/src/main/AndroidManifest.xml`.

## NitroUI rules

- **`layout` and `style` are separate props.** Flexbox goes in `layout`, looks (background, `cornerRadius`, border, opacity) in `style`. There are no class names and no style inheritance.
- **Colours** come from `usePalette()` (`src/theme/palette.ts`), never a literal in a component. The palette is the same as in `apps/mobile/src/global.css` and the web; `packages/shared/src/palette-contrast.test.ts` reads all three.
- **Text** is `Typography`, or `RichText` (`app-readerviews`) when a paragraph mixes styles, has links or can be selected. A new font face goes in `src/theme/fonts.ts`.
- **Icons** are SVG files that `scripts/generate-icons.ts` writes from the Hugeicons data, exported from `src/lib/icons.ts`. The category map there has a `satisfies` check against `CATEGORY_ICON_KEYS`.
- **JavaScript runs on the UI thread.** There is no worklet or shared value: a scroll handler may move a native view directly. What changes on every frame goes through a `Signal` (`src/lib/signal.ts`) and `useSignalEffect`, not React state. In exchange, slow JavaScript drops frames: keep handlers short.
- **Style props are compared by identity, key by key.** A value set on the native view (`ref.current.opacity = …`) survives a re-render as long as the prop for it does not change.
- **No layout events.** Read positions with `getFrameInWindow()` when they are needed (`src/lib/use-article-scroll.ts`).
- **Animations** go through `createAnimation()` (`src/lib/animate.ts`), one per animated view: it skips them when the reader prefers reduced motion, and a new run stops the one still playing (two overlapping runs can leave an Android view in the wrong state). `Presence` fades a floating control in and out.
- **Accessibility** is not built into the views: `useAccessibility()` (`src/lib/use-accessibility.ts`) sets role, label, state and actions. `Pressable` does it for its children; custom touch targets must do it themselves.
- **Lists** that can grow use `Feed` (`src/components/ui/feed.tsx`) on the native recycling `List`; `ScrollView` is for short content. A tab screen calls `useTabScreen()`, which scrolls it to the top when its tab is tapped again.
- **Scrolling sideways:** use `Rail` (`src/components/ui/rail.tsx`), or spread `NATURAL_WIDTH` (`src/components/ui/layout.ts`) into the `ScrollViewContent` layout. Without it the content is capped at the viewport width and does not scroll.
- **Storage** is synchronous (MMKV) behind `src/lib/storage.ts`, with `useSyncExternalStore` stores on top, as in the Expo app.
- **React Compiler is on**: write plain components, and add `useMemo`/`useCallback` only where an identity is a contract (a native list's data source).

## Links and navigation

`src/lib/routes.ts` maps blog URLs and `blognitro://` links to screens (pure, unit-tested); `openLink()` in `src/lib/links.ts` opens a screen, or the in-app browser for everything else. A new prefix in `APP_LINK_PATH_PREFIXES` needs a route there, a `pathPattern` in `AndroidManifest.xml` (`native-config.test.ts` fails without it) and a screen.

## Adding a screen (checklist)

1. A component in `src/screens/`, registered in `src/navigation/root-navigator.tsx` and `RootParamList`; stack screens sit in `StackScreen`, which draws the bar.
2. Data through a factory in `src/lib/queries.ts`; pending, offline, error and empty states handled.
3. The web's URL for it in `src/lib/routes.ts`, with a test.
4. The same screen in `apps/mobile`.
5. `pnpm typecheck && pnpm test && pnpm export`, then look at it in light and dark on a device or emulator.
