import type { FormError } from "~/reference/form/Form.vue";

import { messageFor, recheck, runChecks } from "./checks";
import type { Check } from "./checks";

/**
 * What an app keeps for a Form: the errors, whether a submit is on its way and what happened.
 * `send` gets the values once nothing is wrong, and gives the server's errors, if it has any.
 */
export function useExampleForm({
	prefix,
	checks,
	send,
	sent,
	start = [],
}: {
	prefix: string;
	checks: () => Record<string, Check>;
	send?: (data: FormData) => Promise<Array<FormError> | void>;
	sent: string;
	start?: Array<FormError>;
}) {
	const errors = ref<Array<FormError>>(start);
	const loading = ref(false);
	const status = ref("");
	const element = () => document.getElementById(prefix) as HTMLFormElement;
	const errorFor = (name: string) => messageFor(errors.value, name);

	function onCheck(name: string) {
		const found = runChecks(new FormData(element()), checks(), prefix);
		errors.value = recheck(errors.value, name, found, Object.keys(checks()));
	}

	async function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		status.value = "";
		const data = new FormData(element());
		errors.value = runChecks(data, checks(), prefix);
		if (errors.value.length) {
			return;
		}
		if (send) {
			loading.value = true;
			errors.value = (await send(data)) ?? [];
			loading.value = false;
		}
		if (!errors.value.length) {
			status.value = sent;
		}
	}

	return { errors, loading, status, errorFor, onCheck, onSubmit };
}
