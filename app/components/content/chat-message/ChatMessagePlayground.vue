<script setup lang="ts">
import Avatar from "~/reference/avatar/Avatar.vue";
import Button from "~/reference/button/Button.vue";
import ChatMessage from "~/reference/chat-message/ChatMessage.vue";
import type { ChatMessageProps } from "~/reference/chat-message/ChatMessage.vue";

import "~/reference/button/tokens.css";

/**
 * Pick a side, a size, a status and the parts it has, and see the reference Chat Message and its
 * code, in the framework picked in the Framework select. Announce makes a new one, by its key, so
 * it's heard as it would be when it arrives, and picking a status after that says the change.
 *
 * ```md
 * ::chat-message-playground
 * ::
 * ```
 */
const AUTHOR = "Claude";
const TIME = "10:42";
const DATETIME = "2026-12-29T10:42";
const TEXT = "The report is in your inbox.";
const COPY = `Copy ${AUTHOR}'s message from ${TIME}`;
const NONE = "None";
const STATUS_WORDS = {
	waiting: "Waiting for a reply",
	streaming: "Replying",
	stopped: "Stopped",
	failed: "Failed",
};

const sides: Array<NonNullable<ChatMessageProps["side"]>> = ["start", "end"];
const sizes: Array<NonNullable<ChatMessageProps["size"]>> = ["sm", "md", "lg"];
const statuses: Array<NonNullable<ChatMessageProps["status"]>> = [
	"waiting",
	"streaming",
	"done",
	"stopped",
	"failed",
];
const announces = [NONE, "status", "message"];
const directions: Array<NonNullable<ChatMessageProps["dir"]>> = ["auto", "ltr", "rtl"];
const levels = ["2", "3", "4", "5", "6"];

const side = ref<NonNullable<ChatMessageProps["side"]>>("start");
const size = ref<NonNullable<ChatMessageProps["size"]>>("md");
const status = ref<NonNullable<ChatMessageProps["status"]>>("done");
const announce = ref(NONE);
const direction = ref<NonNullable<ChatMessageProps["dir"]>>("auto");
const level = ref("3");
const time = ref(true);
const edited = ref(false);
const continued = ref(false);
const avatar = ref(true);
const actions = ref(true);

const headingLevel = computed(() => Number(level.value) as ChatMessageProps["headingLevel"]);
const announced = computed(() =>
	announce.value === NONE ? undefined : (announce.value as ChatMessageProps["announce"]),
);
// The Avatar one step below the message's size, so its middle meets the first line.
const AVATARS = { sm: "xs", md: "sm", lg: "md" } as const;

const { current } = useFramework();
const framework = computed(() => current.value?.value ?? "react");

// Highlighted the way the page's own examples for each framework are.
const LANGUAGES = new Map<string, string>(
	Object.entries({
		react: "tsx",
		vue: "vue",
		svelte: "svelte",
		angular: "angular-html",
		solid: "tsx",
		astro: "astro",
		vanilla: "html",
	}),
);

// How each framework fills a named slot from inside the tags. React and Solid use a prop.
const picture = computed(() => `size="${AVATARS[size.value]}" initials="C"`);
const avatarSlot = computed(() =>
	new Map<string, string>(
		Object.entries({
			vue: `<template #avatar><Avatar ${picture.value} /></template>`,
			svelte: `{#snippet avatar()}<Avatar ${picture.value} />{/snippet}`,
			angular: `<span appAvatar avatar ${picture.value}></span>`,
			astro: `<Avatar slot="avatar" ${picture.value} />`,
		}),
	).get(framework.value),
);
const button = `aria-label="${COPY}"`;
const ACTIONS = new Map<string, string>(
	Object.entries({
		vue: `<template #actions><Button ${button}>Copy</Button></template>`,
		svelte: `{#snippet actions()}<Button ${button}>Copy</Button>{/snippet}`,
		angular: `<button appButton actions ${button}>Copy</button>`,
		astro: `<Button slot="actions" ${button}>Copy</Button>`,
	}),
);

const vanillaCode = () => {
	const heading = `h${level.value}`;
	const attributes = [
		'class="chat-message" tabindex="-1"',
		`aria-labelledby="m1-author${time.value ? " m1-time" : ""}"`,
		`data-status="${status.value}" data-side="${side.value}" data-size="${size.value}"`,
		continued.value && "data-continued",
	];
	return [
		announced.value && "<!-- Your script says it, with announce() from your announce.js. -->",
		`<article ${attributes.filter(Boolean).join(" ")}>`,
		avatar.value && '  <div data-slot="avatar" aria-hidden="true">…</div>',
		'  <div data-slot="body">',
		'    <div data-slot="header">',
		`      <${heading} id="m1-author" data-slot="author">${AUTHOR}</${heading}>`,
		time.value && `      <time id="m1-time" data-slot="time" datetime="${DATETIME}">${TIME}</time>`,
		edited.value && '      <span data-slot="edited">Edited</span>',
		"    </div>",
		status.value !== "waiting" &&
			`    <div data-slot="content" dir="${direction.value}">${TEXT}</div>`,
		status.value !== "done" && `    <div data-slot="status">${STATUS_WORDS[status.value]}</div>`,
		actions.value &&
			`    <div data-slot="actions"><button class="button" type="button" ${button}>Copy</button></div>`,
		"  </div>",
		"</article>",
	]
		.filter(Boolean)
		.join("\n");
};

