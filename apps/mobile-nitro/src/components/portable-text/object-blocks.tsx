/**
 * Renderers for Portable Text object blocks (everything that is not a text block). The API normalises images
 * to `{ url, alt, caption, width, height }`; other blocks keep EmDash's shapes (see emdash/src/components),
 * so their fields are read defensively.
 */
import type { ApiImage, ApiPortableTextBlock } from "@blog/shared";
import { RichText } from "app-readerviews";
import { ScrollView, ScrollViewContent, View } from "nitro-ui-renderer";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { FILL, NATURAL_WIDTH, RADIUS } from "@/components/ui/layout";
import { RemoteImage } from "@/components/ui/remote-image";
import { Typography } from "@/components/ui/typography";
import { ArrowUpRightIcon, LinkIcon, PlayIcon, type IconImage } from "@/lib/icons";
import { openExternal, openLink } from "@/lib/links";
import { useScreenSize } from "@/lib/use-screen-size";
import { FONTS } from "@/theme/fonts";
import { usePalette } from "@/theme/use-theme";

/** Side padding of the article column, which wide blocks bleed over. */
const COLUMN_PADDING = 20;

type CaptionedImage = ApiImage & { caption?: string };

const str = (value: unknown) => (typeof value === "string" && value.trim() ? value : undefined);
const num = (value: unknown) => (typeof value === "number" && value > 0 ? value : null);
const records = (value: unknown) => (Array.isArray(value) ? (value as Record<string, unknown>[]) : []);

function toImage(value: unknown): CaptionedImage | null {
	if (!value || typeof value !== "object") return null;
	const node = value as Record<string, unknown>;
	const url = str(node.url);
	if (!url) return null;
	return {
		url,
		alt: str(node.alt) ?? "",
		width: num(node.width),
		height: num(node.height),
		caption: str(node.caption),
	};
}

const WEB_ONLY_TITLES: Record<string, string> = {
	video: "Video",
	iframe: "Embedded content",
	htmlBlock: "Interactive content",
	table: "Table",
	cover: "Cover",
};

interface ObjectBlockProps {
	block: ApiPortableTextBlock;
	/** Web URL of the entry, for blocks only the website can show. */
	webUrl: string;
	/** Renders nested Portable Text (columns). */
	renderNested: (blocks: ApiPortableTextBlock[]) => ReactNode;
}

