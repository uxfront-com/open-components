<script setup lang="ts">
import Input from "~/reference/input/Input.vue";

/** The search form in the Navbar's demos. On your site its `action` is your search page. Here it goes nowhere. */
const { label = "Search the shop" } = defineProps<{ label?: string }>();
</script>

<template>
	<form action="/search" @submit.prevent>
		<Input type="search" name="q" size="sm" :aria-label="label" :placeholder="label" />
	</form>
</template>
