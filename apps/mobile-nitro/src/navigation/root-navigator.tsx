import { createBottomTabNavigator, createStackNavigator } from "nitro-ui-navigation";
import { BookmarkIcon, CompassIcon, HomeIcon, SearchIcon } from "@/lib/icons";
import { CategoryScreen } from "@/screens/category-screen";
import { ExploreScreen } from "@/screens/explore-screen";
import { HomeScreen } from "@/screens/home-screen";
import { NotFoundScreen } from "@/screens/not-found-screen";
import { PageScreen } from "@/screens/page-screen";
import { PostScreen } from "@/screens/post-screen";
import { SavedScreen } from "@/screens/saved-screen";
import { SearchScreen } from "@/screens/search-screen";
import { SettingsScreen } from "@/screens/settings-screen";
import { TagScreen } from "@/screens/tag-screen";
import { usePalette } from "@/theme/use-theme";
import type { RootParamList, TabParamList } from "./router";

const Stack = createStackNavigator<RootParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function Tabs() {
	const palette = usePalette();
	return (
		<Tab.Navigator
			screenOptions={{
				tabBarActiveTintColor: palette.accent,
				tabBarInactiveTintColor: palette.muted,
				tabBarBackgroundColor: palette.surface,
				tabBarActiveIndicatorColor: palette.accentSoft,
			}}
		>
			<Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: HomeIcon }} />
			<Tab.Screen name="Explore" component={ExploreScreen} options={{ tabBarIcon: CompassIcon }} />
			<Tab.Screen name="Search" component={SearchScreen} options={{ tabBarIcon: SearchIcon }} />
			<Tab.Screen name="Saved" component={SavedScreen} options={{ tabBarIcon: BookmarkIcon }} />
		</Tab.Navigator>
	);
}

/** The four tabs, and every other screen on the native stack above them. */
export function RootNavigator() {
	return (
		// Screens draw their own bar in the blog's font and colours (see components/ui/stack-screen.tsx).
		<Stack.Navigator screenOptions={{ headerShown: false }}>
			<Stack.Screen name="Tabs" component={Tabs} />
			<Stack.Screen name="Post" component={PostScreen} />
			<Stack.Screen name="Category" component={CategoryScreen} />
			<Stack.Screen name="Tag" component={TagScreen} />
			<Stack.Screen name="Page" component={PageScreen} />
			<Stack.Screen name="Settings" component={SettingsScreen} />
			<Stack.Screen name="NotFound" component={NotFoundScreen} />
		</Stack.Navigator>
	);
}
