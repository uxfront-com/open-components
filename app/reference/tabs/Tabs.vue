<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef, watchEffect } from "vue";
import "./tabs.css";

export interface TabItem {
  /** The tab's key, unique in its list. It ends the panel's ID, so it's part of every link to it. */
  value: string;
  /** The tab's text, a word or two, which also names its panel. */
  label: string;
  /** Keeps the tab in its place, where the arrow keys still reach it, but nobody can open it. */
  disabled?: boolean;
}

export interface TabsProps {
  /**
   * What every ID starts with, so a panel is always at `#<id>-<value>`. It's required, since a
   * generated one could change between two renders and break the links people shared.
   */
  id: string;
  /** The tabs, in order, each with a panel of its own. */
  tabs: Array<TabItem>;
  /** Names the list, like "Account", for screen readers. Or point `aria-labelledby` at a visible heading. */
  label?: string;
  /** Where the tabs sit: in a row above the panel, or in a column beside it, with Up and Down in place of Left and Right. */
  orientation?: "horizontal" | "vertical";
  /** Whether the arrow keys open a tab as they reach it, or wait for `Enter` or `Space`, for panels that take time to load. */
  activation?: "automatic" | "manual";
  size?: "sm" | "md" | "lg";
}

const {
  id,
  tabs,
  label,
  orientation = "horizontal",
  activation = "automatic",
  size = "md",
} = defineProps<TabsProps>();

/** The open tab's value, which `v-model` binds. Without it, the Tabs keeps its own, starting on the first enabled tab. */
const model = defineModel<string>();

defineSlots<{
  /** A panel's content. It stays in the page while the panel is closed, so it keeps its state. */
  panel?: (props: { tab: TabItem }) => unknown;
  /** What a tab says, when it's more than its label, like a count after it. Never a button or a link. */
  tab?: (props: { tab: TabItem }) => unknown;
  /** An icon before a tab's label, hidden from assistive technologies. */
  leading?: (props: { tab: TabItem }) => unknown;
}>();

// The name belongs to the list, not to the wrapper around it, so these go to the tablist
// and everything else, like a class or a listener, to the root.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const NAMING = new Set(["aria-label", "aria-labelledby", "aria-describedby"]);
const pick = (naming: boolean) => Object.fromEntries(Object.entries(attrs).filter(([key]) => NAMING.has(key) === naming));
const rootAttrs = computed(() => pick(false));
const listAttrs = computed(() => pick(true));

const panelId = (tab: TabItem) => `${id}-${tab.value}`;
const tabId = (tab: TabItem) => `${id}-tab-${tab.value}`;

const find = (value: string | undefined) => tabs.find((tab) => tab.value === value);

// One tab is always open: the one `model` names, or else the first people can open.
const opened = computed(() => (find(model.value) ?? tabs.find((tab) => !tab.disabled) ?? tabs[0])?.value);

// People, links and find in page open a tab through here, and none of them opens a disabled
// one. Only `model` does. Opening the open tab again changes nothing, so it reports nothing.
function open(tab: TabItem) {
  if (!tab.disabled && tab.value !== opened.value) {
    model.value = tab.value;
  }
}

const list = useTemplateRef<HTMLElement>("list");
const panels = useTemplateRef<HTMLElement>("panels");

// The arrow keys, the single tab stop and hiding closed panels all need the script, so none
// of them is in the server's markup, where every tab is a link people can reach and follow.
const ready = ref(false);

// The list is one tab stop: the tab with focus, which in `manual` can be a closed one, or
// else the open tab.
const focused = ref<string>();
const stop = computed(() => (find(focused.value) ? focused.value : opened.value));
const isTabStop = (tab: TabItem) => (ready.value ? tab.value === stop.value : !tab.disabled);

// "until-found" hides a closed panel, and lets find in page and links still open it. Nothing
// but `model` opens a disabled tab, so its panel is plainly hidden.
function hiddenFor(tab: TabItem) {
  if (!ready.value || tab.value === opened.value) {
    return undefined;
  }
  return tab.disabled ? "" : "until-found";
}

const hasModifier = (event: KeyboardEvent | MouseEvent) => event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;

// Enter on a link is a click too. A press with a modifier is the browser's, like Ctrl and a
// click, which opens the panel's link in a new browser tab.
function onClick(event: MouseEvent, tab: TabItem) {
  if (hasModifier(event)) {
    return;
  }
  // Not followed, so trying four tabs doesn't take four presses of Back to undo.
  event.preventDefault();
  open(tab);
}

// The tab a key goes to, or none. The arrows wrap, and follow what people see, so Left goes
// to the next tab where the page reads right to left.
function destination(key: string, index: number) {
  const rtl = !!list.value && getComputedStyle(list.value).direction === "rtl";
  const [previous, next] =
    orientation === "vertical" ? ["ArrowUp", "ArrowDown"] : rtl ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
  const moves = new Map([
    [previous, (index - 1 + tabs.length) % tabs.length],
    [next, (index + 1) % tabs.length],
    ["Home", 0],
    ["End", tabs.length - 1],
  ]);
  return moves.get(key);
}

