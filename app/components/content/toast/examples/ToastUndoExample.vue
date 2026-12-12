<script setup lang="ts">
import type { Ref } from "vue";

import Button from "~/reference/button/Button.vue";
import { toast } from "~/reference/toast/toast";

/**
 * `::toast-undo-example`: archiving a message offers Undo in a toast, which stays until people
 * close it, while the Archived list can restore it long after the toast has gone.
 */
const inbox = ref(["Weekly report", "Design review", "Invoice #1042"]);
const archived = ref<Array<string>>([]);

function move(message: string, from: Ref<Array<string>>, to: Ref<Array<string>>) {
	from.value = from.value.filter((item) => item !== message);
	to.value = [...to.value, message];
}

const restore = (message: string) => move(message, archived, inbox);

function archive(message: string) {
	move(message, inbox, archived);
	toast(`"${message}" archived`, { action: { label: "Undo", onAction: () => restore(message) } });
}
</script>

<template>
	<ToastExample>
		<div class="grid w-full gap-4 text-sm sm:grid-cols-2">
			<section aria-labelledby="undo-inbox">
				<h3 id="undo-inbox" class="mb-2 font-semibold">Inbox</h3>
				<ul class="flex flex-col gap-2">
					<li
						v-for="message in inbox"
						:key="message"
						class="flex items-center justify-between gap-2"
					>
						{{ message }}
						<Button size="sm" variant="outline" @click="archive(message)">Archive</Button>
					</li>
				</ul>
			</section>
			<section aria-labelledby="undo-archived">
				<h3 id="undo-archived" class="mb-2 font-semibold">Archived</h3>
				<ul class="flex flex-col gap-2">
					<li
						v-for="message in archived"
						:key="message"
						class="flex items-center justify-between gap-2"
					>
						{{ message }}
						<Button size="sm" variant="ghost" @click="restore(message)">Restore</Button>
					</li>
				</ul>
			</section>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ToastExample>
</template>
