---
title: Form
description: How to build a form that says what's wrong and takes people there, sends once and keeps every word they typed, with your own checks and values.
seo:
  title: "Accessible Form - Guidelines"
navigation:
  title: Overview
  category: Forms
---

A form is where people hand you something: an order, a sign-up, a question. When it doesn't go through, it has to say what's wrong, take them there and keep everything they typed.

Most apps write that part by hand on every page, and most of them forget some of it. Think of an error that shows below the screen while nothing seems to happen, a double click that places the order twice, or a red message that appears as people are still typing their address.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/form/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a form looks, from its parts and the space between its fields to the summary of what's wrong, on any screen and in any color mode.
:::

:::card{to="/docs/components/form/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a form behaves for every person and setting, from when to check a field to what happens as it's sent, and when it fails.
:::

:::card{to="/docs/components/form/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Form, with one typed list of errors that comes from a function, a schema, a form library or a server.
:::

:::card{to="/docs/components/form/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, fill in and check a form, from its accessibility tree to its contract, its DOM and what it does with no script.
:::
::

## At a glance

The examples on these pages run on the Form from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can send a form empty, follow its links and fix it as you read.

Inkline's Form has the standard's names for its props, its slot and its events. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Form with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/form/ax#deterministic).

With a script, nothing you type leaves the page. With Astro picked, the examples show the form [before its script runs](/docs/components/form/ux#before-the-script-runs), since Inkline's Astro preview runs no client code. The playground shows React there.

Press a submit button with Astro picked, and the browser sends what you typed to Inkline's preview, in the address. A message from the preview then takes the example's place.

With Solid picked, a field loses focus when its error goes. That's a gap in Inkline's Solid build, and no part of the standard.

In the playground, send the form empty, then follow a link and fix the field. Set `summary` to `false`, and the next failed submit moves focus to the first wrong field.

::inkline-example{example="form/FormPlayground" title="Form playground" controls :height="420"}
::

| Aspect | Form |
| --- | --- |
| Element | A `<form>` with `novalidate`, around your own fields and buttons |
| Owns | The summary of errors, focus, when to check, one submit at a time and the status message |
| Leaves to you | The values, the rules and the words |
| Errors | One list, `errors`, with a `name`, a `message` and sometimes an `id` for each |
| Checks | `check` fires as people leave a control they changed, and as they fix one that's wrong |
| Focus | Goes to the summary after a failed submit, or to the first wrong control when there's no summary |
| Announced | Once: an alert inside the summary, or a status message when there's no summary |
| Keyboard | `Enter` in a text field sends the form, and `Enter` on a link in the summary goes to its control |
| No script | It posts to its `action`, and the page that comes back has the errors in it |
| Pattern | The W3C's [Forms tutorial](https://www.w3.org/WAI/tutorials/forms/) |
| WCAG 2.2 | 1.3.1, 1.3.5, 2.2.1, 2.4.3, 2.4.7, 3.2.2, 3.3.1 to 3.3.4, 3.3.7, 3.3.8, 4.1.2 and 4.1.3, among others |

The [Field](/docs/components/field) labels one control and shows its error. The Form looks after what they do together.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A form meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Form, so they're the ones to check when you build or review one. **Usage** rules are met by the pages that use it, like an error that says how to fix it, so they're the ones to check when you review a screen.

**Both** rules need the two to work together. For example, the Form links to each control, as long as your groups have an `id`.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and name the success criteria behind each rule that rests on it. Some rules are what **HTML** and **WAI-ARIA** ask for. The rest are our own **Open Components** rules, like dropping a second submit.

A rule that asks for more than its criterion says **beyond**, like the summary. WCAG only asks that each error is identified in text.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/form/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/form/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/form/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/form/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves.

`Form.vue` has the markup, the list of errors, focus and the lock on a second submit. `controls.ts` reads the page: which controls the form holds, what each one sends and which element people act on. It has no framework in it, so you can keep it as it is.

The summary is our [Alert](/docs/components/alert#reference-implementation), so copy that too, along with the Button's `tokens.css`. The tests are in `Form.test.ts`, and they put our Button, Checkbox Group, Field, Input, Radio Group and Select in the form. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`.

::code-collapse
:::code-group
```vue [Form.vue]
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
```

```ts [controls.ts]
import type { FormError } from "./Form.vue";

// What the Form reads from the page: which controls it holds, what each would send, and which
// element people act on. It never changes a value.

function namedControls(form: HTMLFormElement): Array<HTMLElement> {
  return (Array.from(form.elements) as Array<HTMLElement>).filter((element) => nameOf(element));
}

const nameOf = (control: Element) => control.getAttribute("name") ?? "";

/** The names in the form right now. */
export function namesIn(form: HTMLFormElement): Set<string> {
  return new Set(namedControls(form).map(nameOf));
}

/** What the controls with this name would send, to tell a change from a visit. */
export function valueOf(form: HTMLFormElement, name: string): string {
  const values = new FormData(form).getAll(name);
  // With no file chosen, there's still a nameless one, last modified right now.
  return JSON.stringify(values.map((value) => (typeof value === "string" ? value : value.name && [value.name, value.size, value.lastModified])));
}

/**
 * The name of the control an element belongs to: its own, or that of the nearest control around
 * it, since the part of a Select that takes focus isn't the part that has the name.
 */
export function nameAt(form: HTMLFormElement, target: EventTarget | null): string | undefined {
  const controls = namedControls(form);
  for (let element = target as Element | null; element && element !== form; element = element.parentElement) {
    const around = element;
    const names = new Set(controls.filter((control) => around.contains(control)).map(nameOf));
    if (names.size) {
      // Around several names is a row or a section, which is no control.
      return names.size === 1 ? [...names][0] : undefined;
    }
  }
  return undefined;
}

const canFocus = (element: HTMLElement) =>
  element.tabIndex >= 0 &&
  !element.matches(":disabled, [type=hidden]") &&
  !element.closest('[aria-hidden="true"], [inert]') &&
  // Not in every browser, nor in jsdom.
  (element.checkVisibility?.({ visibilityProperty: true }) ?? true);

/** The element people act on for this error: the picked radio, the control, or the part of it that takes focus. */
export function controlFor(form: HTMLFormElement, error: FormError): HTMLElement | undefined {
  const named = namedControls(form).filter((control) => nameOf(control) === error.name);
  const picked = named.find((control) => control.matches("[type=radio]:checked"));
  const withId = error.id ? document.getElementById(error.id) : null;
  const found = [picked, withId, ...named].filter((element) => !!element);
  const direct = found.find(canFocus);
  if (direct) {
    return direct;
  }
  for (const start of found) {
    for (let element: HTMLElement | null = start; element && element !== form; element = element.parentElement) {
      const inside = Array.from(element.querySelectorAll<HTMLElement>("*")).find(canFocus);
      if (inside) {
        return inside;
      }
    }
  }
  return undefined;
}

/** Moves focus to a control, with its label or legend in sight, so people see the question too. */
export function reach(control: HTMLElement) {
  control.focus({ preventScroll: true });
  const legend = control.matches("[type=radio], [type=checkbox]") ? control.closest("fieldset")?.querySelector("legend") : undefined;
  const label = legend ?? (control as HTMLInputElement).labels?.[0];
  label?.scrollIntoView({ block: "center", behavior: "instant" });
  // The control wins where the screen can't fit both, like the last radio of a long group.
  control.scrollIntoView({ block: "nearest", behavior: "instant" });
}

/** The first of the controls with an error, in the page's order, whatever the errors' order is. */
export function firstWrong(form: HTMLFormElement, errors: Array<FormError>): HTMLElement | undefined {
  return errors
    .flatMap((error) => controlFor(form, error) ?? [])
    .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];
}
```

```ts [Form.test.ts]
import { createEvent, fireEvent, render, screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, h, nextTick, reactive, ref } from "vue";
import type { Ref, VNode } from "vue";
import { renderToString } from "vue/server-renderer";
import Button from "../button/Button.vue";
import CheckboxGroup from "../checkbox-group/CheckboxGroup.vue";
import Field from "../field/Field.vue";
import Input from "../input/Input.vue";
import Radio from "../radio-group/Radio.vue";
import RadioGroup from "../radio-group/RadioGroup.vue";
import Select from "../select/Select.vue";
import Form from "./Form.vue";
import type { FormError } from "./Form.vue";

// jsdom has no layout, so it can't scroll, and it sends no form: a submit nobody cancels only
// logs that it isn't implemented. Check both in a browser.
const scrolled = vi.fn();
let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  scrolled.mockClear();
  Element.prototype.scrollIntoView = function (options) {
    scrolled(this, options);
  };
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const pause = (ms = 30) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const WORDS = {
  name: "Enter your name",
  email: "Enter an email address, like name@example.com",
  delivery: "Choose how you'd like it delivered",
  topics: "Choose at least one topic",
  plan: "Choose a plan",
} as const;
type Name = keyof typeof WORDS;

/** What an app's own check finds, from what the form would send. */
function check(data: FormData, names: Array<Name>): Array<FormError> {
  const wrong = (name: Name) => (name === "email" ? !String(data.get(name)).includes("@") : !data.get(name));
  return names.flatMap((name) => (wrong(name) ? { name, message: WORDS[name] } : []));
}

interface Options {
  names?: Array<Name>;
  start?: Array<FormError>;
  props?: Record<string, unknown>;
  /** What the app does once nothing is wrong. Without it, the browser sends the form. */
  send?: (data: FormData) => unknown;
  extra?: () => VNode | Array<VNode>;
  /** Leaves the form out until `show()`. Testing Library moves what it renders, which drops focus. */
  later?: boolean;
}

/** An invitation, the way an app writes one: it checks on submit and on `check`, and keeps the errors. */
function invitation({ names = ["name", "email"], start = [], props = {}, send, extra, later = false }: Options = {}) {
  const shown = ref(!later);
  const errors = ref(start) as Ref<Array<FormError>>;
  const extras = reactive(props);
  const checked = vi.fn();
  const errorFor = (name: string) => errors.value.find((error) => error.name === name)?.message;
  const element = () => document.querySelector("form") as HTMLFormElement;
  const fields: Record<Name, () => VNode> = {
    name: () => h(Field, { id: "name", label: "Name", error: errorFor("name") }, () => h(Input, { name: "name" })),
    email: () => h(Field, { id: "email", label: "Email", error: errorFor("email") }, () => h(Input, { name: "email", type: "email", required: true })),
    delivery: () =>
      h(RadioGroup, { id: "delivery", name: "delivery", legend: "Delivery", error: errorFor("delivery") }, () => [
        h(Radio, { value: "post" }, () => "Post"),
        h(Radio, { value: "pickup" }, () => "Pickup"),
      ]),
    topics: () =>
      h(Field, { id: "topics", error: errorFor("topics") }, () =>
        h(CheckboxGroup, { name: "topics", options: [{ value: "design", label: "Design" }, { value: "code", label: "Code" }] }, () => "Topics"),
      ),
    plan: () =>
      h(Field, { id: "plan", label: "Plan", error: errorFor("plan") }, () =>
        h(Select, { name: "plan", nativeOnTouch: false, options: [{ value: "free", label: "Free" }, { value: "pro", label: "Pro" }] }),
      ),
  };
  const view = render({
    render: () =>
      shown.value && h(
        Form,
        {
          errors: errors.value,
          "onUpdate:errors": (list: Array<FormError>) => (errors.value = list),
          onCheck: (name: string) => {
            checked(name);
            const found = check(new FormData(element()), names).filter((error) => error.name === name);
            errors.value = [...errors.value.filter((error) => error.name !== name), ...found];
          },
          onSubmit: (event: SubmitEvent) => {
            const data = new FormData(element());
            errors.value = check(data, names);
            if (errors.value.length || send) {
              event.preventDefault();
            }
            if (!errors.value.length) {
              send?.(data);
            }
          },
          ...extras,
        },
        () => [names.map((name) => fields[name]()), extra?.(), h(Button, { type: "submit" }, () => "Send invitation")],
      ),
  });
  const show = async () => {
    shown.value = true;
    await nextTick();
  };
  return { ...view, errors, props: extras, checked, form: element, show };
}

const summary = () => screen.getByRole("group", { name: "There's a problem" });
const noSummary = () => screen.queryByRole("group", { name: "There's a problem" });
const links = () => within(summary()).getAllByRole("link").map((link) => link.textContent);
const alertIn = () => within(summary()).queryByRole("alert");
const status = () => document.querySelector('[data-slot="status"]');
const button = () => screen.getByRole("button", { name: "Send invitation" });
const nameInput = () => screen.getByLabelText("Name");
const emailInput = () => screen.getByLabelText("Email");

async function fail(user: ReturnType<typeof userEvent.setup>) {
  await user.click(button());
  await waitFor(() => expect(summary()).toHaveFocus());
}

describe("Form", () => {
  describe("form/not-color-alone", () => {
    it("says Error in words, and has an icon", async () => {
      const user = userEvent.setup();
      invitation();
      await fail(user);
      expect(within(summary()).getByText("Error:")).toBeInTheDocument();
      expect(summary().querySelector('svg[data-slot="icon"]')).toBeInTheDocument();
    });
  });

  describe("form/focus-in-sight", () => {
    it("brings the label into sight, and then the control", async () => {
      const user = userEvent.setup();
      invitation();
      await fail(user);
      await user.click(screen.getByRole("link", { name: WORDS.email }));
      expect(scrolled.mock.calls.map(([element]) => element)).toEqual([screen.getByText("Email"), emailInput()]);
    });

    it("brings a group's question into sight for a radio and a checkbox", async () => {
      const user = userEvent.setup();
      invitation({ names: ["delivery", "topics"] });
      await fail(user);
      await user.click(screen.getByRole("link", { name: WORDS.delivery }));
      expect(scrolled.mock.calls[0]?.[0]).toBe(screen.getByText("Delivery"));
      scrolled.mockClear();
      await user.click(screen.getByRole("link", { name: WORDS.topics }));
      expect(scrolled.mock.calls[0]?.[0]).toBe(screen.getByText("Topics"));
    });

    it("scrolls once, to the label, and not to where the browser would for focus", async () => {
      const user = userEvent.setup();
      invitation();
      await fail(user);
      const focus = vi.spyOn(HTMLElement.prototype, "focus");
      await fireEvent.click(screen.getByRole("link", { name: WORDS.email }));
      expect(focus.mock.calls).toEqual([[{ preventScroll: true }]]);
    });
  });

  describe("form/error-summary", () => {
    it("lists every error at the top, under a heading, after a failed submit", async () => {
      const user = userEvent.setup();
      const { form } = invitation();
      expect(noSummary()).toBeNull();
      await fail(user);
      expect(form().firstElementChild).toBe(summary());
      expect(within(summary()).getByRole("heading", { name: "There's a problem", level: 2 })).toBeInTheDocument();
      expect(links()).toEqual([WORDS.name, WORDS.email]);
    });

    it("is there when the page arrives with errors, and takes focus", async () => {
      const { show } = invitation({ start: [{ name: "email", message: WORDS.email }], later: true });
      await show();
      expect(links()).toEqual([WORDS.email]);
      expect(summary()).toHaveFocus();
    });

    it("leaves focus alone on arrival when something else has it", async () => {
      const search = document.createElement("input");
      document.body.append(search);
      search.focus();
      const { show } = invitation({ start: [{ name: "email", message: WORDS.email }], later: true });
      await show();
      expect(search).toHaveFocus();
      search.remove();
    });

    it("leaves focus alone on arrival when the address points somewhere in the page", async () => {
      // jsdom matches nothing with :target.
      const find = document.querySelector.bind(document);
      vi.spyOn(document, "querySelector").mockImplementation((selector: string) => (selector === ":target" ? document.body : find(selector)));
      const { show } = invitation({ start: [{ name: "name", message: WORDS.name }], later: true });
      await show();
      expect(summary()).not.toHaveFocus();
    });
  });

  describe("form/summary-on-submit", () => {
    it("never brings the summary back for an error on leaving a field", async () => {
      const user = userEvent.setup();
      invitation({ names: ["email"] });
      await fail(user);
      await user.type(emailInput(), "ada@example.com");
      await waitFor(() => expect(noSummary()).toBeNull());

      await user.clear(emailInput());
      await user.tab();
      expect(await screen.findByText(WORDS.email)).toHaveAttribute("data-slot", "error");
      expect(noSummary()).toBeNull();
    });

    it("never adds one to a summary that's showing", async () => {
      const user = userEvent.setup();
      invitation();
      await user.type(emailInput(), "ada@example.com");
      await fail(user);
      expect(links()).toEqual([WORDS.name]);
      await user.clear(emailInput());
      await user.tab();
      expect(await screen.findByText(WORDS.email)).toHaveAttribute("data-slot", "error");
      expect(links()).toEqual([WORDS.name]);
    });

    it("goes as people submit again, until the answer", async () => {
      const user = userEvent.setup();
      const { props } = invitation({ start: [{ message: "This event is full" }], names: [], send: () => (props.loading = true) });
      expect(summary()).toBeInTheDocument();
      await user.click(button());
      await pause();
      expect(noSummary()).toBeNull();
    });

    it("hides an error the app left in place, and shows it again with the answer", async () => {
      const full = [{ message: "This event is full" }];
      const { rerender } = render(Form, { props: { errors: full } });
      const first = summary();
      await rerender({ loading: true });
      expect(noSummary()).toBeNull();
      await rerender({ loading: false });
      await waitFor(() => expect(summary()).toHaveFocus());
      expect(summary()).not.toBe(first);
    });

    it("shows a new error about the whole form after a submit the browser sent, like a download", async () => {
      vi.useFakeTimers();
      const { errors, form } = invitation({ names: [] });
      form().requestSubmit();
      await vi.advanceTimersByTimeAsync(1100);
      errors.value = [{ message: "The file is too big" }];
      await nextTick();
      expect(summary()).toHaveTextContent("The file is too big");
    });
  });

  describe("form/moves-focus", () => {
    it("moves focus to the summary once the errors are in the page", async () => {
      const user = userEvent.setup();
      invitation();
      const seen: Array<string | null> = [];
      document.addEventListener("focusin", () => seen.push(document.activeElement?.textContent ?? null), { once: true });
      nameInput().focus();
      seen.length = 0;
      document.addEventListener("focusin", (event) => (event.target as Element).matches("[data-slot=summary]") && seen.push((event.target as Element).textContent));
      await user.keyboard("{Enter}");
      await waitFor(() => expect(summary()).toHaveFocus());
      expect(seen).toEqual([expect.stringContaining(WORDS.name)]);
      expect(nameInput()).toHaveAccessibleDescription(WORDS.name);
    });

    it("moves it to the first wrong control in the page when there's no summary", async () => {
      const user = userEvent.setup();
      invitation({ props: { summary: false } });
      await user.click(button());
      await waitFor(() => expect(nameInput()).toHaveFocus());
      expect(noSummary()).toBeNull();
    });

    it("finds the first one in the page's order, whatever the list's order is", async () => {
      const { show } = invitation({
        props: { summary: false },
        start: [
          { name: "email", message: WORDS.email },
          { name: "name", message: WORDS.name },
        ],
        later: true,
      });
      await show();
      expect(nameInput()).toHaveFocus();
    });

    it("moves it after an answer from the server too", async () => {
      const user = userEvent.setup();
      const { errors, props } = invitation({ names: [], send: () => (props.loading = true), extra: () => h("input", { name: "email", id: "email", "aria-label": "Email" }) });
      await user.click(button());
      await pause();
      expect(button()).toHaveFocus();
      errors.value = [{ name: "email", message: "Ada is already invited" }];
      props.loading = false;
      await waitFor(() => expect(summary()).toHaveFocus());
    });

    it("waits for errors that come right after loading goes off", async () => {
      const user = userEvent.setup();
      const { errors, props } = invitation({ names: [], send: () => (props.loading = true) });
      await user.click(button());
      await pause();
      props.loading = false;
      await nextTick();
      await nextTick();
      errors.value = [{ message: "This event is full" }];
      await waitFor(() => expect(summary()).toHaveFocus());
    });

    it("moves it when the app starts to load only later, after a check of its own", async () => {
      const user = userEvent.setup();
      const { errors, props } = invitation({ names: [], send: () => {} });
      await user.click(button());
      await pause();
      props.loading = true;
      await pause();
      errors.value = [{ message: "This event is full" }];
      props.loading = false;
      await waitFor(() => expect(summary()).toHaveFocus());
    });
  });

  describe("form/links-work", () => {
    it("reaches a text control, a Radio Group, a Checkbox Group and a Select", async () => {
      const user = userEvent.setup();
      invitation({ names: ["email", "delivery", "topics", "plan"] });
      await fail(user);
      const targets: Array<[string, HTMLElement]> = [
        [WORDS.email, emailInput()],
        [WORDS.delivery, screen.getByRole("radio", { name: "Post" })],
        [WORDS.topics, screen.getByRole("checkbox", { name: "Design" })],
        [WORDS.plan, screen.getByRole("combobox", { name: "Plan" })],
      ];
      for (const [name, target] of targets) {
        await user.click(screen.getByRole("link", { name }));
        expect(target).toHaveFocus();
      }
    });

    it("reaches the picked radio, since that's the one Tab stops on", async () => {
      const user = userEvent.setup();
      render(Form, {
        props: { errors: [{ name: "way", message: "Pickup is closed today" }] },
        slots: { default: () => [h("input", { type: "radio", name: "way", "aria-label": "a" }), h("input", { type: "radio", name: "way", id: "way", checked: true, "aria-label": "b" })] },
      });
      await user.click(screen.getByRole("link", { name: "Pickup is closed today" }));
      expect(screen.getByRole("radio", { name: "b" })).toHaveFocus();
    });

    it("links to the error's id, or else its name, so it works with no script", () => {
      render(Form, {
        props: { errors: [{ name: "email", message: "A" }, { name: "zip", id: "home-zip", message: "B" }] },
        slots: { default: () => [h("input", { id: "email", name: "email" }), h("input", { id: "home-zip", name: "zip" })] },
      });
      expect(screen.getByRole("link", { name: "A" })).toHaveAttribute("href", "#email");
      expect(screen.getByRole("link", { name: "B" })).toHaveAttribute("href", "#home-zip");
    });

    it("passes over what can't take focus: a group, and a control that's disabled or hidden", async () => {
      const user = userEvent.setup();
      const part = (label: string, props = {}) => h("input", { name: "way", "aria-label": label, ...props });
      render(Form, {
        props: { errors: [{ name: "way", id: "ways", message: "Choose a way" }] },
        slots: {
          default: () => h("div", { id: "ways" }, [part("off", { disabled: true }), h("div", { "aria-hidden": "true" }, part("copy")), part("folded"), part("real")]),
        },
      });
      Object.assign(screen.getByLabelText("folded"), { checkVisibility: () => false });
      await user.click(screen.getByRole("link", { name: "Choose a way" }));
      expect(screen.getByLabelText("real")).toHaveFocus();
    });

    it("reaches the control with the error's id, where several share a name", async () => {
      const user = userEvent.setup();
      render(Form, {
        props: { errors: [{ name: "guest", id: "guest-2", message: "Enter guest 2's name" }] },
        slots: { default: () => ["guest-1", "guest-2"].map((id) => h("input", { id, name: "guest", "aria-label": id })) },
      });
      const link = screen.getByRole("link", { name: "Enter guest 2's name" });
      await user.click(link);
      expect(screen.getByLabelText("guest-2")).toHaveFocus();
      // The address stays as it was, or Back would go through every error.
      const click = createEvent.click(link);
      await fireEvent(link, click);
      expect(click.defaultPrevented).toBe(true);
    });
  });

  describe("form/check-late", () => {
    it("asks for a check as people leave a control they changed, and not as they type", async () => {
      const user = userEvent.setup();
      const { checked } = invitation();
      await user.type(emailInput(), "ada");
      await pause();
      expect(checked).not.toHaveBeenCalled();
      await user.tab();
      await waitFor(() => expect(checked.mock.calls).toEqual([["email"]]));
    });

    it("asks for nothing as people pass through", async () => {
      const user = userEvent.setup();
      const { checked } = invitation({ names: ["name", "email", "delivery", "topics", "plan"] });
      for (let i = 0; i < 8; i++) {
        await user.tab();
      }
      await pause();
      expect(checked).not.toHaveBeenCalled();
    });

    it("asks once for a group, when people leave all of it", async () => {
      const user = userEvent.setup();
      const { checked } = invitation({ names: ["topics", "name"] });
      await user.click(screen.getByRole("checkbox", { name: "Design" }));
      await user.click(screen.getByRole("checkbox", { name: "Code" }));
      await pause();
      expect(checked).not.toHaveBeenCalled();
      await user.click(nameInput());
      await waitFor(() => expect(checked.mock.calls).toEqual([["topics"]]));
    });

    it("still knows what a group held when people move inside it without a change", async () => {
      const user = userEvent.setup();
      const { checked } = invitation({ names: ["topics", "name"] });
      await user.click(screen.getByRole("checkbox", { name: "Design" }));
      await user.tab();
      expect(screen.getByRole("checkbox", { name: "Code" })).toHaveFocus();
      await user.tab();
      await waitFor(() => expect(checked.mock.calls).toEqual([["topics"]]));
    });

    it("asks for nothing when people come straight back, and once when they leave for good", async () => {
      const user = userEvent.setup();
      const { checked } = invitation();
      await user.type(emailInput(), "ada");
      nameInput().focus();
      emailInput().focus();
      await pause();
      expect(checked).not.toHaveBeenCalled();
      await user.tab();
      await waitFor(() => expect(checked.mock.calls).toEqual([["email"]]));
    });

    it("asks for nothing as people go to another window", async () => {
      const user = userEvent.setup();
      const { checked } = invitation();
      await user.type(emailInput(), "ada");
      const hasFocus = vi.spyOn(document, "hasFocus").mockReturnValue(false);
      await fireEvent.focusOut(emailInput());
      hasFocus.mockRestore();
      await pause();
      expect(checked).not.toHaveBeenCalled();
    });

    it("asks when people go from a control to a button beside it, in a row of several", async () => {
      const user = userEvent.setup();
      const { checked } = invitation({
        names: [],
        extra: () => h("div", [h("input", { name: "first", "aria-label": "First" }), h("input", { name: "last", "aria-label": "Last" }), h("button", { type: "button" }, "Swap")]),
      });
      await user.type(screen.getByLabelText("First"), "Ada");
      screen.getByRole("button", { name: "Swap" }).focus();
      await waitFor(() => expect(checked.mock.calls).toEqual([["first"]]));
    });

    it("sees that people chose a file, and that they passed by one", async () => {
      const user = userEvent.setup();
      const { checked } = invitation({ names: [], extra: () => h("input", { type: "file", name: "photo", "aria-label": "Photo" }) });
      const photo = screen.getByLabelText("Photo");
      photo.focus();
      await pause();
      await user.tab();
      await pause();
      expect(checked).not.toHaveBeenCalled();
      photo.focus();
      // jsdom's FormData never has the file that user-event uploads.
      vi.spyOn(FormData.prototype, "getAll").mockReturnValue([new File(["a"], "ada.png")]);
      await user.tab();
      await waitFor(() => expect(checked.mock.calls).toEqual([["photo"]]));
    });

    it("knows the control people were in before the script ran", async () => {
      const user = userEvent.setup();
      const checked = vi.fn();
      const app = () => createSSRApp({ render: () => h(Form, { onCheck: checked }, () => h("input", { name: "email", "aria-label": "Email" })) });
      const page = document.createElement("div");
      page.innerHTML = await renderToString(app());
      document.body.append(page);
      emailInput().focus();
      const running = app();
      running.mount(page);
      await user.keyboard("ada");
      await user.tab();
      await waitFor(() => expect(checked.mock.calls).toEqual([["email"]]));
      running.unmount();
      page.remove();
    });
  });

  describe("form/clears-fixed", () => {
    it("asks for a check at each change of a control with an error, and takes the fixed one out", async () => {
      const user = userEvent.setup();
      const { checked } = invitation();
      await fail(user);
      await user.type(emailInput(), "a@");
      await waitFor(() => expect(links()).toEqual([WORDS.name]));
      expect(checked.mock.calls).toEqual([["email"], ["email"]]);
      expect(emailInput()).not.toHaveAttribute("aria-invalid");
    });

    it("asks once for each press of a radio or a checkbox", async () => {
      const user = userEvent.setup();
      const { checked } = invitation({ names: ["delivery"] });
      await fail(user);
      await user.click(screen.getByRole("radio", { name: "Post" }));
      await waitFor(() => expect(noSummary()).toBeNull());
      expect(checked).toHaveBeenCalledTimes(1);
    });

    it("asks for nothing more as people leave a group that was checked at their last change", async () => {
      const user = userEvent.setup();
      // The answer is still wrong, so the error stays.
      const onCheck = vi.fn();
      invitation({ names: ["delivery"], start: [{ name: "delivery", message: WORDS.delivery }], props: { onCheck } });
      await user.click(screen.getByRole("radio", { name: "Post" }));
      await user.keyboard("{ArrowDown}");
      await pause();
      onCheck.mockClear();
      await user.tab();
      await pause();
      expect(onCheck).not.toHaveBeenCalled();
    });

    it("asks once a control that draws its own value has the new one", async () => {
      const user = userEvent.setup();
      const color = ref("");
      const sent: Array<unknown> = [];
      render(Form, {
        props: {
          errors: [{ name: "color", message: "Choose a color" }],
          onCheck: (name: string) => sent.push(new FormData(document.querySelector("form") as HTMLFormElement).get(name)),
        },
        slots: {
          default: () =>
            h({
              render: () =>
                h("div", [
                  h("input", { "aria-label": "Color", onInput: (event: Event) => (color.value = (event.target as HTMLInputElement).value) }),
                  h("input", { type: "hidden", name: "color", value: color.value }),
                ]),
            }),
        },
      });
      await user.type(screen.getByLabelText("Color"), "r");
      await pause();
      expect(sent).toEqual(["r"]);
    });
  });

  describe("form/press-lands", () => {
    it("waits for the release before it asks for a check", async () => {
      const user = userEvent.setup();
      const { checked } = invitation();
      await user.type(emailInput(), "ada");
      await user.pointer({ keys: "[MouseLeft>]", target: nameInput() });
      await pause();
      expect(nameInput()).toHaveFocus();
      expect(checked).not.toHaveBeenCalled();
      await user.pointer("[/MouseLeft]");
      await waitFor(() => expect(checked.mock.calls).toEqual([["email"]]));
    });

    it("leaves it to the submit when the press is on the button", async () => {
      const user = userEvent.setup();
      const { checked } = invitation();
      await user.type(emailInput(), "ada");
      await fail(user);
      await pause();
      expect(checked).not.toHaveBeenCalled();
      expect(links()).toEqual([WORDS.name, WORDS.email]);
    });

    it("asks once the press turns into a scroll, which fires no release", async () => {
      const user = userEvent.setup();
      const { checked } = invitation();
      await user.type(emailInput(), "ada");
      await fireEvent.pointerDown(nameInput());
      nameInput().focus();
      await pause();
      expect(checked).not.toHaveBeenCalled();
      await fireEvent(nameInput(), new Event("pointercancel", { bubbles: true }));
      await waitFor(() => expect(checked.mock.calls).toEqual([["email"]]));
    });
  });

  describe("form/form-error", () => {
    it("shows an error about the whole form as text, with the summary off too", async () => {
      const { unmount } = invitation({ start: [{ message: "This event is full" }] });
      expect(within(summary()).getByText("This event is full").closest("a")).toBeNull();
      unmount();
      invitation({ start: [{ message: "This event is full" }], props: { summary: false } });
      expect(within(summary()).getByText("This event is full")).toBeInTheDocument();
    });

    it("stays as people fix fields, and goes with the next submit", async () => {
      const user = userEvent.setup();
      invitation({ start: [{ message: "This event is full" }, { name: "email", message: WORDS.email }], names: ["email"], send: () => {} });
      await user.type(emailInput(), "ada@example.com");
      await waitFor(() => expect(within(summary()).queryAllByRole("link")).toHaveLength(0));
      expect(within(summary()).getByText("This event is full")).toBeInTheDocument();
      await user.click(button());
      await waitFor(() => expect(noSummary()).toBeNull());
    });
  });

  describe("form/server-errors", () => {
    it("shows, links and clears a server's error as one of its own", async () => {
      const user = userEvent.setup();
      const { errors, props } = invitation({
        names: ["email"],
        send: async () => {
          props.loading = true;
          await pause(10);
          errors.value = [{ name: "email", message: "Ada is already invited" }];
          props.loading = false;
        },
      });
      await user.type(emailInput(), "ada@example.com");
      await fail(user);
      expect(emailInput()).toHaveAccessibleDescription("Ada is already invited");
      await user.click(screen.getByRole("link", { name: "Ada is already invited" }));
      expect(emailInput()).toHaveFocus();
      await user.type(emailInput(), "s");
      await waitFor(() => expect(noSummary()).toBeNull());
      expect(emailInput()).not.toHaveAttribute("aria-invalid");
    });

    // The app refuses the email it's sent, after `during` has had its turn.
    const refused = (options: { summary?: boolean; during?: () => unknown } = {}) => {
      const view = invitation({
        names: ["name", "email"],
        props: { summary: options.summary ?? true },
        send: async () => {
          view.props.loading = true;
          await options.during?.();
          await pause(10);
          view.errors.value = [{ name: "email", message: "Ada is already invited" }];
          view.props.loading = false;
        },
      });
      return view;
    };

    it("stays when people sent the form with Enter in its field", async () => {
      const user = userEvent.setup();
      const { errors, checked } = refused();
      await user.type(nameInput(), "Ada");
      await user.type(emailInput(), "ada@example.com{Enter}");
      await pause(60);
      expect(errors.value).toHaveLength(1);
      expect(summary()).toHaveFocus();
      expect(links()).toEqual(["Ada is already invited"]);
      expect(checked).not.toHaveBeenCalledWith("email");
    });

    it("stays when people leave its field with nothing changed since, with the summary off", async () => {
      const user = userEvent.setup();
      const { errors } = refused({ summary: false });
      await user.type(nameInput(), "Ada");
      await user.type(emailInput(), "ada@example.com{Enter}");
      await pause(60);
      expect(emailInput()).toHaveFocus();
      await user.tab();
      await pause();
      expect(errors.value).toHaveLength(1);
      expect(status()).toHaveTextContent("There's a problem");
    });

    it("stays when the app clears what it refused, like a password", async () => {
      const user = userEvent.setup();
      const password = () => screen.getByLabelText<HTMLInputElement>("Password");
      const { errors, props, checked } = invitation({
        names: ["email"],
        props: { summary: false },
        extra: () => h("input", { id: "password", name: "password", "aria-label": "Password" }),
        send: async () => {
          props.loading = true;
          await pause(10);
          password().value = "";
          errors.value = [{ name: "password", message: "That password doesn't match" }];
          props.loading = false;
        },
      });
      await user.type(emailInput(), "ada@example.com");
      await user.type(password(), "wrong{Enter}");
      await pause(60);
      expect(password()).toHaveValue("");
      await user.tab();
      await pause();
      expect(checked).not.toHaveBeenCalledWith("password");
      expect(errors.value).toHaveLength(1);
    });

    it("stays as focus moves to the summary, even when people typed on while it was sent", async () => {
      const user = userEvent.setup();
      const { errors } = refused({ during: () => user.type(emailInput(), "s") });
      await user.type(nameInput(), "Ada");
      await user.type(emailInput(), "ada@example.com{Enter}");
      await pause(80);
      expect(errors.value).toHaveLength(1);
      expect(summary()).toHaveFocus();
      // The browser fires `change` as focus moves, and that isn't people who have read it.
      expect(alertIn()).not.toBeNull();
    });

    it("is checked as people leave its field, when they typed on while it was sent", async () => {
      const user = userEvent.setup();
      const { checked } = refused({ summary: false, during: () => user.type(emailInput(), "s") });
      await user.type(nameInput(), "Ada");
      await user.type(emailInput(), "ada@example.com{Enter}");
      await pause(80);
      checked.mockClear();
      await user.tab();
      await pause();
      expect(checked).toHaveBeenCalledExactlyOnceWith("email");
    });
  });

  describe("form/one-submit", () => {
    it("drops a second submit, by button and by Enter, until the app has answered", async () => {
      const user = userEvent.setup();
      const send = vi.fn(() => {
        props.loading = true;
      });
      const { props } = invitation({ names: ["name"], send });
      const heard = vi.fn();
      document.addEventListener("submit", heard);
      await user.type(nameInput(), "Ada");
      await user.dblClick(button());
      await user.type(nameInput(), "{Enter}");
      await pause();
      await user.type(nameInput(), "{Enter}");
      expect(send).toHaveBeenCalledTimes(1);
      // Nobody hears the ones that are dropped.
      expect(heard).toHaveBeenCalledTimes(1);

      props.loading = false;
      await pause();
      await user.click(button());
      expect(send).toHaveBeenCalledTimes(2);
      document.removeEventListener("submit", heard);
    });

    it("opens again after a failed check, and after a listener that never loads", async () => {
      const user = userEvent.setup();
      const send = vi.fn();
      invitation({ names: ["name"], send });
      await fail(user);
      await user.type(nameInput(), "Ada");
      await user.click(button());
      await pause();
      await user.click(button());
      expect(send).toHaveBeenCalledTimes(2);
    });

    it("holds others off for a second when the browser sends the form", async () => {
      vi.useFakeTimers();
      const sent = vi.fn();
      const listen = (event: Event) => event.defaultPrevented || sent();
      window.addEventListener("submit", listen);
      const { form } = invitation({ names: [] });
      form().requestSubmit();
      form().requestSubmit();
      await vi.advanceTimersByTimeAsync(900);
      form().requestSubmit();
      expect(sent).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(200);
      form().requestSubmit();
      expect(sent).toHaveBeenCalledTimes(2);
      window.removeEventListener("submit", listen);
    });

    it("leaves another form on the page alone", async () => {
      const user = userEvent.setup();
      const { props } = invitation({ names: [], send: () => (props.loading = true) });
      const search = vi.fn((event: Event) => event.preventDefault());
      render({ render: () => h("form", { onSubmit: search }, [h("button", { type: "submit" }, "Search")]) });
      await user.click(button());
      await user.click(screen.getByRole("button", { name: "Search" }));
      expect(search).toHaveBeenCalledTimes(1);
    });

    it("drops one while it's loading from the start, and cancels it, so the browser sends nothing", async () => {
      const heard = vi.fn();
      invitation({ names: [], props: { loading: true, onSubmit: heard } });
      const event = new Event("submit", { bubbles: true, cancelable: true });
      document.querySelector("form")?.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(heard).not.toHaveBeenCalled();
    });

    it("lets go of the page when it leaves it", () => {
      const listen = vi.spyOn(window, "addEventListener");
      const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
      const { unmount } = render(Form);
      const signals = listen.mock.calls.flatMap(([, , options]) => (typeof options === "object" && options.signal) || []);
      expect(signals).toHaveLength(4);
      unmount();
      expect(signals.every((signal) => signal.aborted)).toBe(true);
      expect(disconnect).toHaveBeenCalled();
    });
  });

  describe("form/says-result", () => {
    it("says what happened in a status message that was there from the start", async () => {
      const { props } = invitation();
      const region = status();
      expect(region).toHaveAttribute("role", "status");
      expect(region).toBeEmptyDOMElement();
      props.status = "Invitation sent";
      await nextTick();
      expect(status()).toBe(region);
      expect(region).toHaveTextContent("Invitation sent");
    });
  });

  describe("form/keeps-values", () => {
    it("keeps every value after a failed check, a server's error and a request that fails", async () => {
      const user = userEvent.setup();
      const answers: Array<Array<FormError>> = [[{ name: "email", message: "Ada is already invited" }], [{ message: "We couldn't reach the server. Try again." }]];
      const { errors, props, form } = invitation({
        names: ["name", "email", "delivery", "topics", "plan"],
        send: async () => {
          props.loading = true;
          await pause(5);
          errors.value = answers.shift() ?? [];
          props.loading = false;
        },
      });
      const values = () => [...new FormData(form())];
      await user.type(emailInput(), "ada@example.com");
      await user.click(screen.getByRole("radio", { name: "Pickup" }));
      await user.click(screen.getByRole("checkbox", { name: "Code" }));
      await fail(user);
      expect(values()).toEqual([["name", ""], ["email", "ada@example.com"], ["delivery", "pickup"], ["topics", "code"], ["plan", ""]]);

      await user.type(nameInput(), "Ada");
      await user.selectOptions(document.querySelector("select") as HTMLSelectElement, "pro");
      const all = values();
      expect(all).toHaveLength(5);
      for (const text of ["Ada is already invited", "We couldn't reach the server. Try again."]) {
        await user.click(button());
        await waitFor(() => expect(within(summary()).getByText(text)).toBeInTheDocument());
        expect(values()).toEqual(all);
      }
    });
  });

  describe("form/gone-fields", () => {
    it("takes a removed field's error out, sends nothing for it, and asks for no check", async () => {
      const user = userEvent.setup();
      const guests = ref(["guest-1", "guest-2"]);
      const { errors, checked, form } = invitation({
        names: [],
        start: [
          { name: "guest-1", message: "Enter guest 1's name" },
          { name: "guest-2", message: "Enter guest 2's name" },
        ],
        extra: () => guests.value.map((name) => h("input", { key: name, id: name, name, "aria-label": name })),
      });
      await user.type(screen.getByLabelText("guest-2"), "A");
      checked.mockClear();
      errors.value = [...errors.value.filter((error) => error.name === "guest-1"), { name: "guest-2", message: "Enter guest 2's name" }];
      guests.value = ["guest-2"];
      await waitFor(() => expect(errors.value.map((error) => error.name)).toEqual(["guest-2"]));
      expect([...new FormData(form()).keys()]).toEqual(["guest-2"]);

      guests.value = [];
      await waitFor(() => expect(errors.value).toEqual([]));
      await pause();
      expect(noSummary()).toBeNull();
      expect(checked).not.toHaveBeenCalled();
    });

    it("asks for no check of a field people changed and then removed", async () => {
      const user = userEvent.setup();
      const guests = ref(["guest-1"]);
      const { checked } = invitation({
        names: [],
        extra: () => [...guests.value.map((name) => h("input", { key: name, name, "aria-label": name })), h("button", { type: "button", onClick: () => (guests.value = []) }, "Remove")],
      });
      await user.type(screen.getByLabelText("guest-1"), "A");
      await user.click(screen.getByRole("button", { name: "Remove" }));
      await pause();
      expect(checked).not.toHaveBeenCalled();
    });

    it("keeps the other errors: the whole form's, and one whose field was never there", async () => {
      const there = ref(true);
      const start = [{ message: "This event is full" }, { name: "later", message: "Enter a date" }, { name: "guest", message: "Enter a name" }];
      const { errors } = invitation({ names: [], start, extra: () => (there.value ? [h("input", { name: "guest" })] : []) });
      there.value = false;
      await waitFor(() => expect(errors.value).toEqual(start.slice(0, 2)));
    });
  });

  describe("form/reset", () => {
    it("puts back every value the page doesn't bind, and clears the errors", async () => {
      const user = userEvent.setup();
      const { errors, form } = invitation({
        names: ["name"],
        extra: () => [h("textarea", { name: "note", "aria-label": "Note" }, "Hello"), h(Button, { type: "reset" }, () => "Start again")],
      });
      await fail(user);
      await user.type(screen.getByLabelText("Note"), " Ada");
      await user.click(screen.getByRole("button", { name: "Start again" }));
      await waitFor(() => expect(errors.value).toEqual([]));
      expect(noSummary()).toBeNull();
      expect(new FormData(form()).get("note")).toBe("Hello");
    });

    it("keeps the errors when a listener cancels the reset", async () => {
      const user = userEvent.setup();
      const { errors, form } = invitation({ names: ["name"] });
      await fail(user);
      form().addEventListener("reset", (event) => event.preventDefault());
      form().reset();
      await pause();
      expect(errors.value).toHaveLength(1);
    });
  });

  describe("form/before-script", () => {
    it("has the summary, its links and where it posts in the server's markup", async () => {
      const html = await renderToString(
        createSSRApp({
          render: () =>
            h(Form, { action: "/invite", method: "post", errors: [{ message: "This event is full" }, { name: "email", message: WORDS.email }] }, () =>
              h(Field, { id: "email", label: "Email", error: WORDS.email }, () => h(Input, { name: "email" })),
            ),
        }),
      );
      document.body.innerHTML = html;
      const form = document.querySelector("form") as HTMLFormElement;
      expect(form).toHaveAttribute("action", "/invite");
      expect(form.method).toBe("post");
      const [link] = within(summary()).getAllByRole("link");
      expect(form.querySelector(link?.getAttribute("href") ?? "")).toBe(emailInput());
      expect(emailInput()).toHaveAccessibleDescription(WORDS.email);
      document.body.innerHTML = "";
    });
  });

  describe("form/native-form", () => {
    it("is a form, and takes your class, attributes and listeners", async () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      render(Form, { attrs: { id: "invite", class: "wide", action: "/invite", "aria-label": "Invite", onSubmit } });
      const form = screen.getByRole("form", { name: "Invite" }) as HTMLFormElement;
      expect(form.tagName).toBe("FORM");
      expect(form).toHaveClass("form", "wide");
      expect(form).toHaveAttribute("id", "invite");
      expect(form).toHaveAttribute("action", "/invite");
      form.requestSubmit();
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
  });

  describe("form/app-values", () => {
    it("changes no value and marks no control, whatever its errors say", async () => {
      const { container } = render(Form, {
        props: { errors: [{ name: "email", message: WORDS.email }] },
        slots: { default: () => h("input", { id: "email", name: "email", value: "ada", "aria-label": "Email" }) },
      });
      await pause();
      const input = container.querySelector("input");
      expect(input).toHaveValue("ada");
      const attributes = [...(input?.attributes ?? [])].flatMap(({ name }) => (name.startsWith("data-v-") ? [] : name));
      expect(attributes.sort()).toEqual(["aria-label", "id", "name", "value"]);
    });
  });

  describe("form/same-data", () => {
    it("adds nothing to what the form sends, and changes nothing in it", async () => {
      const user = userEvent.setup();
      let heard: Array<[string, FormDataEntryValue]> = [];
      const { form } = invitation({ names: ["name", "email", "delivery", "topics", "plan"], send: (data) => (heard = [...data]) });
      await user.type(nameInput(), "Ada");
      await user.type(emailInput(), "ada@example.com");
      await user.click(screen.getByRole("radio", { name: "Post" }));
      await user.click(screen.getByRole("checkbox", { name: "Design" }));
      await user.click(screen.getByRole("checkbox", { name: "Code" }));
      await user.selectOptions(document.querySelector("select") as HTMLSelectElement, "free");
      await user.click(button());
      expect(heard).toEqual([["name", "Ada"], ["email", "ada@example.com"], ["delivery", "post"], ["topics", "design"], ["topics", "code"], ["plan", "free"]]);
      expect([...new FormData(form())]).toEqual(heard);
    });
  });

  describe("form/novalidate", () => {
    it("turns off the browser's messages, and keeps what its controls check", () => {
      const { form } = invitation();
      expect(form().noValidate).toBe(true);
      expect(emailInput()).toBeRequired();
      expect(emailInput()).toHaveAttribute("type", "email");
      expect((emailInput() as HTMLInputElement).validity.valueMissing).toBe(true);
    });
  });

  describe("form/controllable", () => {
    it("follows errors that are bound, replaced or changed in place", async () => {
      const { errors } = invitation({ start: [{ name: "name", message: WORDS.name }, { name: "email", message: WORDS.email }] });
      errors.value.splice(0, 1);
      await nextTick();
      expect(links()).toEqual([WORDS.email]);
      errors.value = [];
      await nextTick();
      expect(noSummary()).toBeNull();
    });

    it("keeps its own when they're only passed in", async () => {
      const user = userEvent.setup();
      const { container } = render(Form, {
        props: { errors: [{ name: "email", message: WORDS.email }] },
        slots: { default: () => [h("input", { id: "email", name: "email" }), h("button", { type: "reset" }, "Start again")] },
      });
      expect(summary()).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Start again" }));
      await waitFor(() => expect(container.querySelector('[data-slot="summary"]')).toBeNull());
    });
  });

  describe("form/translatable", () => {
    it("says every word of its own in your language", () => {
      const { container } = render(Form, {
        props: { heading: "Es gibt ein Problem", errorLabel: "Fehler", errors: [{ message: "Ausgebucht" }] },
      });
      expect(container).toHaveTextContent(/^Fehler: ?Es gibt ein Problem ?Ausgebucht$/);
      expect(screen.getByRole("group", { name: "Es gibt ein Problem" })).toBeInTheDocument();
    });
  });

  describe("form/dev-warnings", () => {
    it("warns about an error with no control, and about one with no id to link to", () => {
      render(Form, {
        props: { errors: [{ name: "emial", message: "A" }, { name: "delivery", message: "B" }, { message: "C" }] },
        slots: { default: () => h("input", { type: "radio", name: "delivery", "aria-label": "Post" }) },
      });
      expect(warn.mock.calls.flat()).toEqual([
        expect.stringContaining('[Form] has an error for "emial", and no control with that name'),
        expect.stringContaining('[Form] has nothing with the id "delivery"'),
      ]);
    });

    it("says nothing about a form that's right", async () => {
      const user = userEvent.setup();
      invitation({ names: ["name", "email", "delivery", "topics", "plan"] });
      await fail(user);
      expect(warn).not.toHaveBeenCalled();
    });

    it("warns after a failed submit too", async () => {
      const user = userEvent.setup();
      const { errors } = invitation({ names: [], send: () => (errors.value = [{ name: "emial", message: "A" }]) });
      await user.click(button());
      await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining('[Form] has an error for "emial"')));
    });
  });

  describe("form/summary-role", () => {
    it("is a named group that takes focus, with an alert, a heading and a list inside", async () => {
      const user = userEvent.setup();
      invitation({ props: { headingLevel: 3 } });
      await fail(user);
      expect(summary()).toHaveAttribute("tabindex", "-1");
      expect(summary()).not.toHaveAttribute("role", "alert");
      const alert = within(summary()).getByRole("alert");
      expect(within(alert).getByRole("heading", { level: 3 })).toHaveTextContent("There's a problem");
      expect(within(within(alert).getByRole("list")).getAllByRole("listitem")).toHaveLength(2);
    });
  });

  describe("form/one-voice", () => {
    it("brings a new alert at each failed submit, which goes once people leave the summary", async () => {
      const user = userEvent.setup();
      invitation();
      await fail(user);
      const first = alertIn();
      expect(first).not.toBeNull();
      expect(status()).toBeEmptyDOMElement();
      await user.tab();
      expect(alertIn()).toBe(first);
      await user.click(screen.getByRole("link", { name: WORDS.name }));
      await waitFor(() => expect(alertIn()).toBeNull());

      await user.keyboard("{Enter}");
      await waitFor(() => expect(alertIn()).not.toBeNull());
      expect(alertIn()).not.toBe(first);
    });

    it("says nothing again as people fix things", async () => {
      const user = userEvent.setup();
      const { errors } = invitation();
      await fail(user);
      // Straight to the field, as a screen reader can take people there.
      emailInput().focus();
      await user.type(emailInput(), "ada@example.com");
      await waitFor(() => expect(errors.value).toHaveLength(1));
      expect(alertIn()).toBeNull();
    });

    it("says it in the status message when there's no summary, again at each failed submit", async () => {
      const user = userEvent.setup();
      invitation({ props: { summary: false } });
      const said: Array<string | null> = [];
      new MutationObserver(() => said.push(status()?.textContent ?? null)).observe(status() as Element, { childList: true, characterData: true, subtree: true });
      await user.type(nameInput(), "{Enter}");
      await waitFor(() => expect(status()).toHaveTextContent("There's a problem"));
      await user.type(nameInput(), "{Enter}");
      await pause();
      expect(said).toEqual(["There's a problem", "", "There's a problem"]);
    });

    it("keeps the status message quiet about an error on leaving a field", async () => {
      const user = userEvent.setup();
      invitation({ props: { summary: false } });
      await user.type(emailInput(), "ada");
      await user.tab();
      expect(await screen.findByText(WORDS.email)).toBeInTheDocument();
      expect(status()).toBeEmptyDOMElement();
    });

    it("stops as a password manager fills a field, with focus still on the summary", async () => {
      const user = userEvent.setup();
      invitation();
      await fail(user);
      await fireEvent.update(emailInput(), "ada@example.com");
      await waitFor(() => expect(links()).toEqual([WORDS.name]));
      expect(alertIn()).toBeNull();
    });
  });

  describe("form/deterministic-dom", () => {
    it("renders the same markup every time, on the server too", async () => {
      const props = { size: "lg", errors: [{ name: "email", message: WORDS.email }] } as const;
      const once = () => renderToString(createSSRApp({ render: () => h(Form, { ...props, errors: [...props.errors] }, () => h("input", { id: "email", name: "email" })) }));
      const html = await once();
      expect(await once()).toBe(html);
      const { container } = render(Form, { props: { ...props, errors: [...props.errors] }, slots: { default: () => h("input", { id: "email", name: "email" }) } });
      const parse = (markup: string) => {
        const template = document.createElement("template");
        template.innerHTML = markup.replaceAll(/<!--[\s\S]*?-->| data-v-\w+(-s)?(="")?/g, "");
        return template.innerHTML;
      };
      expect(parse(container.innerHTML)).toBe(parse(html));
    });
  });

  describe("form/data-attributes", () => {
    it("marks its parts, its size and a submit that's on its way", async () => {
      const { form, props } = invitation({ start: [{ message: "This event is full" }], props: { size: "sm" } });
      expect(form()).toHaveAttribute("data-size", "sm");
      expect(form()).not.toHaveAttribute("data-loading");
      expect(form().firstElementChild).toHaveAttribute("data-slot", "summary");
      expect(form().lastElementChild).toHaveAttribute("data-slot", "status");
      props.loading = true;
      await nextTick();
      expect(form()).toHaveAttribute("data-loading", "");
    });
  });
});
```
:::
::

## Sources

What we recommend builds on:

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and its Understanding pages, for every rule that names a success criterion
- [HTML Standard: Form control infrastructure](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html), for what a form sends, `novalidate`, `Enter` and Reset
- [HTML Standard: Focus](https://html.spec.whatwg.org/multipage/interaction.html), for when a page may move focus as it arrives
- [HTML Standard: Browsing the web](https://html.spec.whatwg.org/multipage/browsing-the-web.html), for links to an `id` and for `beforeunload`
- [XMLHttpRequest Standard: FormData](https://xhr.spec.whatwg.org/#interface-formdata), for reading a form's values in one go
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) and [ARIA in HTML](https://www.w3.org/TR/html-aria/), for `group`, `alert` and when a form is a landmark
- [TetraLogical: Why are my live regions not working?](https://tetralogical.com/blog/2024/05/01/why-are-my-live-regions-not-working/), for a status message that's in the page from the start
- [W3C: Forms tutorial](https://www.w3.org/WAI/tutorials/forms/), for grouping controls, saying what went wrong and checking on the server
- [GOV.UK: Error summary](https://design-system.service.gov.uk/components/error-summary/), for the summary, its heading, its links and moving focus to it
- [GOV.UK Frontend: JAWS and the error summary](https://github.com/alphagov/govuk-frontend/issues/2657) and [its fix](https://github.com/alphagov/govuk-frontend/pull/2677), for the alert inside the element that takes focus
- [GOV.UK: Validation](https://design-system.service.gov.uk/patterns/validation/), for checking only on submit, and "Error: " in the title
- [GOV.UK: Error message](https://design-system.service.gov.uk/components/error-message/), [Password input](https://design-system.service.gov.uk/components/password-input/), [Check answers](https://design-system.service.gov.uk/patterns/check-answers/) and [Radios](https://design-system.service.gov.uk/components/radios/), for keeping values, the one to clear, the review step and revealed questions
- [GOV.UK Frontend: Button](https://raw.githubusercontent.com/alphagov/govuk-frontend/main/packages/govuk-frontend/src/govuk/components/button/button.mjs), for holding off a second press for 1 second
- [Ministry of Justice: Add another](https://design-patterns.service.justice.gov.uk/components/add-another/), for where focus goes as fields are added and removed
- [Baymard: Inline form validation](https://baymard.com/research-articles/inline-form-validation), [Nielsen Norman Group: Errors in forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/) and [Smashing Magazine: Inline validation](https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/), for checking late and clearing early
- [Vaadin: a click that's lost to an error](https://github.com/vaadin/flow-components/issues/5267), for waiting until a press is over
- [Adrian Roselli: Avoid default field validation](https://adrianroselli.com/2019/02/avoid-default-field-validation.html) and [Don't disable form controls](https://adrianroselli.com/2024/02/dont-disable-form-controls.html), for the browser's bubbles and for buttons that stay enabled
- [Nielsen Norman Group: Reset and Cancel buttons](https://www.nngroup.com/articles/reset-and-cancel-buttons/), for leaving Reset out
- [MDN: beforeunload](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event), for what it can't promise
- [Standard Schema](https://standardschema.dev/schema), for one interface to Zod, Valibot and ArkType
- [React Aria: Form](https://react-aria.adobe.com/Form.md), [Base UI: Form](https://base-ui.com/react/components/form.md) and [Radix: Form](https://www.radix-ui.com/primitives/docs/components/form), for a component that shows errors and leaves the values alone
- [TanStack Form: Focus management](https://tanstack.com/form/latest/docs/framework/react/guides/focus-management.md) and [React Hook Form: useForm](https://react-hook-form.com/docs/useform), for what form libraries do and don't do
