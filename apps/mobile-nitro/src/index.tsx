// First: it installs fetch, URL, timers and the other globals the rest of the app uses.
import "nitro-ui-runtime";
import { Application, processColor, renderRoot, ViewController, Window } from "nitro-ui-renderer";
import { applyStoredTheme, initialPalette } from "@/theme/use-theme";
import { App } from "./app";

applyStoredTheme();

// `registerApp` with one difference: the window starts in the theme's background instead of white.
Application.registerRoot((scene) => {
	const controller = new ViewController();
	controller.view.setBackgroundColor(processColor(initialPalette().background));
	const unmount = renderRoot(<App />, controller, scene);
	const window = new Window(scene, controller);
	window.addOnClosedListener(unmount);
	return window;
});
