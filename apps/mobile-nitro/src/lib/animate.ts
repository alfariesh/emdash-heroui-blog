import { Device } from "app-device";
import { AnimationCurve, type Animator, type ViewSpec } from "nitro-ui-renderer";

type Animate = (view: ViewSpec, seconds: number, changes: () => void, curve?: AnimationCurve) => void;

/**
 * Creates the animation of one view: it animates property changes, or applies them at once when the system
 * asks for less motion. A new run takes over from the one still playing. Without that, a change made before the
 * first frame of the previous run is lost on Android, and the view stays in the state it was leaving.
 */
export function createAnimation(): Animate {
	let running: Animator | null = null;
	return (view, seconds, changes, curve = AnimationCurve.EaseOut) => {
		running?.stopAnimation(true);
		running = null;
		if (Device.prefersReducedMotion) {
			changes();
			return;
		}
		running = view.animate(seconds, curve, changes);
		running.startAnimation();
	};
}
