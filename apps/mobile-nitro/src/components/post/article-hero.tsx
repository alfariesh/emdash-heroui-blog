import type { ApiImage } from "@blog/shared";
import { View, type ViewRef } from "nitro-ui-renderer";
import { useRef } from "react";
import { FILL } from "@/components/ui/layout";
import { RemoteImage } from "@/components/ui/remote-image";
import { useSignalEffect, type Signal } from "@/lib/signal";
import { withAlpha } from "@/theme/palette";
import { usePalette } from "@/theme/use-theme";

interface ArticleHeroProps {
	image: ApiImage;
	height: number;
	/** Height of the veil under the status bar and the buttons. */
	veilHeight: number;
	offset: Signal<number>;
}

/** The featured image, edge to edge. It drifts at half the scroll speed and stretches when pulled down. */
export function ArticleHero({ image, height, veilHeight, offset }: ArticleHeroProps) {
	const palette = usePalette();
	const view = useRef<ViewRef | null>(null);
	useSignalEffect(offset, (y) => {
		if (!view.current) return;
		const scale = Math.min(2, 1 + Math.max(0, -y) / height);
		view.current.setTranslation(0, y / 2, 0);
		view.current.setScale(scale, scale, 1);
	});

	return (
		<View ref={view} layout={{ height }} style={{ background: palette.surfaceSecondary }}>
			<RemoteImage url={image.url} alt={image.alt} layout={FILL} />
			{/*
			 * Keeps the clock and battery legible on any photo. NitroUI cannot change the status bar's icon colour,
			 * which follows the theme, so the veil does too: light under dark icons, dark under light ones.
			 */}
			<View
				layout={{ position: "absolute", top: 0, left: 0, right: 0, height: veilHeight }}
				style={{
					background: {
						type: "linear-gradient",
						colors: [withAlpha(palette.background, 0.6), withAlpha(palette.background, 0)],
					},
				}}
				isUserInteractionEnabled={false}
			/>
		</View>
	);
}