function onKeydown(event: KeyboardEvent, tab: TabItem, index: number) {
  if (hasModifier(event)) {
    return;
  }
  // A link does nothing on Space, and the page would scroll.
  if (event.key === " ") {
    event.preventDefault();
    open(tab);
    return;
  }
  const to = destination(event.key, index);
  const target = to === undefined ? undefined : tabs[to];
  if (to === undefined || !target) {
    return;
  }
  event.preventDefault();
  (list.value?.children[to] as HTMLElement | undefined)?.focus();
  if (activation === "automatic") {
    open(target);
  }
}

// What the address points at, looked up as it's written, then decoded, the way the browser
// does. One that can't be decoded, like `#50%`, points at nothing. A router can empty the
// address while the page starts, and `:target` is still where the browser went.
function linked() {
  const hash = location.hash.slice(1);
  if (!hash) {
    return document.querySelector(":target");
  }
  const exact = document.getElementById(hash);
  if (exact) {
    return exact;
  }
  try {
    return document.getElementById(decodeURIComponent(hash));
  } catch {
    return null;
  }
}

// A link to a panel, or to anything inside one, opens its tab.
function openLinked() {
  const target = linked();
  const index = [...(panels.value?.children ?? [])].findIndex((item) => item.contains(target));
  const tab = target ? tabs[index] : undefined;
  if (tab) {
    open(tab);
  }
}

onMounted(() => {
  openLinked();
  ready.value = true;
  window.addEventListener("hashchange", openLinked);

  if (import.meta.env.DEV) {
    watchEffect(() => {
      if (!label && !listAttrs.value["aria-label"] && !listAttrs.value["aria-labelledby"]) {
        console.warn("[Tabs] has a list with no name, so screen readers can't say what its tabs are for: give it a label, or aria-labelledby.", list.value);
      }
      const values = tabs.map((tab) => tab.value);
      for (const value of new Set(values.filter((other, index) => values.indexOf(other) !== index))) {
        console.warn(`[Tabs] has more than one tab with the value "${value}": give each one its own, since IDs are made from it.`, list.value);
      }
      for (const part of [id, ...values]) {
        if (!part || /\s/.test(part)) {
          console.warn(`[Tabs] can't make an ID from "${part}": use an id and values with at least one character and no spaces.`, list.value);
        }
      }
      if (model.value !== undefined && tabs.length > 0 && !find(model.value)) {
        console.warn(`[Tabs] has no tab with the value "${model.value}", so it opened the first one it could.`, list.value);
      }
    });
  }
});

onBeforeUnmount(() => window.removeEventListener("hashchange", openLinked));
</script>

<template>
  <div class="tabs" v-bind="rootAttrs" :data-orientation="orientation" :data-activation="activation" :data-size="size">
    <!-- Each tab is a link to its panel, so it opens before the script runs, and people can
         copy it. role="tab" replaces the link's role, so screen readers still say "tab". -->
    <div
      ref="list"
      data-slot="list"
      role="tablist"
      :aria-label="label"
      :aria-orientation="orientation === 'vertical' ? 'vertical' : undefined"
      v-bind="listAttrs"
    >
      <a
        v-for="(tab, index) in tabs"
        :id="tabId(tab)"
        :key="tab.value"
        data-slot="tab"
        role="tab"
        :href="tab.disabled ? undefined : `#${panelId(tab)}`"
        :aria-controls="panelId(tab)"
        :aria-selected="tab.value === opened"
        :aria-disabled="tab.disabled || undefined"
        :tabindex="isTabStop(tab) ? 0 : -1"
        @click="onClick($event, tab)"
        @keydown="onKeydown($event, tab, index)"
        @focus="focused = tab.value"
        @blur="focused = undefined"
      >
        <span v-if="$slots.leading" data-slot="leading" aria-hidden="true"><slot name="leading" :tab="tab" /></span>
        <slot name="tab" :tab="tab">{{ tab.label }}</slot>
      </a>
    </div>

    <!-- hidden goes on the item around a panel, never on the panel: an until-found element
         stays in the tab order and the accessibility tree, and only what's in it goes. -->
    <div ref="panels" data-slot="panels">
      <div
        v-for="tab in tabs"
        :key="tab.value"
        data-slot="item"
        :data-state="tab.value === opened ? 'open' : 'closed'"
        :hidden.attr="hiddenFor(tab)"
        @beforematch="open(tab)"
      >
        <div :id="panelId(tab)" data-slot="panel" role="tabpanel" :aria-labelledby="tabId(tab)" tabindex="0">
          <slot name="panel" :tab="tab" />
        </div>
      </div>
    </div>
  </div>
</template>
