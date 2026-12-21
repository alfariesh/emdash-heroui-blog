import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "nitro-ui-renderer";
import { PostList } from "@/components/post/post-list";
import { TermHeader } from "@/components/term-header";
import { StackScreen } from "@/components/ui/stack-screen";
import { tagsQuery } from "@/lib/queries";
import type { ScreenProps } from "@/navigation/router";

/** Posts with one tag. */
export function TagScreen({ route }: ScreenProps<"Tag">) {
	const { slug } = route.params;
	const { bottom } = useSafeAreaInsets();
	const { data: tags } = useQuery(tagsQuery());
	const term = tags?.find((tag) => tag.slug === slug);

	return (
		<StackScreen title={term ? `#${term.label}` : ""}>
			<PostList
				filter={{ tag: slug }}
				bottomInset={bottom + 24}
				header={<TermHeader taxonomy="tag" slug={slug} term={term} />}
				emptyTitle="No posts with this tag yet"
			/>
		</StackScreen>
	);
}
