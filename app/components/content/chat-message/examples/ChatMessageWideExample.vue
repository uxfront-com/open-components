<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";

/**
 * `::chat-message-wide-example`: a 200-character word, code, a table and a picture, all wider than
 * a phone. The code and the table scroll in their own box, which has a name and is a tab stop.
 */
const LONG = "https://example.com/".padEnd(200, "reports-and-numbers-");
const CODE = `export const total = orders.filter((order) => order.status === "paid").reduce((sum, order) => sum + order.amount, 0);`;
const COLUMNS = ["Region", "January", "February", "March", "April", "May", "June"];
const ROWS = [
	["North America", "$12,400", "$13,100", "$12,900", "$14,200", "$15,000", "$15,800"],
	["Europe", "$9,800", "$10,200", "$11,000", "$10,700", "$11,900", "$12,300"],
];
</script>

<template>
	<ChatMessageExample>
		<ChatMessage author="Claude">
			<template #avatar><Avatar size="sm" initials="C" /></template>
			<p>The numbers are from {{ LONG }}</p>
			<pre
				class="chat-message-wide-box"
				tabindex="0"
				role="region"
				aria-label="Code that adds up the paid orders"
			><code>{{ CODE }}</code></pre>
			<div class="chat-message-wide-box" tabindex="0" role="region" aria-label="Sales by region">
				<table>
					<thead>
						<tr>
							<th v-for="column in COLUMNS" :key="column" scope="col">{{ column }}</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="[region, ...sales] in ROWS" :key="region">
							<th scope="row">{{ region }}</th>
							<td v-for="(amount, index) in sales" :key="index">{{ amount }}</td>
						</tr>
					</tbody>
				</table>
			</div>
			<svg
				class="chat-message-wide-picture"
				role="img"
				aria-label="A line chart of sales that climbs from January to June"
				width="1200"
				viewBox="0 0 1200 300"
				fill="none"
				stroke="currentColor"
			>
				<path stroke-width="4" d="M20 280H1180M20 20V280" />
				<path stroke-width="10" d="M40 240 260 210 480 218 700 150 920 110 1160 50" />
			</svg>
		</ChatMessage>
		<template v-if="$slots.default" #code><slot /></template>
	</ChatMessageExample>
</template>

<style>
.chat-message-wide-box {
	margin-block: 0.75rem;
	padding: 0.625rem;
	border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	border-radius: 0.375rem;
	font-size: 0.8125rem;
}
.chat-message-wide-box :is(th, td) {
	padding: 0.25rem 0.75rem;
	text-align: start;
	white-space: nowrap;
}
.chat-message-wide-picture {
	display: block;
}
</style>
