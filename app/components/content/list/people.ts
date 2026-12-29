import type { ListItem } from "~/reference/list/List.vue";

export interface Person extends ListItem {
	initials: string;
}

/** The members in the List examples. A row's fields beyond the List's own, like `initials`, reach its slots. */
export const PEOPLE: Array<Person> = [
	{
		id: "ada",
		label: "Ada Lovelace",
		description: "Mathematician",
		meta: "Owner",
		href: "#ada",
		initials: "AL",
	},
	{
		id: "alan",
		label: "Alan Turing",
		description: "Logician",
		meta: "Member",
		href: "#alan",
		initials: "AT",
	},
	{
		id: "grace",
		label: "Grace Hopper",
		description: "Rear admiral",
		meta: "Member",
		href: "#grace",
		initials: "GH",
	},
];
