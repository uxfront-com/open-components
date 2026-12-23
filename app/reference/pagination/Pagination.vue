<script setup lang="ts">
import { computed, watch } from "vue";
import { announce, prepareAnnouncer } from "../button/announce";
import "./pagination.css";
import PaginationButton from "./PaginationButton.vue";
import PaginationLink from "./PaginationLink.vue";
import { fillPage, paginationRange, wholeNumber } from "./range";

export interface PaginationProps {
  /** How many pages there are. Leave it out when nobody knows, and set `hasNext`. */
  pages?: number;
  /** Whether there's a page after this one. Read only when `pages` is left out. */
  hasNext?: boolean;
  /** Makes every page a link, where `{page}` stands for its number, like "/orders?page={page}". */
  href?: string;
  /** How many pages show on each side of the current one. */
  siblings?: number;
  /** Names the landmark. */
  label?: string;
  previousLabel?: string;
  nextLabel?: string;
  /** Names each page, where `{page}` stands for its number. */
  pageLabel?: string;
  /** Announced after a change in place, with `{page}` and `{pages}` filled in. An empty string announces nothing. */
  changedLabel?: string;
  /** `neutral` follows the color mode. `light` and `dark` are for a surface that's always light or always dark. */
  color?: "neutral" | "light" | "dark";
  variant?: "solid" | "outline" | "soft" | "subtle" | "ghost" | "link";
  size?: "sm" | "md" | "lg";
}

const {
  pages,
  hasNext = false,
  href,
  siblings = 1,
  label = "Pagination",
  previousLabel = "Previous",
  nextLabel = "Next",
  pageLabel = "Page {page}",
  changedLabel = "Page {page}",
  color = "neutral",
  variant = "ghost",
  size = "md",
} = defineProps<PaginationProps>();

/** The current page. It works with or without a binding. */
const page = defineModel<number>("page", { default: 1 });

defineSlots<{
  /** The items of the list, when you draw your own from the two item parts. */
  default?: () => unknown;
}>();

// A list that's still loading can have 0 pages, and a filter can leave the page past the last one.
const last = computed(() => (pages === undefined ? undefined : wholeNumber(pages, 1)));
const current = computed(() => Math.min(wholeNumber(page.value, 1), last.value ?? Number.POSITIVE_INFINITY));

const items = computed(() => [
  {
    key: "previous",
    kind: "previous" as const,
    page: current.value - 1,
    label: previousLabel,
    disabled: current.value === 1,
  },
  ...paginationRange(current.value, last.value, wholeNumber(siblings, 0)).map((entry) => ({
    ...entry,
    label: String(entry.page),
    ariaLabel: fillPage(pageLabel, entry.page, last.value),
    current: entry.page === current.value,
  })),
  {
    key: "next",
    kind: "next" as const,
    page: current.value + 1,
    label: nextLabel,
    disabled: last.value === undefined ? !hasNext : current.value === last.value,
  },
]);

// The page someone asked for with a press, until the page changes. Focus can't tell us that, since
// Safari doesn't focus a button when it's clicked.
let asked: number | undefined;

// It runs before a router's own listener on the root, which may change the page at once. It waits for
// the click to get here, though. In the capture phase, a press that reaches the last page would
// disable Next first, and the Button would then stop the click before your listeners hear it.
function onPress(event: MouseEvent) {
  const control = (event.target as Element).closest<HTMLElement>("a[data-page], button[data-page]");
  if (!control || control.getAttribute("aria-disabled") === "true") {
    return;
  }
  const isLink = control.tagName === "A";
  // These open the link somewhere else, like a new tab, so this page stays as it is.
  if (isLink && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
    return;
  }
  asked = Number(control.dataset.page);
  // A link's new address changes the page, so only a button does it here.
  if (!isLink) {
    page.value = asked;
  }
}

watch(current, (next) => {
  if (next === asked && changedLabel) {
    announce(fillPage(changedLabel, next, last.value));
  }
  // A filter that goes back to page 1 has its own result to announce, so it says nothing here.
  asked = undefined;
});
</script>

<template>
  <!-- The announcer's region has to be in the page before it's needed, and either of these comes before a press. -->
  <nav
    class="pagination"
    :aria-label="label"
    :data-color="color"
    :data-variant="variant"
    :data-size="size"
    @click="onPress"
    @focusin="prepareAnnouncer"
    @pointerdown="prepareAnnouncer"
  >
    <!-- Safari drops the list from the accessibility tree once its bullets are gone, unless it has the role. -->
    <ul data-slot="list" role="list">
      <slot>
        <template v-for="{ key, ...item } in items" :key="key">
          <li v-if="item.kind === 'gap'" data-slot="item" aria-hidden="true">
            <span data-slot="ellipsis">…</span>
          </li>
          <li v-else data-slot="item">
            <PaginationButton v-if="href === undefined" v-bind="item" :kind="item.kind" />
            <PaginationLink v-else v-bind="item" :kind="item.kind" :href="fillPage(href, item.page, last)" />
          </li>
        </template>
      </slot>
    </ul>
  </nav>
</template>
