/** Run with `pnpm --filter @blog/mobile-nitro test` (Node's built-in runner strips the types). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { APP_LINK_PATH_PREFIXES } from "../../../../packages/shared/src/app-links.ts";
import { routeForIncomingUrl, routeForPath, routeForUrl } from "./routes.ts";

const ORIGIN = "https://blog.example.com";

test("every verified app link path opens a screen", () => {
	for (const prefix of APP_LINK_PATH_PREFIXES) {
		const route = routeForUrl(`${ORIGIN}${prefix}hello-world`, ORIGIN);
		assert.ok(route && "slug" in route, prefix);
		assert.equal(route.slug, "hello-world");
	}
});

test("blog URLs open their screen, with or without a trailing slash or a query", () => {
	assert.deepEqual(routeForUrl(`${ORIGIN}/posts/caf%C3%A9/?utm_source=x`, ORIGIN), { name: "Post", slug: "café" });
	assert.deepEqual(routeForUrl("/category/design", ORIGIN), { name: "Category", slug: "design" });
	assert.deepEqual(routeForUrl(ORIGIN, ORIGIN), { name: "Home" });
	assert.deepEqual(routeForUrl(`${ORIGIN}/search`, ORIGIN), { name: "Search" });
});

test("a comments link opens the post at its comments", () => {
	assert.deepEqual(routeForUrl(`${ORIGIN}/posts/hello#comments`, ORIGIN), {
		name: "Post",
		slug: "hello",
		comments: true,
	});
	assert.deepEqual(routeForUrl(`${ORIGIN}/posts/hello#intro`, ORIGIN), { name: "Post", slug: "hello" });
});

test("other sites, other schemes and unknown paths have no screen", () => {
	assert.equal(routeForUrl("https://example.org/posts/hello", ORIGIN), null);
	assert.equal(routeForUrl("mailto:hello@example.com", ORIGIN), null);
	assert.equal(routeForUrl(`${ORIGIN}/rss.xml`, ORIGIN), null);
	assert.equal(routeForUrl(`${ORIGIN}/posts/hello`, null), null);
	assert.equal(routeForPath("/posts/a/b"), null);
	assert.equal(routeForPath("/posts/%E0%A4%A"), null);
});

test("the app's own scheme maps the same paths", () => {
	assert.deepEqual(routeForIncomingUrl("blognitro://posts/hello", null, "blognitro"), { name: "Post", slug: "hello" });
	assert.deepEqual(routeForIncomingUrl("blognitro:///posts/hello?x=1#comments", ORIGIN, "blognitro"), {
		name: "Post",
		slug: "hello",
		comments: true,
	});
	assert.deepEqual(routeForIncomingUrl("blognitro://", ORIGIN, "blognitro"), { name: "Home" });
	assert.deepEqual(routeForIncomingUrl(`${ORIGIN}/tag/astro`, ORIGIN, "blognitro"), { name: "Tag", slug: "astro" });
	assert.equal(routeForIncomingUrl("blognitro://nowhere", ORIGIN, "blognitro"), null);
});
