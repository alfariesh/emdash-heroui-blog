import { View } from "nitro-ui-renderer";
import type { ReactNode } from "react";
import { usePalette } from "@/theme/use-theme";
import { RADIUS, type Layout } from "./layout";

interface CardProps {
	children: ReactNode;
	layout?: Layout;
}

/** HeroUI card: the surface colour with 24-point corners and no shadow. */
export function Card({ children, layout }: CardProps) {
	const palette = usePalette();
	return (
		<View layout={layout} style={{ background: palette.surface, cornerRadius: RADIUS["3xl"] }}>
			{children}
		</View>
	);
}
