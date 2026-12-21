import { useRootContext } from "nitro-ui-renderer";
import { useMemo, useSyncExternalStore } from "react";

/** Size of the screen's content area in points, updated on rotation and in split view. */
export function useScreenSize(): { width: number; height: number } {
	const controller = useRootContext();
	const store = useMemo(() => {
		const measure = () => {
			const { width, height } = controller.view.getFrame();
			return { width, height };
		};
		let snapshot = measure();
		return {
			getSnapshot: () => {
				const next = measure();
				if (next.width !== snapshot.width || next.height !== snapshot.height) snapshot = next;
				return snapshot;
			},
			subscribe: (onChange: () => void) => {
				const subscription = controller.addOnSizeChangedListener(onChange);
				return () => subscription.remove();
			},
		};
	}, [controller]);
	return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
