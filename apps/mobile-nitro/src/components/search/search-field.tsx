import { TextInput, View, type TextInputRef } from "nitro-ui-renderer";
import type { Ref } from "react";
import { Icon } from "@/components/ui/icon";
import { RADIUS } from "@/components/ui/layout";
import { Pressable } from "@/components/ui/pressable";
import { CloseIcon, SearchIcon } from "@/lib/icons";
import { usePalette } from "@/theme/use-theme";

const HEIGHT = 48;
/** Room for the icon on either side of the text. */
const SIDE = 40;

interface SearchFieldProps {
	/** Shows the clear button. */
	hasText: boolean;
	placeholder: string;
	onChange: (text: string) => void;
	onClear: () => void;
	/** The native input owns its text; set it through this ref. */
	ref: Ref<TextInputRef>;
}

/** HeroUI's search field around the native input. */
export function SearchField({ hasText, placeholder, onChange, onClear, ref }: SearchFieldProps) {
	const palette = usePalette();
	return (
		<View
			layout={{ height: HEIGHT, borderWidth: 1 }}
			style={{ background: palette.surface, borderColor: palette.border, cornerRadius: RADIUS.field }}
		>
			<TextInput
				ref={ref}
				placeholder={placeholder}
				onTextChanged={({ text }) => onChange(text)}
				layout={{ position: "absolute", top: 0, bottom: 0, left: SIDE, right: SIDE, height: "100%" }}
				// A background of its own replaces the underline Android draws under a text field.
				style={{ background: palette.surface }}
			/>
			<View layout={{ position: "absolute", left: 14, top: 0, bottom: 0, justifyContent: "center" }}>
				<Icon icon={SearchIcon} size={18} tone="muted" />
			</View>
			{hasText ? (
				<Pressable
					label="Clear search"
					onPress={onClear}
					layout={{
						position: "absolute",
						right: 0,
						top: 0,
						bottom: 0,
						width: HEIGHT,
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<Icon icon={CloseIcon} size={16} tone="muted" />
				</Pressable>
			) : null}
		</View>
	);
}
