import { formatDate } from "@blog/shared";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** "Wednesday, November 4, 2026" in the device's time zone. */
export function today(now = new Date()): string {
	return `${WEEKDAYS[now.getDay()]}, ${formatDate(now, "long")}`;
}
