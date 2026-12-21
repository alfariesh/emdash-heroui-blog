import type { ApiPortableTextBlock } from "@blog/shared";
import { groupBlocks, type ListNode } from "@blog/shared/reader";
import { View } from "nitro-ui-renderer";
import { Typography } from "@/components/ui/typography";
import { openLink } from "@/lib/links";
import { useAccessibility } from "@/lib/use-accessibility";
import { ObjectBlock } from "./object-blocks";
import { TextBlock, type ReadAlong } from "./text-block";

const BLOCK_GAP = 20;

interface PortableTextProps {
	value: readonly ApiPortableTextBlock[];
	/** Web URL of the entry: blocks the app cannot draw natively link there. */
	webUrl: string;
	/** Highlight the blocks the post's narration is reading. */
	readAlong?: ReadAlong;
}

/**
 * Native renderer for the API's Portable Text: no WebView, no HTML. Text blocks become selectable text with
 * marks; internal links open in the app (see lib/links.ts); object blocks render in object-blocks.tsx.
 */
export function PortableText({ value, webUrl, readAlong }: PortableTextProps) {
	const render = (blocks: readonly ApiPortableTextBlock[]) =>
		groupBlocks(blocks).map((node) => {
			switch (node.kind) {
				case "text":
					return <TextBlock key={node.key} block={node.block} onLink={openLink} readAlong={readAlong} />;
				case "list":
					return <List key={node.key} list={node} depth={0} readAlong={readAlong} />;
				case "object":
					return (
						<ObjectBlock
							key={node.key}
							block={node.block}
							webUrl={webUrl}
							renderNested={(nested) => <View layout={{ gap: BLOCK_GAP }}>{render(nested)}</View>}
						/>
					);
			}
		});

	return <View layout={{ gap: BLOCK_GAP }}>{render(value)}</View>;
}

const BULLETS = ["•", "◦", "▪"];

interface ListProps {
	list: ListNode;
	depth: number;
	readAlong?: ReadAlong;
}

function List({ list, depth, readAlong }: ListProps) {
	return (
		<View layout={{ gap: 8 }}>
			{list.items.map((item, index) => (
				<View key={item.block?._key ?? `${list.key}-${index}`} layout={{ flexDirection: "row", gap: 8 }}>
					<Marker
						text={item.block ? (list.type === "number" ? `${index + 1}.` : (BULLETS[depth % BULLETS.length] ?? "")) : ""}
					/>
					<View layout={{ flex: 1, minWidth: 0, gap: 8 }}>
						{item.block ? <TextBlock block={item.block} onLink={openLink} readAlong={readAlong} /> : null}
						{item.children.map((child) => (
							<List key={child.key} list={child} depth={depth + 1} readAlong={readAlong} />
						))}
					</View>
				</View>
			))}
		</View>
	);
}

/** Bullet or number, hidden from screen readers: they would stop on every one. */
function Marker({ text }: { text: string }) {
	const decorative = useAccessibility({ hidden: true });
	return (
		<View ref={decorative} layout={{ width: 24, alignItems: "flex-end" }}>
			<Typography tone="muted" fontSize={17} lineHeight={30}>
				{text}
			</Typography>
		</View>
	);
}
