import { Android, iOS, type HybridObject } from "nitro-core";
import type { HapticStyle } from "./HapticStyle";
import type { ShareContent } from "./ShareContent";

export * from "#nitro/Device";

/** Small system services that NitroUI 0.7 does not wrap. */
@iOS({ language: "swift", implementation: { className: "HybridDevice" } })
@Android({ language: "kotlin", implementation: { className: "HybridDevice" } })
export declare class Device extends HybridObject {
	/** The app's version name, for example "1.0.0". */
	static readonly appVersion: string;

	/** Whether the system asks apps to avoid large motion. Read it when an animation starts. */
	static readonly prefersReducedMotion: boolean;

	/** Whether the device has a network with internet access right now. */
	static readonly isOnline: boolean;

	/** Reports every change of `isOnline`. Returns a function that stops it. */
	static addOnlineListener(listener: (online: boolean) => void): () => void;

	static haptic(style: HapticStyle): void;

	/** Opens the system share sheet. */
	static share(content: ShareContent): void;

	/** Opens an http(s) URL in a browser inside the app. */
	static openBrowser(url: string): void;
}
