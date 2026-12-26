import type { SplitterLabels } from "~/reference/splitter/Splitter.vue";

/** A folder and the text of one file in it, which the Splitter's examples show, in each language. */
interface Language {
	dir: "ltr" | "rtl";
	/** Names the handle. */
	label: string;
	/** Names the list. */
	files: string;
	names: Array<string>;
	heading: string;
	text: string;
	/** The Splitter's own words. English is its default. */
	labels?: SplitterLabels;
}
export type Locale = "en-US" | "de-DE" | "fa-IR";
export const LANGUAGES: Record<Locale, Language> = {
	"en-US": {
		dir: "ltr",
		label: "File list width",
		files: "Files",
		names: ["Opening hours", "Floor plan", "Suppliers for the kitchen", "Menu"],
		heading: "Opening hours",
		text: "We open at 8 on weekdays and at 10 on weekends. The kitchen closes an hour before we do.",
	},
	"de-DE": {
		dir: "ltr",
		label: "Breite der Dateiliste",
		files: "Dateien",
		names: ["Öffnungszeiten", "Grundriss", "Küchenlieferanten", "Speisekarte"],
		heading: "Öffnungszeiten",
		text: "Wir öffnen werktags um 8 Uhr und am Wochenende um 10 Uhr. Die Küche schließt eine Stunde früher.",
		labels: {
			value: "{percent}",
			folded: "Eingeklappt",
			decrease: "{label} verkleinern",
			increase: "{label} vergrößern",
		},
	},
	"fa-IR": {
		dir: "rtl",
		label: "پهنای فهرست فایل‌ها",
		files: "فایل‌ها",
		names: ["ساعت کار", "نقشهٔ طبقه", "تأمین‌کنندگان", "منو"],
		heading: "ساعت کار",
		text: "روزهای کاری ساعت ۸ و آخر هفته ساعت ۱۰ باز می‌کنیم. آشپزخانه یک ساعت زودتر می‌بندد.",
		labels: {
			value: "{percent}",
			folded: "بسته",
			decrease: "کم کردن {label}",
			increase: "زیاد کردن {label}",
		},
	},
};
