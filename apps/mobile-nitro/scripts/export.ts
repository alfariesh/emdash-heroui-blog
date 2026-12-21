/**
 * Bundles the production JavaScript for Android and iOS into `dist/`, without a native toolchain.
 *
 * It is the check that runs NitroUI's bundler, the React Compiler and Hermes over the whole app, like
 * `expo export` in apps/mobile. The files are not used by a build: Gradle and Xcode bundle on their own.
 */
import { spawn } from "node:child_process";
import { mkdir, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP_DIR = fileURLToPath(new URL("..", import.meta.url));
const DIST_DIR = path.join(APP_DIR, "dist");

/** Where each platform's images go: Android resources, or an asset catalog on iOS. */
const PLATFORMS = {
	android: (dir: string) => ["--android-assets-dir", path.join(dir, "assets")],
	ios: (dir: string) => ["--asset-catalog", path.join(dir, "Assets.xcassets")],
} as const;

/** Runs `nitro-ui <args>` from the app's folder (`pnpm run` puts it, and Bun, on the PATH). */
function nitroUi(args: string[]): Promise<void> {
	return new Promise((resolve, reject) => {
		const child = spawn("nitro-ui", args, { cwd: APP_DIR, stdio: "inherit" });
		child.on("error", reject);
		child.on("exit", (code) => {
			if (code === 0) resolve();
			else reject(new Error(`nitro-ui ${args[0]} exited with code ${code}`));
		});
	});
}

await rm(DIST_DIR, { recursive: true, force: true });
await nitroUi(["prepare"]);
for (const platform of ["android", "ios"] as const) {
	const dir = path.join(DIST_DIR, platform);
	const output = path.join(dir, "main.jsbundle");
	await mkdir(dir, { recursive: true });
	await nitroUi(["bundle", "--release", "--platform", platform, "--output", output, ...PLATFORMS[platform](dir)]);
	const { size } = await stat(output);
	console.log(`${platform}: ${path.relative(APP_DIR, output)} (${Math.round(size / 1024)} KB)`);
}
