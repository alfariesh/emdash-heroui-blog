/**
 * Small synchronous key-value store on MMKV. Reads are fast enough for startup code (the theme) and the
 * shape is the web `Storage` subset the TanStack Query persister expects.
 */
import { MMKV } from "nitro-mmkv";

const store = new MMKV({ id: "blog" });

export const storage = {
	getItem: (key: string): string | null => store.getString(key) ?? null,
	setItem: (key: string, value: string): void => store.set(key, value),
	removeItem: (key: string): void => {
		store.remove(key);
	},
};
