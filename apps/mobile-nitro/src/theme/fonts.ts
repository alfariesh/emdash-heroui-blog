import bold from "@/assets/fonts/google-sans-bold.ttf";
import italic from "@/assets/fonts/google-sans-italic.ttf";
import medium from "@/assets/fonts/google-sans-medium.ttf";
import regular from "@/assets/fonts/google-sans-regular.ttf";
import semibold from "@/assets/fonts/google-sans-semibold.ttf";

/** Google Sans, one file per weight. Pass the file, not `fontWeight`: the faces are separate fonts. */
export const FONTS = { regular, medium, semibold, bold, italic } as const;

export type FontWeightName = Exclude<keyof typeof FONTS, "italic">;