/** One object block, or nothing for plugin blocks the app does not know (the contract allows skipping them). */
export function ObjectBlock({ block, webUrl, renderNested }: ObjectBlockProps) {
	const node = block as Record<string, unknown>;

	switch (block._type) {
		case "image": {
			const image = toImage(node);
			return image ? <Figure image={image} /> : null;
		}
		case "gallery": {
			const images = records(node.images).map(toImage).filter((image) => image !== null);
			return images.length > 0 ? <Gallery images={images} /> : null;
		}
		case "code": {
			const code = str(node.code);
			return code ? <CodeBlock code={code} label={str(node.filename) ?? str(node.language)} /> : null;
		}
		case "break":
			return <Break variant={str(node.style)} />;
		case "pullquote": {
			const text = str(node.text);
			return text ? <Pullquote text={text} citation={str(node.citation)} /> : null;
		}
		case "button":
			return <LinkButton node={node} />;
		case "buttons":
			return (
				<View layout={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
					{records(node.buttons).map((button, index) => (
						<LinkButton key={str(button._key) ?? index} node={button} />
					))}
				</View>
			);
		case "columns":
			// Phone width: columns stack.
			return (
				<View layout={{ gap: 20 }}>
					{records(node.columns).map((column, index) => (
						<View key={str(column._key) ?? index}>
							{renderNested(Array.isArray(column.content) ? (column.content as ApiPortableTextBlock[]) : [])}
						</View>
					))}
				</View>
			);
		case "embed": {
			const url = str(node.url);
			return (
				<WebOnlyBlock
					icon={PlayIcon}
					title={str(node.provider) ?? "Embedded media"}
					description={str(node.caption) ?? url}
					href={url ?? webUrl}
				/>
			);
		}
		case "file": {
			const url = str(node.url);
			return url ? (
				<WebOnlyBlock
					icon={LinkIcon}
					title={str(node.filename) ?? url.split("/").pop() ?? "File"}
					description="Open or download the file"
					href={url}
				/>
			) : null;
		}
		default: {
			const title = WEB_ONLY_TITLES[block._type];
			return title ? (
				<WebOnlyBlock
					icon={block._type === "video" ? PlayIcon : LinkIcon}
					title={title}
					description="This part can only be shown on the web."
					href={webUrl}
				/>
			) : null;
		}
	}
}

function ratioOf(image: ApiImage | undefined, fallback: number): number {
	return image?.width && image.height ? image.width / image.height : fallback;
}

/** An image on a placeholder of its final size, so nothing moves when it arrives. */
function Picture({ image, ratio }: { image: ApiImage; ratio: number }) {
	const palette = usePalette();
	return (
		<View
			layout={{ width: "100%", aspectRatio: ratio, overflow: "hidden" }}
			style={{ background: palette.surfaceSecondary, cornerRadius: RADIUS["2xl"] }}
		>
			<RemoteImage url={image.url} alt={image.alt} layout={FILL} />
		</View>
	);
}

function Figure({ image }: { image: CaptionedImage }) {
	return (
		<View layout={{ gap: 10, paddingVertical: 4 }}>
			<Picture image={image} ratio={ratioOf(image, 16 / 10)} />
			{image.caption ? (
				<Typography type="body-sm" tone="muted" align="center" layout={{ paddingHorizontal: 16 }}>
					{image.caption}
				</Typography>
			) : null}
		</View>
	);
}

/** A strip that scrolls sideways; each image takes the first one's ratio so the row is even. */
function Gallery({ images }: { images: CaptionedImage[] }) {
	const { width } = useScreenSize();
	const ratio = ratioOf(images[0], 4 / 3);
	return (
		<ScrollView
			layout={{ flex: 0, flexDirection: "row", marginHorizontal: -COLUMN_PADDING }}
			contentInsetAdjustmentBehavior="never"
			showsHorizontalScrollIndicator={false}
		>
			<ScrollViewContent
				layout={{ ...NATURAL_WIDTH, flexDirection: "row", gap: 12, paddingHorizontal: COLUMN_PADDING }}
			>
				{images.map((image, index) => (
					<View key={`${image.url}-${index}`} layout={{ width: Math.round(width * 0.78), gap: 8 }}>
						<Picture image={image} ratio={ratio} />
						{image.caption ? (
							<Typography type="body-xs" tone="muted" lines={2}>
								{image.caption}
							</Typography>
						) : null}
					</View>
				))}
			</ScrollViewContent>
		</ScrollView>
	);
}

function CodeBlock({ code, label }: { code: string; label?: string }) {
	const palette = usePalette();
	return (
		<View
			layout={{ overflow: "hidden" }}
			style={{ background: palette.surfaceSecondary, cornerRadius: RADIUS["3xl"] }}
		>
			{label ? (
				<>
					<RichText
						spans={[{ text: label, monospace: true }]}
						color={palette.muted}
						fontSize={12}
						lineHeight={16}
						layout={{ marginHorizontal: 16, marginVertical: 8 }}
					/>
					<View layout={{ height: 1 }} style={{ background: palette.border }} />
				</>
			) : null}
			<ScrollView
				layout={{ flex: 0, flexDirection: "row" }}
				contentInsetAdjustmentBehavior="never"
				showsHorizontalScrollIndicator={false}
			>
				<ScrollViewContent layout={{ ...NATURAL_WIDTH, flexDirection: "row", padding: 16 }}>
					<RichText
						spans={[{ text: code.replace(/\n$/, ""), monospace: true }]}
						color={palette.foreground}
						fontSize={13}
						lineHeight={20}
						wraps={false}
						selectable
						layout={{ flexShrink: 0 }}
					/>
				</ScrollViewContent>
			</ScrollView>
		</View>
	);
}

function Break({ variant }: { variant?: string }) {
	const palette = usePalette();
	if (variant === "space") return <View layout={{ height: 16 }} />;
	if (variant === "dots") {
		return (
			<RichText
				spans={[{ text: "• • •" }]}
				color={palette.muted}
				fontSize={16}
				lineHeight={28}
				letterSpacing={8}
				textAlign="center"
			/>
		);
	}
	return <View layout={{ height: 1, marginVertical: 8 }} style={{ background: palette.separator }} />;
}

function Pullquote({ text, citation }: { text: string; citation?: string }) {
	const palette = usePalette();
	const rule = <View layout={{ height: 2 }} style={{ background: palette.accent }} />;
	return (
		<View layout={{ gap: 24 }}>
			{rule}
			<View layout={{ gap: 12 }}>
				<RichText
					spans={[{ text }]}
					color={palette.foreground}
					font={FONTS.italic}
					fontSize={21}
					lineHeight={32}
					textAlign="center"
					selectable
				/>
				{citation ? (
					<Typography type="body-sm" tone="muted" align="center">
						{`— ${citation}`}
					</Typography>
				) : null}
			</View>
			{rule}
		</View>
	);
}

/** A call-to-action from the content; without a URL it shows, but does nothing. */
function LinkButton({ node }: { node: Record<string, unknown> }) {
	const text = str(node.text);
	const url = str(node.url);
	if (!text) return null;
	return (
		<Button
			variant={node.style === "outline" ? "outline" : "primary"}
			role="link"
			disabled={!url}
			onPress={() => {
				if (url) openLink(url);
			}}
			layout={{ alignSelf: "flex-start" }}
		>
			{text}
		</Button>
	);
}

interface WebOnlyBlockProps {
	icon: IconImage;
	title: string;
	description?: string;
	href: string;
}

/** A block the app cannot draw natively: a card that opens it on the web. */
function WebOnlyBlock({ icon, title, description, href }: WebOnlyBlockProps) {
	const palette = usePalette();
	return (
		<View
			layout={{ flexDirection: "row", alignItems: "center", gap: 16, padding: 16 }}
			style={{ background: palette.surfaceSecondary, cornerRadius: RADIUS["3xl"] }}
		>
			<View
				layout={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
				style={{ background: palette.accentSoft, cornerRadius: RADIUS["2xl"] }}
			>
				<Icon icon={icon} size={22} tone="accent" />
			</View>
			<View layout={{ flex: 1, minWidth: 0, gap: 2 }}>
				<Typography type="body-sm" weight="semibold" lines={1}>
					{title}
				</Typography>
				{description ? (
					<Typography type="body-xs" tone="muted" lines={2}>
						{description}
					</Typography>
				) : null}
			</View>
			<IconButton
				icon={ArrowUpRightIcon}
				label={`Open ${title}`}
				variant="filled"
				iconSize={18}
				// Always the browser: as an app link the entry's own URL would open this same screen again.
				onPress={() => void openExternal(href)}
			/>
		</View>
	);
}
