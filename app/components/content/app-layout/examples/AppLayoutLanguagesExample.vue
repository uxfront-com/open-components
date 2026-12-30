<script setup lang="ts">
import type { AppLayoutDemoText } from "./AppLayoutDemo.vue";

/**
 * `::app-layout-languages-example`: one frame in Arabic, from right to left. The parts mirror, and
 * the skip link, the end panel's name and the Sidebar's own texts are translated.
 */
const arabic: AppLayoutDemoText = {
	brand: "أكمي",
	help: "مساعدة",
	workspace: "مساحة العمل",
	sidebar: "الشريط الجانبي",
	menu: "القائمة",
	close: "إغلاق",
	links: ["الوارد", "الطلبات", "الفريق", "الإعدادات"],
	sections: ["التوصيل", "الإرجاع", "الإصلاح"],
	line: "سطر عن هذا الموضوع، مع",
	link: "رابط إلى عنوانه",
	skip: "تخطَّ إلى المحتوى",
	details: "التفاصيل",
	detail: "هنا ما يساند الصفحة، مثل الطلب الذي اختاره الناس.",
	footer: "الشروط",
	box: "صفحة يمكن تمريرها",
};
</script>

<template>
	<AppLayoutExample>
		<div lang="ar" dir="rtl">
			<AppLayoutDemo id="app-layout-languages" aside footer :text="arabic" />
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AppLayoutExample>
</template>
