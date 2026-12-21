import { formatCount, type ApiTerm } from "@blog/shared";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets, View, type ViewRef } from "nitro-ui-renderer";
import { useRef, type ReactNode } from "react";
import { Chip } from "@/components/ui/chip";
import { Feed, GAP, GUTTER, scrollToTop } from "@/components/ui/feed";
import { Icon } from "@/components/ui/icon";
import { RADIUS } from "@/components/ui/layout";
import { Pressable } from "@/components/ui/pressable";
import { ScreenHeader } from "@/components/ui/screen-header";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorView } from "@/components/ui/state-view";
import { Typography } from "@/components/ui/typography";
import { categoryIcon } from "@/lib/icons";
import { categoriesQuery, tagsQuery } from "@/lib/queries";
import { router } from "@/navigation/router";
import { useTabScreen } from "@/navigation/use-tab-screen";
import { usePalette } from "@/theme/use-theme";

/** Categories and tags with their post counts. */
export function ExploreScreen() {
	const palette = usePalette();
	const { top, bottom } = useSafeAreaInsets();
	const list = useRef<ViewRef | null>(null);
	useTabScreen(() => scrollToTop(list.current));

	const categories = useQuery(categoriesQuery());
	const tags = useQuery(tagsQuery());

	return (
		<View layout={{ flex: 1, paddingTop: top }} style={{ background: palette.background }}>
			{/* A Feed without items: only the native List has pull to refresh, a ScrollView does not. */}
			<Feed
				ref={list}
				items={[]}
				renderItem={() => null}
				header={<ScreenHeader title="Explore" description="Browse posts by category and tag." />}
				status={
					<>
						<Section title="Categories">
							{categories.isPending ? (
								<CategoryGridSkeleton />
							) : categories.isError ? (
								<ErrorView error={categories.error} onRetry={() => void categories.refetch()} />
							) : (
								<CategoryGrid categories={categories.data} />
							)}
						</Section>
						<Section title="Tag">
							{tags.isPending ? (
								<TagCloudSkeleton />
							) : tags.isError ? (
								<ErrorView error={tags.error} onRetry={() => void tags.refetch()} />
							) : (
								<TagCloud tags={tags.data} />
							)}
						</Section>
					</>
				}
				onRefresh={() => Promise.all([categories.refetch(), tags.refetch()])}
				bottomInset={bottom + 16}
				estimatedItemSize={480}
			/>
		</View>
	);
}

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<View layout={{ gap: 12, paddingHorizontal: GUTTER, paddingBottom: 32 }}>
			<Typography type="h5" layout={{ paddingHorizontal: 4 }}>
				{title}
			</Typography>
			{children}
		</View>
	);
}

/** Two equal columns; an odd last tile takes the whole row. */
function Columns({ children }: { children: ReactNode[] }) {
	const rows: ReactNode[][] = [];
	for (let index = 0; index < children.length; index += 2) rows.push(children.slice(index, index + 2));
	return (
		<View layout={{ gap: GAP }}>
			{rows.map((row, index) => (
				<View key={index} layout={{ flexDirection: "row", gap: GAP }}>
					{row}
				</View>
			))}
		</View>
	);
}

function CategoryGrid({ categories }: { categories: ApiTerm[] }) {
	// Empty categories are hidden, as on the web home page.
	const visible = categories.filter((category) => category.count > 0);
	return <Columns>{visible.map((category) => <CategoryTile key={category.slug} category={category} />)}</Columns>;
}

function CategoryTile({ category }: { category: ApiTerm }) {
	const palette = usePalette();
	const count = formatCount(category.count, "post");
	return (
		<Pressable
			label={`${category.label}, ${count}`}
			role="link"
			feedback="scale"
			onPress={() => router.open({ name: "Category", slug: category.slug })}
			layout={{ flex: 1, minWidth: 0, gap: 12, padding: 16 }}
			style={{ background: palette.surface, cornerRadius: RADIUS["3xl"] }}
		>
			<View
				layout={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
				style={{ background: palette.accentSoft, cornerRadius: RADIUS["2xl"] }}
			>
				<Icon icon={categoryIcon(category.slug, category.icon)} size={22} tone="accent" />
			</View>
			<View layout={{ gap: 2 }}>
				<Typography type="h6" lines={1}>
					{category.label}
				</Typography>
				<Typography type="body-xs" tone="muted" lines={1}>
					{count}
				</Typography>
			</View>
			{category.description ? (
				<Typography type="body-xs" tone="muted" lines={2}>
					{category.description}
				</Typography>
			) : null}
		</Pressable>
	);
}

function CategoryGridSkeleton() {
	return (
		<Columns>
			{[0, 1, 2, 3].map((key) => (
				<Skeleton key={key} layout={{ flex: 1, height: 128 }} cornerRadius={RADIUS["3xl"]} />
			))}
		</Columns>
	);
}

function TagCloud({ tags }: { tags: ApiTerm[] }) {
	const visible = tags.filter((tag) => tag.count > 0);
	return (
		<View layout={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
			{visible.map((tag) => (
				<Chip
					key={tag.slug}
					size="lg"
					label={`${tag.label}, ${formatCount(tag.count, "post")}`}
					onPress={() => router.open({ name: "Tag", slug: tag.slug })}
					trailing={
						<Typography type="body-xs" tone="muted" lines={1}>
							{String(tag.count)}
						</Typography>
					}
				>
					{`#${tag.label}`}
				</Chip>
			))}
		</View>
	);
}

function TagCloudSkeleton() {
	return (
		<View layout={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
			{[96, 72, 112, 84].map((width) => (
				<Skeleton key={width} layout={{ width, height: 36 }} cornerRadius={18} />
			))}
		</View>
	);
}
