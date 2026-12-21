/** Short confirmations at the bottom of the screen, shown from anywhere and drawn once by `ToastHost`. */
import { ViewTools } from "app-readerviews";
import { useSyncExternalStore } from "react";

export interface Toast {
	/** Grows with every toast, so the same text twice in a row still counts as new. */
	id: number;
	label: string;
	/** Adds a check mark. */
	success: boolean;
}

const DURATION_MS = 4000;

let current: Toast | null = null;
let visible = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() {
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

/** Shows a message, replacing the one on screen, and reads it aloud when a screen reader is on. */
export function showToast(label: string, { success = false }: { success?: boolean } = {}): void {
	current = { id: (current?.id ?? 0) + 1, label, success };
	visible = true;
	clearTimeout(timer);
	timer = setTimeout(() => {
		visible = false;
		emit();
	}, DURATION_MS);
	ViewTools.announce(label);
	emit();
}

/** The latest toast; it stays available after it was hidden, for the exit animation. */
export function useToast(): { toast: Toast | null; visible: boolean } {
	const toast = useSyncExternalStore(subscribe, () => current);
	const isVisible = useSyncExternalStore(subscribe, () => visible);
	return { toast, visible: isVisible };
}
