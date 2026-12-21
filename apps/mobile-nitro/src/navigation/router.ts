/** Typed navigation from anywhere, including code outside React such as a native callback. */
import type { NavigationContainer } from "nitro-ui-navigation";
import { createRef, type ComponentProps, type ComponentRef } from "react";
import type { AppRoute } from "@/lib/routes";

/** Tab screens, in tab bar order. */
export type TabParamList = {
	Home: undefined;
	Explore: undefined;
	Search: undefined;
	Saved: undefined;
};

/** Screens of the root stack. */
export type RootParamList = {
	Tabs: undefined;
	Post: { slug: string; comments?: boolean };
	Category: { slug: string };
	Tag: { slug: string };
	Page: { slug: string };
	Settings: undefined;
	NotFound: undefined;
};

/** Props a root stack screen receives. */
export interface ScreenProps<Name extends keyof RootParamList> {
	route: { key: string; name: Name; params: RootParamList[Name] };
}

type InitialState = ComponentProps<typeof NavigationContainer>["initialState"];

export const navigationRef = createRef<ComponentRef<typeof NavigationContainer>>();

/** The stack entry for a route; tabs have none, they are shown by switching to them. */
function stackEntry(route: AppRoute | null): { name: keyof RootParamList; params?: object } | null {
	if (!route) return { name: "NotFound" };
	if (route.name === "Home" || route.name === "Search") return null;
	const { name, ...params } = route;
	return { name, params };
}

/** Navigation state for a cold start from a link: the tabs stay underneath for "back". */
export function initialStateFor(route: AppRoute | null): InitialState {
	const entry = stackEntry(route);
	if (entry) return { index: 1, routes: [{ name: "Tabs" }, entry] };
	return { routes: [{ name: "Tabs", state: { routes: [{ name: route?.name ?? "Home" }] } }] };
}

export const router = {
	/** Opens a screen on top, or switches to a tab. `null` shows "Page not found". */
	open(route: AppRoute | null): void {
		const entry = stackEntry(route);
		if (entry) navigationRef.current?.dispatch({ type: "PUSH", payload: entry });
		else if (route) router.openTab(route.name as keyof TabParamList);
	},

	/** Closes everything above the tabs and shows one of them. */
	openTab(screen: keyof TabParamList): void {
		navigationRef.current?.dispatch({ type: "POP_TO", payload: { name: "Tabs", params: { screen } } });
	},

	/** Closes the current screen, or shows Home when nothing is underneath. */
	back(): void {
		const navigation = navigationRef.current;
		if (navigation?.canGoBack()) navigation.goBack();
		else router.openTab("Home");
	},
};
