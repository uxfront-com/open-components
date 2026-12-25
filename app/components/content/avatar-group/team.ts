import type { AvatarGroupPerson } from "~/reference/avatar-group/AvatarGroup.vue";

/**
 * The team in the Avatar Group's live examples. Their photos are drawn as SVGs in data URLs, so
 * no example shows a real person or loads an image of its own.
 */
function portrait(hue: number): string {
	return `data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">` +
			`<rect width="80" height="80" fill="oklch(88% 0.06 ${hue})"/>` +
			`<path d="M10 80c0-18 13-27 30-27s30 9 30 27Z" fill="oklch(50% 0.13 ${hue})"/>` +
			`<circle cx="40" cy="33" r="15" fill="oklch(76% 0.07 60)"/>` +
			`<path d="M24 34c0-12 6-19 16-19s16 7 16 19c-4-3-6-8-7-11-6 4-15 5-20 4-1 3-3 5-5 7Z" fill="oklch(35% 0.05 ${hue})"/>` +
			`</svg>`,
	)}`;
}

/** Eight people, two of them with no photo, so their initials show. */
export const TEAM: Array<AvatarGroupPerson> = [
	{ value: "ada", name: "Ada Lovelace", initials: "AL", src: portrait(277) },
	{ value: "grace", name: "Grace Hopper", initials: "GH", src: portrait(150) },
	{ value: "alan", name: "Alan Turing", initials: "AT" },
	{ value: "katherine", name: "Katherine Johnson", initials: "KJ", src: portrait(25) },
	{ value: "edsger", name: "Edsger Dijkstra", initials: "ED", src: portrait(230) },
	{ value: "margaret", name: "Margaret Hamilton", initials: "MH", src: portrait(80) },
	{ value: "linus", name: "Linus Torvalds", initials: "LT" },
	{ value: "mary", name: "Mary Jackson", initials: "MJ", src: portrait(330) },
];

/** The same people, each with a link. They have no pages here, so every link goes to `href`. */
export const linked = (href: string): Array<AvatarGroupPerson> =>
	TEAM.map((person) => ({ ...person, href }));

/** The same people with no photos, so the group's color shows. */
export const INITIALS: Array<AvatarGroupPerson> = TEAM.map(({ value, name, initials }) => ({
	value,
	name,
	initials,
}));
