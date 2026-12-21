import { Device } from "app-device";
import { AnimationCurve, type ViewSpec } from "nitro-ui-renderer";

/** Animates property changes on a native view, or applies them at once when the system asks for less motion. */
export function animate(
	view: ViewSpec,
	seconds: number,
	changes: () => void,
	curve: AnimationCurve = AnimationCurve.EaseOut,
): void {
	if (Device.prefersReducedMotion) {
		changes();
		return;
	}
	view.animate(seconds, curve, changes).startAnimation();
}
