<script setup lang="ts">
import AvatarGroup from "~/reference/avatar-group/AvatarGroup.vue";
import type { AvatarGroupPerson } from "~/reference/avatar-group/AvatarGroup.vue";

import { TEAM } from "../team";

/**
 * `::avatar-group-languages-example`: German, and Arabic, right to left. Arabic has six plural
 * forms, so the page picks the right one for each number.
 */
const ARABIC: Array<AvatarGroupPerson> = [
	{ value: "layla", name: "ليلى حداد", initials: "ل" },
	{ value: "yusuf", name: "يوسف منصور", initials: "ي" },
	{ value: "amina", name: "أمينة صالح", initials: "أ" },
	{ value: "karim", name: "كريم نصار", initials: "ك" },
	{ value: "salma", name: "سلمى عزيز", initials: "س" },
	{ value: "omar", name: "عمر خليل", initials: "ع" },
	{ value: "huda", name: "هدى سالم", initials: "ه" },
];
const MAX = 4;
const TOTAL = 19;

const FORMS: Record<Intl.LDMLPluralRule, string> = {
	zero: "شخص آخر",
	one: "شخص آخر",
	two: "شخصان آخران",
	few: "أشخاص آخرين",
	many: "شخصًا آخر",
	other: "شخص آخر",
};
const rules = new Intl.PluralRules("ar");
const others = (count: number) => FORMS[rules.select(count)];
const peopleLabel = `+{count} ${others(TOTAL - MAX)}`;
const restLabel = `و{count} ${others(TOTAL - ARABIC.length)}`;
</script>

<template>
	<AvatarGroupExample>
		<div class="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
			<div lang="de">
				<AvatarGroup
					label="Mitwirkende"
					:people="TEAM"
					:max="4"
					:total="20"
					person-label="+{count} weitere Person"
					people-label="+{count} weitere Personen"
					rest-label="und {count} weitere"
					close-label="Schließen"
				/>
			</div>
			<div lang="ar" dir="rtl">
				<AvatarGroup
					label="الفريق"
					:people="ARABIC"
					:max="MAX"
					:total="TOTAL"
					person-label="+{count} شخص آخر"
					:people-label="peopleLabel"
					:rest-label="restLabel"
					close-label="إغلاق"
				/>
			</div>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarGroupExample>
</template>
