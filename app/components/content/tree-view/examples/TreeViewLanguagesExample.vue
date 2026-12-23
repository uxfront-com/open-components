<script setup lang="ts">
import TreeView from "~/reference/tree-view/TreeView.vue";

/** `::tree-view-languages-example`: German names that wrap, and Arabic, right to left. */
const german = [
	{
		id: "insurance",
		label: "Versicherungsunterlagen",
		children: [
			{ id: "liability", label: "Haftpflichtversicherungsbescheinigung 2026" },
			{ id: "household", label: "Hausratversicherung" },
		],
	},
	{ id: "tax", label: "Steuererklärung", children: [] },
];
const arabic = [
	{
		id: "documents",
		label: "المستندات",
		children: [
			{ id: "contract", label: "العقد" },
			{ id: "invoice", label: "الفاتورة" },
		],
	},
	{ id: "photos", label: "الصور", children: [] },
];
const expandedGerman = ref(["insurance"]);
const expandedArabic = ref(["documents"]);
</script>

<template>
	<TreeViewExample>
		<div class="grid w-full max-w-lg gap-6 sm:grid-cols-2">
			<TreeView
				v-model:expanded="expandedGerman"
				lang="de"
				label="Dateien"
				:items="german"
				:labels="{ empty: `Keine Dateien` }"
			/>
			<TreeView
				v-model:expanded="expandedArabic"
				dir="rtl"
				lang="ar"
				label="الملفات"
				:items="arabic"
				:labels="{ empty: `لا توجد ملفات` }"
			/>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</TreeViewExample>
</template>
