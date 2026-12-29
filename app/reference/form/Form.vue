<script lang="ts">
/** Something to fix, on one control or on the whole form. */
export interface FormError {
  /** The control's `name`. Leave it out for an error about the whole form, like "This event is full". */
  name?: string;
  /** The control's `id`, where it differs from its `name`. The summary links to it. */
  id?: string;
  /** What's wrong and how to fix it, in the same words as the field's own error. */
  message: string;
}

export interface FormProps {
  /** The space between the fields. */
  size?: "sm" | "md" | "lg";
  /** A submit is on its way. Another one is dropped until it's `false` again. Set it in every form that sends in the background. */
  loading?: boolean;
  /** What happened, for a submit that leaves people on the page, like "Invitation sent". Screen readers say it. */
  status?: string;
  /** Lists the errors at the top after a failed submit. Turn it off for a form of one or two fields. */
  summary?: boolean;
  /** The summary's heading. Without a summary, the status message says it after a failed submit. */
  heading?: string;
  /** The heading's level, which fits the page around the form. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The word screen readers hear before the heading, in your language. */
  errorLabel?: string;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import Alert from "../alert/Alert.vue";
import { controlFor, firstWrong, nameAt, namesIn, reach, valueOf } from "./controls";

const {
  size = "md",
  loading = false,
  status,
  summary = true,
  heading = "There's a problem",
  headingLevel = 2,
  errorLabel = "Error",
} = defineProps<FormProps>();

/** Everything that's wrong right now, in the fields' order, which `v-model:errors` binds. The app fills it in, and the Form takes out what no longer applies. */
const errors = defineModel<Array<FormError>>("errors", { default: () => [] });

const emit = defineEmits<{
  /** People left a control they changed, or changed one that has an error, so it's time to check it. */
  check: [name: string];
}>();

defineSlots<{
  /** The fields and the buttons. */
  default?: () => unknown;
}>();

// How long a submit the browser sends itself holds off the next one, in milliseconds. The page
// that's on its way gives no other sign, and a download never leaves this one.
const NATIVE_LOCK = 1000;

const form = useTemplateRef<HTMLFormElement>("form");
const summaryBox = () => form.value?.querySelector<HTMLElement>(':scope > [data-slot="summary"]') ?? undefined;

const namesOf = (list: Array<FormError>) => list.flatMap((error) => error.name || []);

// The controls the last submit found wrong, until each is fixed. A page that arrives with errors
// starts from those. It's a list, and not one "it failed" flag, or an error on leaving a field
// would join the summary, or bring it back.
const listed = ref(namesOf(errors.value));
// From a submit until its answer, so each failed submit brings a new alert, which is heard again.
const waiting = ref(false);
// Whether a submit is still on its way, so the next one is dropped.
let locked = false;
// Whether people have yet to read the summary. Its alert goes after that, or it would speak at each fix.
const unread = ref(true);

const shown = computed(() =>
  waiting.value ? [] : errors.value.filter((error) => !error.name || listed.value.includes(error.name)),
);
// An error about the whole form has no field to show it, so it always brings up the summary.
const hasSummary = computed(() => shown.value.length > 0 && (summary || shown.value.some((error) => !error.name)));
const message = computed(() => (shown.value.length && !hasSummary.value ? heading : status));

watch(hasSummary, () => (unread.value = true));
watch(
  () => namesOf(errors.value),
  (names) => {
    listed.value = listed.value.filter((name) => names.includes(name));
    if (!locked) {
      waiting.value = false;
    }
  },
);

/* Submitting */

// It's on the window, in the capture phase, so it runs before every other listener, and a
// submit that's dropped is never heard.
function onSubmit(event: SubmitEvent) {
  if (event.target !== form.value) {
    return;
  }
  if (locked || loading) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  hold();
  // The submit checks every control, so people have to change this one again before it's checked.
  restartVisit();
  // Once every listener has had its say.
  setTimeout(() => {
    if (event.defaultPrevented) {
      settle();
    } else {
      setTimeout(() => (locked = false), NATIVE_LOCK);
    }
  });
}

function hold() {
  locked = true;
  waiting.value = true;
}

/** Takes the app's answer to a submit, once it has one: its listener returned, and it isn't loading. */
async function settle() {
  await nextTask();
  if (!locked || loading || !form.value) {
    return;
  }
  locked = false;
  waiting.value = false;
  listed.value = namesOf(errors.value);
  if (visit && !visit.changed) {
    // The app may have emptied it, like a password that's refused.
    restartVisit();
  }
  if (errors.value.length) {
    // The errors have to be in the page before focus moves, so screen readers read them.
    await nextTick();
    focusProblem();
    warnAboutErrors();
  }
}

// A task of its own, and then the render it brings.
async function nextTask() {
  await new Promise((resolve) => {
    setTimeout(resolve);
  });
  await nextTick();
}

watch(
  () => loading,
  (value) => (value ? hold() : settle()),
);

// While the Form moves focus itself, people haven't left the control they're in.
let moving = false;

function focusProblem() {
  const box = summaryBox();
  const control = form.value && firstWrong(form.value, errors.value);
  moving = true;
  if (box) {
    box.focus();
  } else if (control) {
    reach(control);
  }
  moving = false;
}

function onLink(event: MouseEvent, error: FormError) {
  const control = form.value && controlFor(form.value, error);
  // Without a control, the link goes where its address says.
  if (control) {
    event.preventDefault();
    reach(control);
  }
}

/* Checking */

interface Visit {
  name: string;
  value: string;
  /** Whether people changed it since then. */
  changed: boolean;
}
// The control people are in, and what it held as they reached it or last sent the form.
let visit: Visit | undefined;
let pressed = false;
let leftWhilePressed: Visit | undefined;

function onFocusin(event: FocusEvent) {
  startVisit(event.target);
}

function startVisit(target: EventTarget | null) {
  const name = form.value ? nameAt(form.value, target) : undefined;
  if (form.value && name !== visit?.name) {
    visit = name === undefined ? undefined : { name, value: valueOf(form.value, name), changed: false };
  }
}

function restartVisit() {
  if (form.value && visit) {
    visit.value = valueOf(form.value, visit.name);
    visit.changed = false;
  }
}

function onFocusout(event: FocusEvent) {
  const next = event.relatedTarget as Node | null;
  const box = summaryBox();
  if (box?.contains(event.target as Node) && !box.contains(next)) {
    unread.value = false;
  }
  // Going to another window isn't leaving the control.
  if (!form.value || !visit || (!next && !document.hasFocus()) || nameAt(form.value, next) === visit.name) {
    return;
  }
  const left = visit;
  visit = undefined;
  if (moving) {
    return;
  }
  if (pressed) {
    // An error that shows between a press and its release would move the button under the pointer.
    leftWhilePressed = left;
  } else {
    setTimeout(() => leave(left));
  }
}

function onPointerdown() {
  pressed = true;
}

function onPointerup() {
  pressed = false;
  // After the click, and the submit it may bring, which checks everything anyway.
  setTimeout(() => {
    const left = leftWhilePressed;
    leftWhilePressed = undefined;
    if (left) {
      leave(left);
    }
  });
}

function leave({ name, value }: Visit) {
  if (visit?.name === name) {
    // They're back in it already, so it's one visit.
    visit.value = value;
    return;
  }
  if (form.value && !locked && !loading && namesIn(form.value).has(name) && valueOf(form.value, name) !== value) {
    emit("check", name);
  }
}

async function onChange(event: Event) {
  // A browser fires `change` as focus moves, and here it's the Form that moved it.
  if (moving) {
    return;
  }
  unread.value = false;
  const name = form.value ? nameAt(form.value, event.target) : undefined;
  // Its `change` can be the last thing that happens in a visit, so this keeps hold of the visit.
  const current = visit?.name === name ? visit : undefined;
  if (current) {
    current.changed = true;
  }
  if (name === undefined || !namesOf(errors.value).includes(name)) {
    return;
  }
  // The app's own state, and a control that draws its value from it, come first.
  await nextTick();
  if (!form.value) {
    return;
  }
  if (current) {
    const value = valueOf(form.value, name);
    if (value === current.value) {
      // Its `change`, right after an `input` that was checked already.
      return;
    }
    current.value = value;
  }
  emit("check", name);
}

/* Fields that go, and Reset */

let present = new Set<string>();

// A field that's gone can't be fixed, so its error goes with it.
const observer =
  typeof MutationObserver === "undefined"
    ? undefined
    : new MutationObserver(() => {
        if (!form.value) {
          return;
        }
        const now = namesIn(form.value);
        const before = present;
        present = now;
        const isGone = (name: string) => before.has(name) && !now.has(name);
        if (namesOf(errors.value).some(isGone)) {
          errors.value = errors.value.filter((error) => !error.name || !isGone(error.name));
        }
      });

function onReset(event: Event) {
  // Once every listener has had its say.
  setTimeout(() => {
    if (!event.defaultPrevented) {
      errors.value = [];
    }
  });
}

/* A page that arrives with errors */

// The rules HTML has for `autofocus`: never when something else has focus or the address points
// somewhere in the page, and never in another site's frame.
function canTakeFocus() {
  const { activeElement, body } = document;
  if ((activeElement && activeElement !== body) || document.querySelector(":target")) {
    return false;
  }
  try {
    return window.top?.location.origin === location.origin;
  } catch {
    return false;
  }
}

const stop = new AbortController();

onMounted(() => {
  const { signal } = stop;
  window.addEventListener("submit", onSubmit, { capture: true, signal });
  window.addEventListener("pointerdown", onPointerdown, { capture: true, signal });
  window.addEventListener("pointerup", onPointerup, { capture: true, signal });
  window.addEventListener("pointercancel", onPointerup, { capture: true, signal });
  if (form.value) {
    present = namesIn(form.value);
    observer?.observe(form.value, { childList: true, subtree: true });
    // People can be in a control already, before the script runs.
    startVisit(document.activeElement);
  }
  if (errors.value.length) {
    if (canTakeFocus()) {
      focusProblem();
    }
    warnAboutErrors();
  }
});

onBeforeUnmount(() => {
  stop.abort();
  observer?.disconnect();
});

function warnAboutErrors() {
  if (!import.meta.env.DEV || !form.value) {
    return;
  }
  const names = namesIn(form.value);
  for (const { name, id } of errors.value) {
    if (name && !names.has(name)) {
      console.warn(`[Form] has an error for "${name}", and no control with that name: check the name, or leave it out for an error about the whole form.`);
    } else if (name && !document.getElementById(id ?? name)) {
      console.warn(`[Form] has nothing with the id "${id ?? name}", so without a script the summary's link goes nowhere: give the control or its group that id, or the error the id it has.`);
    }
  }
}
</script>

<template>
  <form
    ref="form"
    class="form"
    novalidate
    :data-size="size"
    :data-loading="loading ? '' : undefined"
    @focusin="onFocusin"
    @focusout="onFocusout"
    @input="onChange"
    @change="onChange"
    @reset="onReset"
  >
    <!-- `action`, `method`, `id` and your listeners land on the <form>. `novalidate` only turns
         off the browser's own messages, so each control's `validity` still works. -->
    <!-- Focus goes to the group, and the alert is inside it: with both on one element, JAWS
         skipped the errors. -->
    <Alert
      v-if="hasSummary"
      data-slot="summary"
      type="error"
      :announce="unread ? 'assertive' : undefined"
      :type-labels="{ error: errorLabel }"
      :heading="heading"
      :heading-level="headingLevel"
      role="group"
      :aria-label="heading"
      tabindex="-1"
    >
      <ul>
        <li v-for="error in shown" :key="`${error.name ?? ''} ${error.message}`">
          <a v-if="error.name" :href="`#${error.id ?? error.name}`" @click="onLink($event, error)">{{ error.message }}</a>
          <span v-else>{{ error.message }}</span>
        </li>
      </ul>
    </Alert>
    <slot />
    <!-- Always here, since a live region that arrives with its text often isn't read. -->
    <p data-slot="status" role="status">{{ message }}</p>
  </form>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The form's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .form {
    /* Between the summary, the fields and the buttons. Set per size. */
    --form--gap: 1.5rem;

