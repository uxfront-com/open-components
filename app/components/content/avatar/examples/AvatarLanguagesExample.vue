<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";

/** `::avatar-languages-example`: initials in several scripts, and an avatar in Arabic, right to left. */
</script>

<template>
	<AvatarExample>
		<div class="flex flex-wrap items-center justify-center gap-4">
			<Avatar lang="zh-Hans" alt="王芳" initials="王芳" size="lg" />
			<Avatar lang="is" alt="Guðrún Jónsdóttir" initials="G" size="lg" />
			<Avatar lang="es" alt="María José Carreño Quiñones" initials="MC" size="lg" />
			<span dir="rtl" lang="ar">
				<Avatar alt="ليلى حداد" initials="ل" status="away" status-label="بعيد" size="lg" />
			</span>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</AvatarExample>
</template>
