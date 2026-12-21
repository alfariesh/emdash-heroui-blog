import { View } from "nitro-ui-renderer";
import { Card } from "@/components/ui/card";
import { RADIUS } from "@/components/ui/layout";
import { Skeleton } from "@/components/ui/skeleton";
import type { PostCardVariant } from "./post-card";

/** Loading placeholder with the same footprint as PostCard, so nothing jumps when data lands. */
export function PostCardSkeleton({ variant = "row" }: { variant?: PostCardVariant }) {
	if (variant === "feature") {
		return (
			<Card layout={{ padding: 8 }}>
				<Skeleton layout={{ width: "100%", aspectRatio: 4 / 3 }} cornerRadius={RADIUS["2xl"]} />
				<View layout={{ gap: 12, paddingHorizontal: 12, paddingTop: 16, paddingBottom: 12 }}>
					<Skeleton layout={{ width: 112, height: 24 }} cornerRadius={12} />
					<Skeleton layout={{ width: "92%", height: 28 }} cornerRadius={RADIUS.lg} />
					<Skeleton layout={{ width: "66%", height: 28 }} cornerRadius={RADIUS.lg} />
					<Skeleton layout={{ width: "100%", height: 16, marginTop: 4 }} />
					<Skeleton layout={{ width: "80%", height: 16 }} />
				</View>
			</Card>
		);
	}

	return (
		<Card layout={{ flexDirection: "row", alignItems: "center", gap: 16, padding: 8, paddingLeft: 16 }}>
			<View layout={{ flex: 1, gap: 8, paddingVertical: 8 }}>
				<Skeleton layout={{ width: 80, height: 12 }} />
				<Skeleton layout={{ width: "100%", height: 20 }} />
				<Skeleton layout={{ width: "75%", height: 20 }} />
				<Skeleton layout={{ width: 128, height: 12 }} />
			</View>
			<Skeleton layout={{ width: 96, height: 96 }} cornerRadius={RADIUS["2xl"]} />
		</Card>
	);
}
