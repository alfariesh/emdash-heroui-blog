import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { NavigationContainer } from "nitro-ui-navigation";
import { useWindowScene, View } from "nitro-ui-renderer";
import { useEffect, useState } from "react";
import { ToastHost } from "@/components/ui/toast-host";
import { API_URL, URL_SCHEME } from "@/lib/config";
import { persistOptions, queryClient } from "@/lib/query-client";
import { routeForIncomingUrl } from "@/lib/routes";
import { RootNavigator } from "@/navigation/root-navigator";
import { initialStateFor, navigationRef, router } from "@/navigation/router";
import { MissingConfigScreen } from "@/screens/missing-config-screen";
import { usePalette } from "@/theme/use-theme";

/** The app: providers, navigation and what floats above it. */
export function App() {
	const palette = usePalette();
	return (
		<PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
			<View layout={{ flex: 1 }} style={{ background: palette.background }}>
				{API_URL ? <Navigation /> : <MissingConfigScreen />}
				<ToastHost />
			</View>
		</PersistQueryClientProvider>
	);
}

/** Opens the screen of the link that started the app, and of every link that arrives while it runs. */
function Navigation() {
	const scene = useWindowScene();
	const [initialState] = useState(() => {
		const url = scene.initialURLs.at(-1);
		return url === undefined ? undefined : initialStateFor(routeForIncomingUrl(url, API_URL, URL_SCHEME));
	});

	useEffect(() => {
		const subscription = scene.addOnOpenURLListener((url) => {
			router.open(routeForIncomingUrl(url, API_URL, URL_SCHEME));
		});
		return () => subscription.remove();
	}, [scene]);

	return (
		<NavigationContainer ref={navigationRef} initialState={initialState}>
			<RootNavigator />
		</NavigationContainer>
	);
}
