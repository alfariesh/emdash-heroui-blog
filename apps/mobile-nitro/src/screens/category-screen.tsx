import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "nitro-ui-renderer";
import { PostList } from "@/components/post/post-list";
import { TermHeader } from "@/components/term-header";
import { StackScreen } from "@/components/ui/stack-screen";
import { categoriesQuery } from "@/lib/queries";
import type { ScreenProps } from "@/navigation/router";

/** Posts in one category. */
export function CategoryScreen({ route }: ScreenProps<"Category">) {
	const { slug } = route.params;
	const { bottom } = useSafeAreaInsets();
	// The term list is small and usually cached already (home rail, Explore).
	const { data: categories } = useQuery(categoriesQuery());
	const term = categories?.find((category) => category.slug === slug);

	return (
		<StackScreen title={term?.label ?? ""}>
			<PostList
				filter={{ category: slug }}
				hideCategory
				bottomInset={bottom + 24}
				header={<TermHeader taxonomy="category" slug={slug} term={term} />}
				emptyTitle="No posts in this category yet"
			/>
		</StackScreen>
	);
}