    /* Holds the status message while it's empty. */
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--form--gap);
    /* In a grid or a flex row, it can get narrower than its fields, rather than overflow. */
    min-width: 0;
    color: var(--color--neutral-text);
    font-family: inherit;
  }

  /* Sizes */
  .form[data-size="sm"] {
    --form--gap: 1rem;
  }
  .form[data-size="lg"] {
    --form--gap: 2rem;
  }

  /* A button keeps its own width, and fields fill the form's. */
  .form > :slotted(button) {
    align-self: flex-start;
  }

  /* Parts */
  .form > [data-slot="summary"] ul {
    margin: 0;
    padding: 0;
    padding-inline-start: 1.25rem;
    list-style: disc;
  }
  .form > [data-slot="summary"] a {
    /* With its line, 25px tall, so each link is a target of its own. */
    display: inline-block;
    /* Keeps the bullet beside the first line of a link that wraps. */
    vertical-align: top;
    padding-block: 0.125rem;
    border-radius: 0.125rem;
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .form > [data-slot="summary"] a:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .form > [data-slot="status"] {
    margin: 0;
    font-size: 0.875rem;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  /* Out of the flow, so it leaves no gap. Hidden, screen readers wouldn't hear its text arrive. */
  .form > [data-slot="status"]:empty {
    position: absolute;
  }

  @media (forced-colors: active) {
    .form > [data-slot="summary"] a:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
