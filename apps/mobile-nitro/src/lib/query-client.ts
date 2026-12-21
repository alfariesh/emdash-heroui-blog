/**
 * TanStack Query setup: the single QueryClient, its offline persistence, and the native wiring for focus
 * (application state) and connectivity (app-device).
 */
import { API_BASE_PATH } from "@blog/shared";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query";
import type { PersistQueryClientProviderProps } from "@tanstack/react-query-persist-client";
import { Device } from "app-device";
import { Application } from "nitro-ui-core";
import { isRetryable } from "./errors";
import { storage } from "./storage";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			// The API sends `max-age=60`; refetching sooner only re-reads the edge cache.
			staleTime: MINUTE,
			// Kept for a day so the persisted cache can serve offline reading.
			gcTime: DAY,
			retry: (failureCount, error) => failureCount < 2 && isRetryable(error),
		},
	},
});

/**
 * Persist successful queries so the last-read feed and posts open instantly on the next launch and work
 * offline. Search, short-lived ads and narration timings (large, and useless without the network audio
 * file) are excluded. Bumping the app version or the API prefix drops the old cache.
 */
export const persistOptions: PersistQueryClientProviderProps["persistOptions"] = {
	persister: createSyncStoragePersister({
		storage,
		key: "query-cache",
		// JavaScript runs on the UI thread here, so the cache is written rarely.
		throttleTime: 5000,
	}),
	maxAge: DAY,
	buster: `${API_BASE_PATH}@${Device.appVersion}`,
	dehydrateOptions: {
		shouldDehydrateQuery: (query) =>
			query.state.status === "success" &&
			query.queryKey[0] !== "search" &&
			query.queryKey[0] !== "ads" &&
			query.queryKey[1] !== "audio",
	},
};

// Refetch stale data when the app returns to the foreground.
focusManager.setEventListener((setFocused) => {
	const subscription = Application.addOnStateChangedListener((state) => setFocused(state === "active"));
	return () => subscription.remove();
});

// Pause queries while offline and resume them when the connection returns.
onlineManager.setOnline(Device.isOnline);
onlineManager.setEventListener((setOnline) => Device.addOnlineListener(setOnline));
