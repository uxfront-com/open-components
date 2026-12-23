<script setup lang="ts">
import Link from "~/reference/link/Link.vue";

/** `::link-new-tab-example`: a link that opens in a new tab, and one that says so in German. */
</script>

<template>
	<LinkExample>
		<div class="flex flex-col gap-3">
			<p>
				Check the <Link label="tax rates by country" href="#tax-rates" target="_blank" /> while you
				fill in the form.
			</p>
			<p lang="de">
				Prüfen Sie die
				<Link
					label="Steuersätze nach Land"
					href="#steuersaetze"
					target="_blank"
					new-tab-label="(öffnet in neuem Tab)"
				/>, während Sie das Formular ausfüllen.
			</p>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</LinkExample>
</template>
