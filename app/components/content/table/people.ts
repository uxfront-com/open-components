import type { TableColumn } from "~/reference/table/Table.vue";

/** The team in the Table's examples. */
export interface Person {
	id: string;
	name: string;
	role: string;
	/** The day they joined, as `2026-03-02`. */
	joined: string;
	/** What they've spent this month, in dollars. */
	amount: number;
}

export const PEOPLE: Array<Person> = [
	{ id: "ada", name: "Ada Lovelace", role: "Owner", joined: "2024-11-04", amount: 1200 },
	{ id: "grace", name: "Grace Hopper", role: "Admin", joined: "2026-02-16", amount: 80.5 },
	{ id: "alan", name: "Alan Turing", role: "Member", joined: "2025-06-23", amount: 950 },
	{ id: "mary", name: "Mary Jackson", role: "Member", joined: "2026-09-01", amount: 412.25 },
	{ id: "edsger", name: "Edsger Dijkstra", role: "Member", joined: "2025-01-13", amount: 64 },
	{
		id: "katherine",
		name: "Katherine Johnson",
		role: "Admin",
		joined: "2024-12-09",
		amount: 2310.75,
	},
];

/** The two columns most examples need. */
export const COLUMNS: Array<TableColumn> = [
	{ key: "name", label: "Name" },
	{ key: "role", label: "Role" },
];

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** `2026-03-02` as "Mar 2, 2026", the same on the server and in every time zone. */
export const formatDay = (date: string) => day.format(new Date(`${date}T00:00:00Z`));
export const formatMoney = (amount: number) => money.format(amount);
