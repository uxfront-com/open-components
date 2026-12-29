<script setup lang="ts">
import Alert from "~/reference/alert/Alert.vue";
import Button from "~/reference/button/Button.vue";
import Field from "~/reference/field/Field.vue";
import Input from "~/reference/input/Input.vue";

import "~/reference/button/tokens.css";

/**
 * The parts of a form, numbered on a picture of one after a failed submit. A real one would
 * take focus as the page opens, so this draws its parts. The list the numbers point to is the
 * default slot, so the page's markdown keeps it:
 *
 * ```md
 * ::form-anatomy
 * 1. **Form** — The `<form>`.
 * 2. **Summary** — An Alert.
 * ::
 * ```
 */
</script>

<template>
	<figure class="form-anatomy not-prose my-5 overflow-hidden rounded-md border border-muted">
		<!-- A picture of the list below it, so it's inert and hidden from assistive technologies. -->
		<div class="anatomy-page" inert aria-hidden="true">
			<div class="anatomy-part anatomy-form">
				<span class="anatomy-marker">1</span>
				<div class="anatomy-part">
					<span class="anatomy-marker">2</span>
					<Alert type="error">
						<p class="anatomy-part anatomy-heading">
							There's a problem<span class="anatomy-marker anatomy-marker-end">3</span>
						</p>
						<ul class="anatomy-part anatomy-errors">
							<li>This event is full</li>
							<li><u>Enter an email address, like name@example.com</u></li>
							<span class="anatomy-marker anatomy-marker-end">4</span>
						</ul>
					</Alert>
				</div>
				<div class="anatomy-part anatomy-fields">
					<span class="anatomy-marker">5</span>
					<Field id="anatomy-name" label="Name">
						<Input value="Ada" />
					</Field>
					<Field
						id="anatomy-email"
						label="Email address"
						error="Enter an email address, like name@example.com"
					>
						<Input value="ada@" />
					</Field>
					<Button color="primary">Send invitation</Button>
				</div>
				<p class="anatomy-part anatomy-status">
					<span class="anatomy-marker">6</span>Invitation sent
				</p>
			</div>
		</div>
		<figcaption class="anatomy-parts border-t border-muted p-4 text-sm">
			<slot />
		</figcaption>
	</figure>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.form-anatomy {
	color-scheme: light;
}
.dark .form-anatomy {
	color-scheme: dark;
}
</style>

<style scoped>
.anatomy-marker,
.anatomy-parts :deep(li)::before {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	width: 1.25rem;
	height: 1.25rem;
	border-radius: 999px;
	background: var(--ui-bg-inverted);
	color: var(--ui-bg);
	font-size: 0.6875rem;
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	line-height: 1;
}

.anatomy-page {
	display: flex;
	justify-content: center;
	padding: 2rem 1.5rem;
	color: var(--color--neutral-text);
	font-size: 0.875rem;
	line-height: 1.5;
}
.anatomy-form {
	display: grid;
	gap: 1.5rem;
	box-sizing: border-box;
	width: min(26rem, 100%);
	padding: 1.25rem;
}
.anatomy-heading {
	margin: 0;
	font-weight: 600;
}
.anatomy-errors {
	margin: 0.25rem 0 0;
	padding-inline-start: 1.25rem;
	list-style: disc;
}
.anatomy-fields,
.anatomy-status {
	padding: 0.75rem;
}
.anatomy-fields {
	display: grid;
	justify-items: start;
	gap: 1.5rem;
}
.anatomy-fields :deep(.field) {
	width: 100%;
}
.anatomy-status {
	margin: 0;
}

/* Each part is outlined, with its number on its top corner. */
.anatomy-part {
	position: relative;
	outline: 1px dashed color-mix(in srgb, currentColor 70%, transparent);
	outline-offset: 2px;
}
.anatomy-marker {
	position: absolute;
	top: -0.625rem;
	left: -0.875rem;
}
.anatomy-marker-end {
	right: -0.625rem;
	left: auto;
}

/* The list from the markdown, numbered with the same markers: three parts down
   each column. */
.anatomy-parts :deep(ol) {
	display: grid;
	gap: 0.5rem 1.5rem;
	margin: 0;
	padding: 0;
	list-style: none;
	counter-reset: part;
}
@media (min-width: 40rem) {
	.anatomy-parts :deep(ol) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-template-rows: repeat(3, auto);
		grid-auto-flow: column;
	}
}
.anatomy-parts :deep(li) {
	position: relative;
	margin: 0;
	padding-left: 2rem;
	color: var(--ui-text-muted);
	line-height: 1.25rem;
	counter-increment: part;
}
.anatomy-parts :deep(li)::before {
	content: counter(part);
	position: absolute;
	top: 0;
	left: 0;
}
.anatomy-parts :deep(strong) {
	color: var(--ui-text-highlighted);
	font-weight: 600;
}
/* Small enough to keep the lines evenly spaced. */
.anatomy-parts :deep(code) {
	padding: 0 0.25rem;
	font-size: 0.75rem;
	line-height: 1rem;
}
</style>
