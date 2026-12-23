<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import CommandPalette from "~/reference/command-palette/CommandPalette.vue";

/** `::command-palette-languages-example`: long German names that wrap, and Arabic, right to left. */
const german = ref(false);
const arabic = ref(false);
const said = ref("");

const germanCommands = [
	{
		label: "Projekt",
		commands: [
			{ value: "new", label: "Neues Projekt anlegen", shortcut: "Strg+Umschalt+N" },
			{
				value: "notifications",
				label: "Benachrichtigungseinstellungen für alle Projektmitglieder zurücksetzen",
			},
			{
				value: "assign",
				label: "Zuweisen an…",
				page: [
					{ value: "ada", label: "Ada Lovelace" },
					{ value: "grace", label: "Grace Hopper" },
				],
			},
		],
	},
];
const arabicCommands = [
	{
		label: "المشروع",
		commands: [
			{ value: "new", label: "مشروع جديد", shortcut: "Ctrl+N" },
			{ value: "duplicate", label: "تكرار المشروع" },
			{
				value: "assign",
				label: "إسناد إلى…",
				page: [
					{ value: "ada", label: "آدا لوفلايس" },
					{ value: "grace", label: "غريس هوبر" },
				],
			},
		],
	},
];
</script>

<template>
	<CommandPaletteExample :said="said">
		<Button lang="de" @click="german = true">Befehle suchen</Button>
		<Button lang="ar" dir="rtl" @click="arabic = true">البحث عن أمر</Button>
		<CommandPalette
			id="german-commands"
			v-model:open="german"
			lang="de"
			title="Befehle"
			label="Befehle suchen"
			open-shortcut=""
			close-label="Schließen"
			back-label="Zurück"
			empty-label="Keine Befehle gefunden"
			loading-label="Befehle werden geladen"
			result-label="{count} Befehl"
			results-label="{count} Befehle"
			:commands="germanCommands"
			@run="said = 'Erledigt'"
		/>
		<CommandPalette
			id="arabic-commands"
			v-model:open="arabic"
			lang="ar"
			dir="rtl"
			title="الأوامر"
			label="البحث عن أمر"
			open-shortcut=""
			close-label="إغلاق"
			back-label="رجوع"
			empty-label="لا توجد أوامر"
			loading-label="جارٍ تحميل الأوامر"
			result-label="عدد الأوامر: {count}"
			results-label="عدد الأوامر: {count}"
			:commands="arabicCommands"
			@run="said = 'تم'"
		/>
		<template v-if="$slots.default" #code><slot /></template>
	</CommandPaletteExample>
</template>
