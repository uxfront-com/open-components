<script setup lang="ts">
import Button from "~/reference/button/Button.vue";
import EmptyState from "~/reference/empty-state/EmptyState.vue";

import EmptyStatePicture from "./EmptyStatePicture.vue";

/** `::empty-state-languages-example`: German, whose long words wrap, and Arabic, right to left. */
</script>

<template>
	<EmptyStateExample>
		<div class="grid gap-3 sm:grid-cols-2">
			<EmptyState lang="de" heading="Noch keine Benachrichtigungseinstellungen">
				<template #media><EmptyStatePicture name="folder" /></template>
				Lege fest, worüber wir dich informieren.
				<template #actions>
					<Button size="sm">Einstellungen hinzufügen</Button>
					<Button size="sm" variant="ghost">Mehr erfahren</Button>
				</template>
			</EmptyState>
			<EmptyState lang="ar" dir="rtl" heading="لا توجد مشاريع بعد">
				<template #media><EmptyStatePicture name="folder" /></template>
				تجمع المشاريع عمل فريقك في مكان واحد.
				<template #actions>
					<Button size="sm">إضافة مشروع</Button>
					<Button size="sm" variant="ghost">معرفة المزيد</Button>
				</template>
			</EmptyState>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</EmptyStateExample>
</template>
