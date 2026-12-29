import type { FormError } from "~/reference/form/Form.vue";

/** The checks the examples share. Each gives what's wrong, or nothing. */
export const checkName = (value: string) => (value.trim() ? undefined : "Enter your name");

export const checkEmail = (value: string) =>
	/^\S+@\S+\.\S+$/.test(value) ? undefined : "Enter an email address, like name@example.com";

export type Check = (data: FormData) => string | undefined;

/**
 * What's wrong with a form in the page, in the checks' order, which is the fields' order. An
 * example's controls start their IDs with `prefix`, since several examples share one page.
 */
export function runChecks(data: FormData, checks: Record<string, Check>, prefix: string) {
	return Object.entries(checks).flatMap(([name, check]): Array<FormError> => {
		const message = check(data);
		return message ? [{ name, id: `${prefix}-${name}`, message }] : [];
	});
}

/** The list with one control's errors replaced by what its check finds now, in the fields' order. */
export function recheck(
	errors: Array<FormError>,
	name: string,
	found: Array<FormError>,
	order: Array<string>,
) {
	const place = (error: FormError) => (error.name ? order.indexOf(error.name) : -1);
	return [
		...errors.filter((error) => error.name !== name),
		...found.filter((error) => error.name === name),
	].sort((a, b) => place(a) - place(b));
}

export const messageFor = (errors: Array<FormError>, name: string) =>
	errors.find((error) => error.name === name)?.message;

/** Stands in for a server that takes a moment. */
export const wait = (ms: number) =>
	new Promise<void>((resolve) => {
		setTimeout(resolve, ms);
	});
