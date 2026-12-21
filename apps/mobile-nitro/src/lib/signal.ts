import { useEffectEvent, useLayoutEffect, useSyncExternalStore } from "react";

/**
 * A value that changes often (a scroll offset) and is read by a few views without rendering React. JavaScript
 * runs on the UI thread in NitroUI, so a subscriber can move a native view in the same frame.
 */
export interface Signal<T> {
	get(): T;
	set(value: T): void;
	/** Calls back on every change; returns a function that stops it. */
	subscribe(listener: (value: T) => void): () => void;
}

export function createSignal<T>(initial: T): Signal<T> {
	let current = initial;
	const listeners = new Set<(value: T) => void>();
	return {
		get: () => current,
		set: (value) => {
			if (Object.is(value, current)) return;
			current = value;
			for (const listener of listeners) listener(value);
		},
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
	};
}

/** Part of a signal as React state: the component renders only when the selected value changes. */
export function useSignal<T, Selected>(signal: Signal<T>, select: (value: T) => Selected): Selected {
	return useSyncExternalStore(signal.subscribe, () => select(signal.get()));
}

/** Applies a signal's value to native views: after every render, and on every change in between. */
export function useSignalEffect<T>(signal: Signal<T>, apply: (value: T) => void): void {
	const run = useEffectEvent(apply);
	useLayoutEffect(() => {
		run(signal.get());
	});
	useLayoutEffect(() => signal.subscribe((value) => run(value)), [signal]);
}

/** `value` mapped from [start, end] to 0–1 and clamped. */
export function progressBetween(value: number, start: number, end: number): number {
	if (end <= start) return value >= end ? 1 : 0;
	return Math.min(1, Math.max(0, (value - start) / (end - start)));
}
