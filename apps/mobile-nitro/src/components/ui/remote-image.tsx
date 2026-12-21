import { Image, type ViewSpec } from "nitro-ui-renderer";
import { useEffect, useEffectEvent, useMemo, useRef } from "react";
import { createAnimation } from "@/lib/animate";
import { remoteImage } from "@/lib/image-loader";
import { useAccessibility } from "@/lib/use-accessibility";
import type { Layout } from "./layout";

interface RemoteImageProps {
	url: string;
	/** Announced as an image. Leave out for decoration. */
	alt?: string;
	resizeMode?: "cover" | "contain";
	cornerRadius?: number;
	layout?: Layout;
	/** Runs once the download has failed. */
	onError?: () => void;
}

/** An image from the API: cached, faded in on the first load, and safe in recycled list cells. */
export function RemoteImage({ url, alt, resizeMode = "cover", cornerRadius, layout, onError }: RemoteImageProps) {
	const image = useMemo(() => remoteImage(url), [url]);
	const view = useRef<ViewSpec | null>(null);
	const describe = useAccessibility(alt?.trim() ? { label: alt.trim(), role: "image" } : {});
	const reportError = useEffectEvent(() => onError?.());

	useEffect(() => {
		if (image.status !== "loading") return;
		if (view.current) view.current.opacity = 0;
		return image.subscribe(() => {
			const target = view.current;
			if (image.status === "failed") reportError();
			else if (target) createAnimation()(target, 0.18, () => (target.opacity = 1));
		});
	}, [image]);

	return (
		<Image
			ref={(instance) => {
				view.current = instance;
				describe(instance);
			}}
			image={image.loader}
			recyclingKey={url}
			resizeMode={resizeMode}
			layout={layout}
			style={{ cornerRadius }}
		/>
	);
}
