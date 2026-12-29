<script setup lang="ts">
import { computed, onBeforeUpdate, onMounted, onUpdated, useAttrs, useId, useTemplateRef } from "vue";
import Avatar from "../avatar/Avatar.vue";
import type { AvatarProps } from "../avatar/Avatar.vue";
import Popover from "../popover/Popover.vue";

export interface AvatarGroupPerson {
  /** The person's key, unique in the group, like their ID. */
  value: string;
  /** Names their face, and stands for them in the panel when the group hides them. */
  name: string;
  /** Their photo's address. */
  src?: string;
  /** The same photo at other sizes, as on an `<img>`. */
  srcset?: string;
  /** Shown until the photo loads, and when there's none, like "AL". */
  initials?: string;
  /** Draws a dot on their face, and adds its word to their name. */
  status?: AvatarProps["status"];
  /** The status's word, for other languages. */
  statusLabel?: string;
  /** Makes their face, or their name in the panel, a link. */
  href?: string;
  /** A color of their own, like one your app picks from their name. It never means anything. */
  color?: AvatarProps["color"];
}

export interface AvatarGroupProps {
  /** Everyone in the group, the most relevant first. The group shows the first few and never changes the list. */
  people: Array<AvatarGroupPerson>;
  /** Names the list, like "Team", for screen readers. Or point `aria-labelledby` at a visible heading. */
  label?: string;
  /** How many faces show before the count, at least 1. */
  max?: number;
  /** How many people there really are, when `people` holds only the ones your app has loaded. */
  total?: number;
  /** Makes the count a link to a page with everyone, in place of the button that opens the panel. */
  countHref?: string;
  /** Makes the count plain text, for a group inside a link or beside everyone's names. */
  plain?: boolean;
  /** The count's name and the panel's title for one hidden person. `{count}` stands for the number. */
  personLabel?: string;
  /** The same for several. Keep the "+{count}" people see in it, so voice control users can say it. */
  peopleLabel?: string;
  /** The panel's last line, for the people your app hasn't loaded. */
  restLabel?: string;
  /** The name of the panel's close button. */
  closeLabel?: string;
  /** Every face's size, which the overlap depends on. */
  size?: AvatarProps["size"];
  shape?: AvatarProps["shape"];
  /** The color of every face whose person has none of their own. */
  color?: AvatarProps["color"];
  variant?: AvatarProps["variant"];
}

const {
  people,
  label,
  max = 5,
  total = 0,
  countHref,
  plain = false,
  personLabel = "+{count} more person",
  peopleLabel = "+{count} more people",
  restLabel = "and {count} more",
  closeLabel = "Close",
  size = "md",
  shape = "circle",
  color = "neutral",
  variant = "soft",
} = defineProps<AvatarGroupProps>();

defineSlots<{
  /** Draws one face your way, like in your router's link. Give your Avatar the group's size and shape. */
  person?: (props: { person: AvatarGroupPerson }) => unknown;
}>();

// The name belongs to the list, not to the wrapper around it, so these go to the <ul>
// and everything else, like a class or an id, to the root.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const NAMING = new Set(["aria-label", "aria-labelledby", "aria-describedby"]);
const rootAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !NAMING.has(key))));
const listAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => NAMING.has(key))));

// At least one face, whatever `max` says, since a count with no faces says nothing about who's here.
// `Infinity` shows everyone.
const limit = computed(() => (Number.isFinite(max) ? Math.max(1, Math.floor(max)) : people.length));
const shown = computed(() => people.slice(0, limit.value));
const hidden = computed(() => people.slice(limit.value));
// The people the app knows are there and hasn't loaded, so the group has no names for them.
const rest = computed(() => Math.max(0, total - people.length));
const count = computed(() => hidden.value.length + rest.value);

const fill = (template: string, number: number) => template.replaceAll("{count}", String(number));
// Starts with the "+3" people see, so saying what's on the screen presses it.
const countLabel = computed(() => fill(count.value === 1 ? personLabel : peopleLabel, count.value));

