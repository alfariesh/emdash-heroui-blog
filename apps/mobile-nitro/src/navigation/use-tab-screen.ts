import { useNavigation, type StackNavigationProp, type TabNavigationProp } from "nitro-ui-navigation";
import { useEffect, useEffectEvent } from "react";
import type { RootParamList, TabParamList } from "./router";

/**
 * Platform habits of a tab screen: tapping the open tab again scrolls it to the top, and Android's Back goes
 * from any other tab to Home before it leaves the app.
 */
export function useTabScreen(scrollToTop?: () => void): void {
	const navigation = useNavigation<TabNavigationProp<TabParamList>>();
	const onReselect = useEffectEvent(() => scrollToTop?.());

	useEffect(() => {
		const stack = navigation.getParent<StackNavigationProp<RootParamList>>();
		const syncBack = () => {
			const { routes, index } = navigation.getState();
			const isHome = routes[index]?.name === "Home";
			stack?.setOptions({ onAndroidBackPress: isHome ? undefined : () => navigation.jumpTo("Home") });
		};
		const stopPress = navigation.addListener("tabPress", () => {
			if (navigation.isFocused()) onReselect();
		});
		const stopFocus = navigation.addListener("focus", syncBack);
		if (navigation.isFocused()) syncBack();
		return () => {
			stopPress();
			stopFocus();
		};
	}, [navigation]);
}
