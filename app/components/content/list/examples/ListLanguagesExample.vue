<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import Button from "~/reference/button/Button.vue";
import List from "~/reference/list/List.vue";

/** `::list-languages-example`: German, with a word longer than its space, and Arabic, right to left. */
const GERMAN = [
	{
		id: "ada",
		label: "Ada Lovelace",
		description: "Datenschutzgrundverordnungsbeauftragte",
		initials: "AL",
	},
	{
		id: "alan",
		label: "Alan Turing",
		description: "Softwareentwickler",
		initials: "AT",
	},
];
const ARABIC = [
	{ id: "ada", label: "آدا لوفلايس", description: "عالمة رياضيات", initials: "آل" },
	{ id: "alan", label: "آلان تورنغ", description: "عالم منطق", initials: "آت" },
];
</script>

<template>
	<ListExample>
		<div class="grid gap-6">
			<List :items="GERMAN" lang="de" label="Mitglieder" current="ada">
				<template #media="{ item }"><Avatar :initials="item.initials" /></template>
				<template #actions="{ item }">
					<Button size="sm" variant="outline" :aria-label="`Entfernen: ${item.label}`"
						>Entfernen</Button
					>
				</template>
			</List>
			<List :items="ARABIC" lang="ar" dir="rtl" label="الأعضاء" current="ada">
				<template #media="{ item }"><Avatar :initials="item.initials" /></template>
				<template #actions="{ item }">
					<Button size="sm" variant="outline" :aria-label="`إزالة ${item.label}`">إزالة</Button>
				</template>
			</List>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ListExample>
</template>
