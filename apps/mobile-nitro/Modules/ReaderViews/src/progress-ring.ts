import { processColor, registerView, viewPropsSetters, type ColorValue, type SharedViewProps } from "nitro-ui-renderer";
import { NativeProgressRing } from "./specs/NativeProgressRing.nitro";

/** Props for {@link ProgressRing}. */
export interface ProgressRingProps extends Omit<SharedViewProps, "children"> {
	/** 0–1. A ref can also set `progress` on the native view, without a render per frame. */
	progress?: number;
	lineWidth?: number;
	color?: ColorValue;
	trackColor?: ColorValue;
}

declare module "nitro-ui-renderer" {
	interface ViewDefinitionMap {
		ProgressRing: { view: NativeProgressRing; props: ProgressRingProps };
	}
}

/** A circular progress track, filled clockwise from the top. */
export const ProgressRing = registerView("ProgressRing", () => new NativeProgressRing(), {
	...viewPropsSetters,
	progress: (view, progress) => {
		view.progress = progress ?? 0;
	},
	lineWidth: (view, width) => {
		view.lineWidth = width ?? 2;
	},
	color: (view, color) => {
		view.color = color === undefined ? 0x000000ff : processColor(color);
	},
	trackColor: (view, color) => {
		view.trackColor = color === undefined ? 0 : processColor(color);
	},
});