// The level, the way each framework binds a number.
const boundLevel = computed(() => {
	if (framework.value === "vue") {
		return `:heading-level="${level.value}"`;
	}
	return framework.value === "angular"
		? `[headingLevel]="${level.value}"`
		: `headingLevel={${level.value}}`;
});

// The message, with only the props that differ from the defaults, the way you'd write it in each framework.
const code = computed(() => {
	const fw = framework.value;
	if (fw === "vanilla") {
		return vanillaCode();
	}
	const jsx = fw === "react" || fw === "solid";
	const [tag, end] =
		fw === "angular"
			? ["<article appChatMessage", "</article>"]
			: ["<ChatMessage", "</ChatMessage>"];
	const props = [
		`author="${AUTHOR}"`,
		level.value !== "3" && boundLevel.value,
		continued.value && "continued",
		time.value && `time="${TIME}" datetime="${DATETIME}"`,
		edited.value && "edited",
		status.value !== "done" && `status="${status.value}"`,
		announced.value && `announce="${announced.value}"`,
		direction.value !== "auto" && `dir="${direction.value}"`,
		side.value !== "start" && `side="${side.value}"`,
		size.value !== "md" && `size="${size.value}"`,
		jsx && avatar.value && `avatar={<Avatar ${picture.value} />}`,
		jsx && actions.value && `actions={<Button ${button}>Copy</Button>}`,
	].filter(Boolean);
	const children = [
		!jsx && avatar.value && avatarSlot.value,
		TEXT,
		!jsx && actions.value && ACTIONS.get(fw),
	].filter(Boolean);
	return [
		tag,
		...props.map((prop) => `  ${prop}`),
		">",
		...children.map((child) => `  ${child}`),
		end,
	].join("\n");
});
</script>

<template>
	<div
		class="chat-message-playground not-prose my-5 overflow-hidden rounded-md border border-muted"
	>
		<div class="grid grid-cols-2 items-end gap-3 border-b border-muted p-4 sm:grid-cols-3">
			<UFormField label="Side" size="sm">
				<USelect v-model="side" :items="sides" class="w-full" />
			</UFormField>
			<UFormField label="Size" size="sm">
				<USelect v-model="size" :items="sizes" class="w-full" />
			</UFormField>
			<UFormField label="Status" size="sm">
				<USelect v-model="status" :items="statuses" class="w-full" />
			</UFormField>
			<UFormField label="Announce" size="sm">
				<USelect v-model="announce" :items="announces" class="w-full" />
			</UFormField>
			<UFormField label="Heading level" size="sm">
				<USelect v-model="level" :items="levels" class="w-full" />
			</UFormField>
			<UFormField label="Direction" size="sm">
				<USelect v-model="direction" :items="directions" class="w-full" />
			</UFormField>
			<USwitch v-model="avatar" label="Avatar" size="sm" />
			<USwitch v-model="time" label="Time" size="sm" />
			<USwitch v-model="edited" label="Edited" size="sm" />
			<USwitch v-model="continued" label="Continued" size="sm" />
			<USwitch v-model="actions" label="Action" size="sm" />
		</div>

		<div class="grid min-h-40 items-center p-4">
			<ChatMessage
				:key="announce"
				:author="AUTHOR"
				:heading-level="headingLevel"
				:continued="continued"
				:time="time ? TIME : undefined"
				:datetime="DATETIME"
				:edited="edited"
				:status="status"
				:announce="announced"
				:dir="direction"
				:side="side"
				:size="size"
			>
				<template v-if="avatar" #avatar><Avatar :size="AVATARS[size]" initials="C" /></template>
				{{ TEXT }}
				<template v-if="actions" #actions>
					<Button size="xs" variant="ghost" :aria-label="COPY">Copy</Button>
				</template>
			</ChatMessage>
		</div>

		<ProsePre
			:code="code"
			:language="LANGUAGES.get(framework)"
			:ui="{ root: 'my-0' }"
			class="rounded-none border-0 border-t border-muted"
			>{{ code }}</ProsePre
		>
	</div>
</template>

<style>
/* The reference tokens use light-dark(), which follows color-scheme: follow the docs' color mode. */
.chat-message-playground {
	color-scheme: light;
}
.dark .chat-message-playground {
	color-scheme: dark;
}
</style>
