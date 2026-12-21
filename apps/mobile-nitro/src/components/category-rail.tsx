import { formatCount } from "@blog/shared";
import { useQuery } from "@tanstack/react-query";
import { View } from "nitro-ui-renderer";
import { Chip } from "@/components/ui/chip";
import { Rail } from "@/components/ui/rail";
import { Skeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { categoryIcon } from "@/lib/icons";
import { categoriesQuery } from "@/lib/queries";
import { router } from "@/navigation/router";

const CHIP_HEIGHT = 36;

/** Horizontal row of category chips (with post counts), like the web home page. */
export function CategoryRail() {
	const { data, isPending } = useQuery(categoriesQuery());
	const categories = (data ?? []).filter((category) => category.count > 0);

	if (isPending) {
		return (
			<View layout={{ flexDirection: "row", gap: 8, paddingHorizontal: 20 }}>
				{[128, 96, 112].map((width) => (
					<Skeleton key={width} layout={{ width, height: CHIP_HEIGHT }} cornerRadius={CHIP_HEIGHT / 2} />
				))}
			</View>
		);
	}
	if (categories.length === 0) return null;

	return (
		<Rail height={CHIP_HEIGHT} gap={8} inset={20}>
			{categories.map((category) => (
				<Chip
					key={category.slug}
					size="lg"
					label={`${category.label}, ${formatCount(category.count, "post")}`}
					icon={categoryIcon(category.slug, category.icon)}
					onPress={() => router.open({ name: "Category", slug: category.slug })}
					trailing={
						<Typography type="body-xs" tone="muted" lines={1}>
							{String(category.count)}
						</Typography>
					}
				>
					{category.label}
				</Chip>
			))}
		</Rail>
	);
}
