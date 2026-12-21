/// <reference types="node" />
/** The native projects are checked in, so nothing generates them from the shared values: compare them here. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { APP_LINK_PATH_PREFIXES } from "../../../../packages/shared/src/app-links.ts";

const APP = fileURLToPath(new URL("../../", import.meta.url));
const read = (file: string) => readFile(`${APP}${file}`, "utf8");

test("AndroidManifest.xml registers every verified app link path", async () => {
	const manifest = await read("android/app/src/main/AndroidManifest.xml");
	const paths = [...manifest.matchAll(/android:pathPattern="([^"]+)"/g)].map((match) => match[1]);
	assert.deepEqual(
		paths.toSorted(),
		APP_LINK_PATH_PREFIXES.map((prefix) => `${prefix}..*`).toSorted(),
	);
});

test("the link scheme is the same in app.json, the Android manifest and the code", async () => {
	const { scheme } = JSON.parse(await read("app.json")) as { scheme: string };
	const manifest = await read("android/app/src/main/AndroidManifest.xml");
	const config = await read("src/lib/config.ts");
	const schemes = [...manifest.matchAll(/android:scheme="([^"]+)"/g)].map((match) => match[1]);
	assert.ok(schemes.includes(scheme), `AndroidManifest.xml has no ${scheme} scheme`);
	assert.equal(/URL_SCHEME = "([^"]+)"/.exec(config)?.[1], scheme);
});
