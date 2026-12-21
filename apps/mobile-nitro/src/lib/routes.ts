/**
 * Which screen a URL opens. Free of native imports, so it is unit-tested on Node (routes.test.ts).
 *
 * The slug routes match APP_LINK_PATH_PREFIXES (@blog/shared), the paths that open the app from outside, and
 * the pages of apps/web/src/pages. Keep the three in step.
 */

/** A screen of the app and what it shows. */
export type AppRoute =
	| { name: "Home" }
	| { name: "Search" }
	| { name: "Settings" }
	| { name: "Post"; slug: string; comments?: boolean }
	| { name: "Page"; slug: string }
	| { name: "Category"; slug: string }
	| { name: "Tag"; slug: string };

const SLUG_ROUTES = [
	[/^\/posts\/([^/]+)\/?$/, "Post"],
	[/^\/pages\/([^/]+)\/?$/, "Page"],
	[/^\/category\/([^/]+)\/?$/, "Category"],
	[/^\/tag\/([^/]+)\/?$/, "Tag"],
] as const satisfies ReadonlyArray<readonly [RegExp, AppRoute["name"]]>;

/** The screen for a path such as "/posts/hello", or null when the app has none. */
export function routeForPath(path: string, hash = ""): AppRoute | null {
	if (path === "" || path === "/" || path === "/posts" || path === "/posts/") return { name: "Home" };
	if (path === "/search" || path === "/search/") return { name: "Search" };
	if (path === "/settings" || path === "/settings/") return { name: "Settings" };
	for (const [pattern, name] of SLUG_ROUTES) {
		const match = pattern.exec(path)?.[1];
		if (!match) continue;
		let slug: string;
		try {
			slug = decodeURIComponent(match);
		} catch {
			return null; // a malformed escape such as %E0%A4%A
		}
		if (name === "Post" && hash === "#comments") return { name, slug, comments: true };
		return { name, slug };
	}
	return null;
}

/** The screen for a blog URL, relative or absolute, or null for other sites and unknown paths. */
export function routeForUrl(rawUrl: string, origin: string | null): AppRoute | null {
	if (!origin) return null;
	try {
		const url = new URL(rawUrl, origin);
		if (url.origin !== new URL(origin).origin) return null;
		return routeForPath(url.pathname, url.hash);
	} catch {
		return null;
	}
}

/**
 * The screen for a URL the system opened the app with: a verified web link, or the app's own scheme
 * (`blognitro://posts/hello`), where the first path segment sits in the host's place.
 */
export function routeForIncomingUrl(rawUrl: string, origin: string | null, scheme: string): AppRoute | null {
	const prefix = `${scheme}:`;
	if (!rawUrl.toLowerCase().startsWith(prefix)) return routeForUrl(rawUrl, origin);
	const [beforeHash = "", hash = ""] = rawUrl.slice(prefix.length).split("#", 2);
	const path = beforeHash.split("?", 1)[0] ?? "";
	return routeForPath(`/${path.replace(/^\/+/, "")}`, hash && `#${hash}`);
}
