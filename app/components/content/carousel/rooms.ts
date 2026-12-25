import type { CarouselLabels, CarouselSlide } from "~/reference/carousel/Carousel.vue";

/** The rooms of a flat, which the Carousel's examples show. `CarouselPicture` draws each one. */
export type Room = "kitchen" | "hall" | "bathroom" | "garden" | "attic";

interface RoomText {
	label: string;
	/** What the picture shows. */
	alt: string;
	link: string;
}
type Texts = Record<Room, RoomText>;

const english: Texts = {
	kitchen: {
		label: "Kitchen",
		alt: "A green kitchen with a window over the sink",
		link: "See the kitchen",
	},
	hall: { label: "Hall", alt: "A hall with a red door and a coat rack", link: "See the hall" },
	bathroom: {
		label: "Bathroom",
		alt: "A white bath under a round mirror",
		link: "See the bathroom",
	},
	garden: {
		label: "Garden",
		alt: "A garden with one tree and a low fence",
		link: "See the garden",
	},
	attic: { label: "Attic", alt: "An attic with a bed under a sloped roof", link: "See the attic" },
};
const german: Texts = {
	kitchen: {
		label: "Küche",
		alt: "Eine grüne Küche mit einem Fenster über der Spüle",
		link: "Küche ansehen",
	},
	hall: {
		label: "Eingangsbereich",
		alt: "Ein Eingangsbereich mit roter Tür und Garderobe",
		link: "Eingangsbereich ansehen",
	},
	bathroom: {
		label: "Badezimmer",
		alt: "Eine weiße Badewanne unter einem runden Spiegel",
		link: "Badezimmer ansehen",
	},
	garden: {
		label: "Garten",
		alt: "Ein Garten mit einem Baum und einem niedrigen Zaun",
		link: "Garten ansehen",
	},
	attic: {
		label: "Dachgeschoss",
		alt: "Ein Dachgeschoss mit einem Bett unter der Schräge",
		link: "Dachgeschoss ansehen",
	},
};
const persian: Texts = {
	kitchen: { label: "آشپزخانه", alt: "آشپزخانه‌ای سبز با پنجره‌ای بالای سینک", link: "دیدن آشپزخانه" },
	hall: { label: "راهرو", alt: "راهرویی با در قرمز و جالباسی", link: "دیدن راهرو" },
	bathroom: { label: "حمام", alt: "وان سفید زیر آینه‌ای گرد", link: "دیدن حمام" },
	garden: { label: "باغچه", alt: "باغچه‌ای با یک درخت و نرده‌ای کوتاه", link: "دیدن باغچه" },
	attic: {
		label: "اتاق زیرشیروانی",
		alt: "اتاقی با تخت زیر سقف شیب‌دار",
		link: "دیدن اتاق زیرشیروانی",
	},
};

interface Language {
	dir: "ltr" | "rtl";
	heading: string;
	rooms: Texts;
	/** The Carousel's own words. English is its default. */
	labels?: CarouselLabels;
}
export type Locale = "en-US" | "de-DE" | "fa-IR";
export const LANGUAGES: Record<Locale, Language> = {
	"en-US": { dir: "ltr", heading: "Photos of the flat", rooms: english },
	"de-DE": {
		dir: "ltr",
		heading: "Fotos der Wohnung",
		rooms: german,
		labels: {
			previous: "Zurück",
			next: "Weiter",
			slides: "Bilder",
			count: "{current} von {total}",
			changed: "{label}, {count}",
		},
	},
	"fa-IR": {
		dir: "rtl",
		heading: "عکس‌های آپارتمان",
		rooms: persian,
		labels: {
			previous: "قبلی",
			next: "بعدی",
			slides: "اسلایدها",
			count: "{current} از {total}",
			changed: "{label}، {count}",
		},
	},
};

const ORDER: Array<Room> = ["kitchen", "hall", "bathroom", "garden", "attic"];

/** A slide for each room, with what its slot shows. */
export interface RoomSlide extends CarouselSlide, RoomText {
	value: Room;
	label: string;
}
export const roomSlides = (locale: Locale = "en-US"): Array<RoomSlide> =>
	ORDER.map((value) => ({ value, ...LANGUAGES[locale].rooms[value] }));

/** The slot gets the slide it was given, typed as the Carousel knows it. */
export const roomOf = (slide: CarouselSlide) => slide as RoomSlide;
