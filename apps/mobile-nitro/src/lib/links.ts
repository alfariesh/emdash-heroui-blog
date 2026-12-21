/**
 * Links from content (menu items, Portable Text, site URLs) open in the app when they point at a screen the
 * app has, and in the in-app browser otherwise. Every URL from the API is absolute (see ApiSite).
 */
import { Device } from "app-device";
import { Linking } from "nitro-links";
import { router } from "@/navigation/router";
import { API_URL } from "./config";
import { routeForUrl } from "./routes";

/** Public web URL of a post, for sharing. */
export function postWebUrl(slug: string): string {
	return `${API_URL ?? ""}/posts/${encodeURIComponent(slug)}`;
}

/** Public web URL of a static page. */
export function pageWebUrl(slug: string): string {
	return `${API_URL ?? ""}/pages/${encodeURIComponent(slug)}`;
}

/** Opens a non-app URL: http(s) in the in-app browser, mailto: and tel: in the system handler. */
export async function openExternal(url: string): Promise<void> {
	if (/^https?:\/\//i.test(url)) {
		Device.openBrowser(url);
		return;
	}
	if (await Linking.canOpenURL(url)) await Linking.openURL(url);
}

/** Opens a content link: the app's screen when there is one, the browser otherwise. */
export function openLink(href: string): void {
	if (!href || href.startsWith("#")) return;
	const route = routeForUrl(href, API_URL);
	if (route) router.open(route);
	else void openExternal(href);
}
