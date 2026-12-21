import { ScrollView, ScrollViewContent } from "nitro-ui-renderer";
import type { ReactNode } from "react";
import { type Layout, NATURAL_WIDTH } from "./layout";

interface RailProps {
	children: ReactNode;
	/** The viewport height; a scroll view does not size itself to its content. */
	height: number;
	gap: number;
	/** Space before the first and after the last item, inside the scrolling content. */
	inset?: number;
	layout?: Layout;
}

/** A row that scrolls sideways. */
export function Rail({ children, height, gap, inset = 0, layout }: RailProps) {
	return (
		<ScrollView
			layout={{ flex: 0, flexDirection: "row", height, ...layout }}
			contentInsetAdjustmentBehavior="never"
			showsHorizontalScrollIndicator={false}
		>
			<ScrollViewContent
				layout={{ ...NATURAL_WIDTH, flexDirection: "row", alignItems: "center", gap, paddingHorizontal: inset }}
			>
				{children}
			</ScrollViewContent>
		</ScrollView>
	);
}
