<script setup lang="ts">
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";
import Link from "~/reference/link/Link.vue";

/** `::chat-message-extras-example`: an attachment, folded reasoning and sources, as plain content. */
</script>

<template>
	<ChatMessageExample>
		<div class="grid gap-4">
			<ChatMessage author="You" side="end" time="10:41">
				<p>Can people read this at arm's length?</p>
				<p class="mt-2">
					<Link href="#attachments-sources-and-reasoning">poster.pdf (240 KB)</Link>
				</p>
			</ChatMessage>
			<ChatMessage author="Claude" time="10:42">
				<details>
					<summary>Reasoning</summary>
					<p class="mt-1">The title is 48pt and the dates are 14pt. Arm's length is about 70cm.</p>
				</details>
				<p class="mt-2">The title, yes. The dates are small, so I'd make them 24pt.</p>
				<p class="mt-3 font-semibold">Sources</p>
				<ul class="list-disc ps-5">
					<li>
						<Link href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">
							Understanding contrast, W3C
						</Link>
					</li>
				</ul>
			</ChatMessage>
		</div>
		<template v-if="$slots.default" #code><slot /></template>
	</ChatMessageExample>
</template>
