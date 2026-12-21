import type { ApiAdPlacement } from "@blog/shared";
import { View } from "nitro-ui-renderer";
import { useState } from "react";
import { FILL, RADIUS, type Layout } from "@/components/ui/layout";
import { Pressable } from "@/components/ui/pressable";
import { RemoteImage } from "@/components/ui/remote-image";
import { Typography } from "@/components/ui/typography";
import { openLink } from "@/lib/links";
import { useAd } from "@/lib/use-ad";
import { usePalette } from "@/theme/use-theme";

interface AdSlotProps {
	placement: ApiAdPlacement;
	layout?: Layout;
}

/** A compact 3:1 banner; unavailable campaigns and failed images leave no empty slot. */
export function AdSlot({ placement, layout }: AdSlotProps) {
	const palette = usePalette();
	const snapshot = useAd(placement);
	const [failedImage, setFailedImage] = useState<{ url: string; expiresAt: number } | null>(null);
	if (!snapshot?.ad) return null;
	const { ad, expiresAt } = snapshot;
	// Retry a transient image failure with the next selection, without remounting healthy images.
	if (failedImage?.url === ad.image.url && failedImage.expiresAt === expiresAt) return null;

	return (
		<Pressable
			label={`Advertisement: ${ad.image.alt.trim() || ad.title}`}
			hint="Open the ad link"
			role="link"
			feedback="scale"
			onPress={() => openLink(ad.targetUrl)}
			layout={{ gap: 8, padding: 8, ...layout }}
			style={{ background: palette.surface, cornerRadius: RADIUS["3xl"] }}
		>
			<Typography type="body-xs" tone="muted" lines={1} layout={{ paddingHorizontal: 12, paddingTop: 4 }}>
				Ad
			</Typography>
			<View
				layout={{ width: "100%", aspectRatio: 3, overflow: "hidden" }}
				style={{ background: palette.surfaceSecondary, cornerRadius: RADIUS["2xl"] }}
			>
				<RemoteImage
					url={ad.image.url}
					resizeMode="contain"
					layout={FILL}
					onError={() => setFailedImage({ url: ad.image.url, expiresAt })}
				/>
			</View>
		</Pressable>
	);
}
