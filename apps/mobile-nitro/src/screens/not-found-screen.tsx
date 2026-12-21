import { View } from "nitro-ui-renderer";
import { Button } from "@/components/ui/button";
import { StackScreen } from "@/components/ui/stack-screen";
import { StateView } from "@/components/ui/state-view";
import { FileNotFoundIcon } from "@/lib/icons";
import { router } from "@/navigation/router";

/** A link into the app that matches no screen. */
export function NotFoundScreen() {
	return (
		<StackScreen title="">
			<View layout={{ flex: 1, justifyContent: "center" }}>
				<StateView
					icon={FileNotFoundIcon}
					title="Page not found"
					description="This link does not open any page in the app."
					action={<Button onPress={() => router.openTab("Home")}>Back to home</Button>}
				/>
			</View>
		</StackScreen>
	);
}
