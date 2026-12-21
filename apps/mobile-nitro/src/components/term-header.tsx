import { formatCount, type ApiTerm } from "@blog/shared";
import { View } from "nitro-ui-renderer";
import { Icon } from "@/components/ui/icon";
import { RADIUS } from "@/components/ui/layout";
import { Typography } from "@/components/ui/typography";
import { categoryIcon, HashtagIcon } from "@/lib/icons";
import { usePalette } from "@/theme/use-theme";

interface TermHeaderProps {
	taxonomy: "category" | "tag";
	slug: string;
	/** Undefined while the term list loads; the slug stands in for the label. */
	term: ApiTerm | undefined;
}

/** Archive header for a category or tag: icon tile, name, description, post count. */
export function TermHeader({ taxonomy, slug, term }: TermHeaderProps) {
	const palette = usePalette();
	const icon = taxonomy === "category" ? categoryIcon(slug, term?.icon) : HashtagIcon;
	return (
		<View layout={{ gap: 12, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 }}>
			<View
				layout={{ width: 56, height: 56, alignItems: "center", justifyContent: "center" }}
				style={{ background: palette.accentSoft, cornerRadius: RADIUS["2xl"] }}
			>
				<Icon icon={icon} size={28} tone="accent" />
			</View>
			<View layout={{ gap: 4 }}>
				<Typography type="overline" tone="muted">
					{taxonomy === "category" ? "Category" : "Tag"}
				</Typography>
				<Typography type="title" lineHeight={36}>
					{term?.label ?? slug}
				</Typography>
			</View>
			{term?.description ? <Typography tone="muted">{term.description}</Typography> : null}
			{term ? (
				<Typography type="body-sm" tone="muted">
					{formatCount(term.count, "post")}
				</Typography>
			) : null}
		</View>
	);
}
