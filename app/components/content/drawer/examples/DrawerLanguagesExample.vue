<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import Drawer from "~/reference/drawer/Drawer.vue";

/** `::drawer-languages-example`: a long German title that wraps, and Arabic, right to left. */
const open = ref<"de" | "ar">();
</script>

<template>
	<DrawerExample>
		<div class="flex flex-wrap justify-center gap-3">
			<Button variant="outline" lang="de" @click="open = 'de'">Benachrichtigungen</Button>
			<Drawer
				id="languages-de"
				lang="de"
				size="sm"
				title="Benachrichtigungseinstellungen für Projektmitglieder"
				close-label="Schließen"
				:open="open === 'de'"
				@close="open = undefined"
			>
				<p>Wir schreiben Ihnen nur, wenn jemand Ihren Namen erwähnt.</p>
				<template #actions>
					<Button @click="open = undefined">Fertig</Button>
				</template>
			</Drawer>
			<Button variant="outline" lang="ar" @click="open = 'ar'">تصفية النتائج</Button>
			<Drawer
				id="languages-ar"
				lang="ar"
				dir="rtl"
				size="sm"
				title="تصفية النتائج"
				close-label="إغلاق"
				:open="open === 'ar'"
				@close="open = undefined"
			>
				<p>اختر ما تريد رؤيته في القائمة.</p>
				<template #actions>
					<Button @click="open = undefined">عرض النتائج</Button>
				</template>
			</Drawer>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</DrawerExample>
</template>
