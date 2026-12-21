import { isLiquidGlassSupported, LiquidGlassView } from "nitro-ui-glass";
import { View } from "nitro-ui-renderer";
import { usePalette } from "@/theme/use-theme";
import { FILL } from "./layout";

interface GlassProps {
	cornerRadius: number;
}

/**
 * Backdrop of controls that float over content: Liquid Glass on iOS 26, a solid surface with a hairline
 * elsewhere (NitroUI has no backdrop blur, and without it text shows through any transparency). Fills its
 * parent; put it before the content.
 */
export function Glass({ cornerRadius }: GlassProps) {
	const palette = usePalette();
	if (isLiquidGlassSupported) {
		return <LiquidGlassView layout={FILL} style={{ cornerRadius }} isUserInteractionEnabled={false} />;
	}
	return (
		<View
			layout={{ ...FILL, borderWidth: 1 }}
			style={{ background: palette.surface, borderColor: palette.border, cornerRadius }}
			isUserInteractionEnabled={false}
		/>
	);
}
