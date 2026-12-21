import type { ApiTermRef } from "@blog/shared";
import { View } from "nitro-ui-renderer";
import { Chip } from "@/components/ui/chip";
import { categoryIcon } from "@/lib/icons";
import { router } from "@/navigation/router";

interface TermChipsProps {
	categories: ApiTermRef[];
	tags: ApiTermRef[];
	/** Total chips shown; the category takes the first slot. */
	max?: number;
	/** Chips open their archive screen; off inside pressable cards. */
	interactive?: boolean;
	size?: "sm" | "md";
}

/** Category chip (accent, with icon) followed by tag chips. */
export function TermChips({ categories, tags, max = 3, interactive = false, size = "sm" }: TermChipsProps) {
	const category = categories[0];
	const visibleTags = tags.slice(0, Math.max(0, max - (category ? 1 : 0)));
	if (!category && visibleTags.length === 0) return null;

	return (
		<View layout={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
			{category ? (
				<Chip
					size={size}
					tone="accent"
					icon={categoryIcon(category.slug, category.icon)}
					onPress={interactive ? () => router.open({ name: "Category", slug: category.slug }) : undefined}
				>
					{category.label}
				</Chip>
			) : null}
			{visibleTags.map((tag) => (
				<Chip
					key={tag.slug}
					size={size}
					onPress={interactive ? () => router.open({ name: "Tag", slug: tag.slug }) : undefined}
				>
					{interactive ? `#${tag.label}` : tag.label}
				</Chip>
			))}
		</View>
	);
}
