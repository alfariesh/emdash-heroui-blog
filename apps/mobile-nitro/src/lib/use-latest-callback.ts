import { useLayoutEffect, useRef, useState } from "react";

/** A callback that never changes identity and always runs the function of the latest render. */
export function useLatestCallback(callback: () => void): () => void {
	const latest = useRef(callback);
	useLayoutEffect(() => {
		latest.current = callback;
	});
	const [stable] = useState(() => () => latest.current());
	return stable;
}