const face = (person: AvatarGroupPerson): AvatarProps => ({
  alt: person.name,
  src: person.src,
  srcset: person.srcset,
  initials: person.initials,
  status: person.status,
  statusLabel: person.statusLabel,
  color: person.color ?? color,
  size,
  shape,
  variant,
});

const root = useTemplateRef<HTMLElement>("root");
const list = useTemplateRef<HTMLElement>("list");
const popoverId = useId();

const CONTROL = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])';
const parts = (slot: string) => [...(root.value?.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`) ?? [])];
const control = (part: HTMLElement | undefined) =>
  (part?.matches(CONTROL) ? part : part?.querySelector<HTMLElement>(CONTROL)) ?? null;

const focused = (target: HTMLElement | null) => {
  target?.focus();
  return !!target && document.activeElement === target;
};

// The last resort, when nothing left can take focus: the list does, for as long as it holds
// it, so it never stops a click or a Tab otherwise.
function focusList(element: HTMLElement) {
  element.setAttribute("tabindex", "-1");
  element.addEventListener("blur", () => element.removeAttribute("tabindex"), { once: true });
  element.focus();
}

// People come and go while someone has focus in the group. This looks where focus is just
// before the group's markup changes, and once more after. Only when it was lost does it move,
// to whatever took that place, so keyboard users never fall back to the top of the page.
let before: { active: HTMLElement; item: number; row: number } | undefined;

onBeforeUpdate(() => {
  const active = document.activeElement as HTMLElement | null;
  const within = (slot: string) => parts(slot).findIndex((part) => part.contains(active));
  before = active && root.value?.contains(active) ? { active, item: within("item"), row: within("row") } : undefined;
});

onUpdated(() => {
  // Focus wasn't here, it never left, or something else took it.
  if (!before || (document.activeElement && document.activeElement !== document.body)) {
    return;
  }
  const { active, item, row } = before;
  // A face that only changed places can lose focus as the browser moves it, and gets it back.
  if (root.value?.contains(active) && focused(active)) {
    return;
  }
  const items = parts("item");
  const rows = parts("row");
  const at = item < 0 ? items.length : item;
  const candidates = [
    ...(row < 0 ? [] : [...rows.slice(row), ...rows.slice(0, row).reverse()]),
    ...items.slice(at),
    ...parts("count"),
    ...items.slice(0, at).reverse(),
  ];
  if (!candidates.some((part) => focused(control(part))) && list.value) {
    focusList(list.value);
  }
});

onMounted(() => {
  if (import.meta.env.DEV && !label && !listAttrs.value["aria-label"] && !listAttrs.value["aria-labelledby"]) {
    console.warn(
      "[AvatarGroup] has no name, so screen readers can't say who its people are: give it a label, or aria-labelledby.",
      root.value,
    );
  }
});
</script>

<template>
  <div ref="root" class="avatar-group" :data-size="size" :data-shape="shape" v-bind="rootAttrs">
    <!-- A real list, so screen readers say who the people are and how many show, like "list,
         Team, 5 items". role="list" keeps it a list in Safari, which drops the role from a
         list without bullets. -->
    <ul ref="list" data-slot="list" role="list" :aria-label="label" v-bind="listAttrs">
      <!-- The first face has the highest level, so it's on top and the markup keeps its order. -->
      <li
        v-for="(person, index) in shown"
        :key="person.value"
        data-slot="item"
        :style="{ '--avatar-group--level': shown.length - index }"
      >
        <slot name="person" :person="person">
          <a v-if="person.href" data-slot="link" :href="person.href"><Avatar v-bind="face(person)" /></a>
          <Avatar v-else v-bind="face(person)" />
        </slot>
      </li>
    </ul>
    <!-- After the list and not in it, so the list counts the faces and the count says how many more. -->
    <template v-if="count > 0">
      <a v-if="countHref" data-slot="count" :href="countHref" :aria-label="countLabel">+{{ count }}</a>
      <!-- An image, since plain text can't take a name. -->
      <span v-else-if="plain" data-slot="count" role="img" :aria-label="countLabel">+{{ count }}</span>
      <template v-else>
        <!-- popovertarget opens the panel on a press, so touch and the keyboard get the names
             too, before any script loads. -->
        <button
          data-slot="count"
          type="button"
          :popovertarget="popoverId"
          aria-haspopup="dialog"
          :aria-label="countLabel"
        >+{{ count }}</button>
        <Popover :id="popoverId" :title="countLabel" :close-label="closeLabel">
          <ul data-slot="rows" role="list">
            <li v-for="person in hidden" :key="person.value" data-slot="row">
              <a v-if="person.href" :href="person.href">{{ person.name }}</a>
              <template v-else>{{ person.name }}</template>
            </li>
            <li v-if="rest" data-slot="rest">{{ fill(restLabel, rest) }}</li>
          </ul>
        </Popover>
      </template>
    </template>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The group's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .avatar-group {
    /* The Avatar's height at the group's size, which the count shares. Set it too if you
       change the avatars' size. */
    --avatar-group--item--size: 2.5rem;
    /* How far each face reaches over the next one. */
    --avatar-group--overlap: 0.625rem;
    /* The space between rows, when the faces wrap. */
    --avatar-group--row-gap: 0.25rem;
    /* The color behind the group, so each face reads as cut out of the one under it. */
    --avatar-group--ring--color: Canvas;
    --avatar-group--ring--width: 2px;
    --avatar-group--count--radius: 999px;
    --avatar-group--count--font-size: 0.875rem;
    /* Opaque, since the last face lies over it. */
    --avatar-group--count--background: color-mix(in srgb, var(--color--neutral) 12%, Canvas);
    --avatar-group--count--color: var(--color--neutral-text);

    /* Keeps the faces' levels to the group, so none covers a menu elsewhere on the page. */
    isolation: isolate;
    display: inline-flex;
    /* With the faces on several rows, the count stays beside the last. */
    align-items: flex-end;
    max-width: 100%;
    vertical-align: middle;
  }

  /* The Avatar's sizes, size for size. The overlap is a quarter of each. */
  .avatar-group[data-size="xs"] {
    --avatar-group--item--size: 1.5rem;
    --avatar-group--overlap: 0.375rem;
    --avatar-group--count--font-size: 0.625rem;
  }
  .avatar-group[data-size="sm"] {
    --avatar-group--item--size: 2rem;
    --avatar-group--overlap: 0.5rem;
    --avatar-group--count--font-size: 0.75rem;
  }
  .avatar-group[data-size="lg"] {
    --avatar-group--item--size: 3rem;
    --avatar-group--overlap: 0.75rem;
    --avatar-group--count--font-size: 1rem;
  }
  .avatar-group[data-size="xl"] {
    --avatar-group--item--size: 4rem;
    --avatar-group--overlap: 1rem;
    --avatar-group--count--font-size: 1.25rem;
  }
  .avatar-group[data-shape="square"] {
    --avatar-group--count--radius: 0.375rem;
  }
  /* An overlap would leave 18px of an `xs` face to press, under the 24px WCAG 2.5.8 asks for.
     One face people can press stops it for the whole group, so the faces stay even. */
  .avatar-group[data-size="xs"]:has(> [data-slot="list"] :is(a, button)) {
    --avatar-group--overlap: 0rem;
  }

  /* Every face steps back over the one before it, the first of each row too. The padding takes
     that step in, so every row starts on the group's edge, in either direction. */
  .avatar-group > [data-slot="list"] {
    display: flex;
    flex-wrap: wrap;
    row-gap: var(--avatar-group--row-gap);
    min-width: 0;
    margin: 0;
    padding: 0;
    padding-inline-start: var(--avatar-group--overlap);
    list-style: none;
    outline: none;
  }
  .avatar-group [data-slot="item"] {
    position: relative;
    z-index: var(--avatar-group--level);
    display: flex;
    margin: 0;
    margin-inline-start: calc(var(--avatar-group--overlap) * -1);
    padding: 0;
  }
  /* The face people point at comes to the front, and the one with focus goes before it, so
     nothing covers its ring. Both are past any level a group reaches. */
  .avatar-group [data-slot="item"]:hover {
    z-index: 10000;
  }
  .avatar-group [data-slot="item"]:focus-within {
    z-index: 10001;
  }

  /* The ring is a border, since forced colors mode keeps borders and drops shadows. It's
     deep, so it reaches an Avatar from the `person` slot too. */
  .avatar-group [data-slot="item"] :deep(.avatar) {
    --avatar--status--ring--color: var(--avatar-group--ring--color);
    border: var(--avatar-group--ring--width) solid var(--avatar-group--ring--color);
    background-clip: padding-box;
  }
  .avatar-group [data-slot="link"] {
    display: flex;
  }

  /* The focus ring follows the face's shape, with the group's ring as the gap between them. */
  .avatar-group [data-slot="item"] :deep(:is(a, button):focus-visible:has(.avatar)) {
    outline: none;
  }
  .avatar-group [data-slot="item"] :deep(:is(a, button):focus-visible .avatar) {
    outline: 2px solid var(--color--focus);
  }
  .avatar-group > [data-slot="list"]:focus-visible {
    border-radius: 0.375rem;
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }

  /* The count, as tall as a face. The last face lies over its start, so it's wider by that
     much, and the part people see and press is never under 24px. */
  .avatar-group > [data-slot="count"] {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-width: calc(var(--avatar-group--item--size) + var(--avatar-group--overlap));
    height: var(--avatar-group--item--size);
    margin: 0;
    margin-inline-start: calc(var(--avatar-group--overlap) * -1);
    padding: 0 0.25rem;
    padding-inline-start: calc(var(--avatar-group--overlap) + 0.25rem);
    border: var(--avatar-group--ring--width) solid var(--avatar-group--ring--color);
    border-radius: var(--avatar-group--count--radius);
    background-color: var(--avatar-group--count--background);
    background-clip: padding-box;
    color: var(--avatar-group--count--color);
    font: inherit;
    font-size: var(--avatar-group--count--font-size);
    font-weight: 500;
    line-height: 1;
    text-decoration: none;
    white-space: nowrap;
    /* Keeps the plus before the number in right-to-left text too. */
    unicode-bidi: plaintext;
  }
  .avatar-group > button[data-slot="count"] {
    cursor: pointer;
  }
  /* Its corners can be pressed too, since a full 24px square doesn't fit in an `xs` circle. */
  .avatar-group > :is(a, button)[data-slot="count"]::after {
    position: absolute;
    inset: calc(var(--avatar-group--ring--width) * -1);
    content: "";
  }
  @media (hover: hover) {
    .avatar-group > :is(a, button)[data-slot="count"]:hover {
      --avatar-group--count--background: color-mix(in srgb, var(--color--neutral) 20%, Canvas);
    }
  }
  .avatar-group > :is(a, button)[data-slot="count"]:active,
  .avatar-group > [data-slot="count"][aria-expanded="true"] {
    --avatar-group--count--background: color-mix(in srgb, var(--color--neutral) 28%, Canvas);
  }
  .avatar-group > [data-slot="count"]:focus-visible {
    z-index: 10001;
    outline: 2px solid var(--color--focus);
  }

  /* The panel's names, one to a line, each tall enough to press. */
  .avatar-group [data-slot="rows"] {
    display: grid;
    gap: 0.25rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .avatar-group :is([data-slot="row"], [data-slot="rest"]) {
    min-width: 0;
    margin: 0;
    padding: 0;
    line-height: 1.5rem;
  }
  .avatar-group [data-slot="row"] > a {
    display: inline-block;
    max-width: 100%;
    min-width: 1.5rem;
    border-radius: 0.125rem;
    color: var(--color--primary-text);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .avatar-group [data-slot="row"] > a:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 0;
  }

  /* Forced colors mode drops the backgrounds, so the ring takes the text's color and marks
     the edge of each face and of the count. */
  @media (forced-colors: active) {
    .avatar-group {
      --avatar-group--ring--color: CanvasText;
    }
    .avatar-group [data-slot="item"] :deep(.avatar) {
      --avatar--status--ring--color: Canvas;
    }
  }
}
</style>
