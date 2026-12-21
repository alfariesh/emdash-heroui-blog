import { Android, iOS } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";

export * from "#nitro/NativeProgressRing";

/** A circular progress track, filled clockwise from the top. */
@iOS({ language: "swift", implementation: { className: "HybridNativeProgressRing" } })
@Android({ language: "kotlin", implementation: { className: "HybridNativeProgressRing" } })
export declare class NativeProgressRing extends View {
	public constructor();

	/** 0–1. */
	progress: number;
	/** Stroke width in points. */
	lineWidth: number;
	/** 0xRRGGBBAA. */
	color: number;
	/** 0xRRGGBBAA. */
	trackColor: number;
}
