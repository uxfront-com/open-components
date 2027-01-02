---
title: Stepper
description: How to build a stepper that shows people which step they're on, what's done and what's left, and takes them back to a step they've reached.
seo:
  title: "Accessible Stepper - Guidelines"
navigation:
  title: Overview
  category: Navigation
---

Steppers show people the steps of a longer task, like a checkout: which one they're on, what's done and what's left. They also take people back to a step they've reached.

A stepper looks like a row of circles, and most of it is easy to get wrong. Think of a finished step that's only told apart by its green, a step that looks like a button and does nothing, or a row of eight names that pushes the form off a phone's screen.

This page walks you through building one the right way. We'll look at:

::card-group
:::card{to="/docs/components/stepper/ui" icon="i-lucide-palette" title="User Interface (UI)"}
How a stepper looks, from its parts and sizes to the line it becomes in a narrow place, the five states of a step and its tokens.
:::

:::card{to="/docs/components/stepper/ux" icon="i-lucide-user" title="User Experience (UX)"}
How a stepper behaves for every person, from when a task needs one to going back, moving on, fixing a mistake and small screens.
:::

:::card{to="/docs/components/stepper/dx" icon="i-lucide-code-xml" title="Developer Experience (DX)"}
How developers use the Stepper, with one typed list of steps, links your router can take and steps that change in place.
:::

:::card{to="/docs/components/stepper/ax" icon="i-lucide-bot" title="Agentic Experience (AX)"}
How agents read, build and check a stepper, from what screen readers say to its contract, its DOM and its tests.
:::
::

## At a glance

The examples on these pages run on the Stepper from [Inkline](https://inkline.io), in the framework you pick. Inkline is a UI library built to follow this standard. You can press the steps and tab through them as you read.

Inkline's Stepper has the standard's names for its props, and spells `aria-labelledby` as `ariaLabelledby`. Name its list with one of `label` and `ariaLabelledby`, since an `aria-label` stays on the root there.

In Vue, you bind the current step with `v-model:value`, where the code on these pages has `v-model`. Inkline's Stepper also adds a `color`, `primary` or `neutral`. Nobody has tried it with a screen reader yet.

The code under each example comes in React, Vue, Svelte, Angular, Solid, Astro and Vanilla, written for a Stepper with the same API in each. Pick yours from the Framework select above the sidebar. Vanilla is plain HTML and JavaScript, so it writes out the markup from the [DOM contract](/docs/components/stepper/ax#deterministic).

With Astro picked, a step that's a button does nothing, since Inkline's Astro preview runs no client code. The compact line still opens. The playground shows React there.

Some people call the up and down buttons of a number field a stepper too. Those are part of a [Number Input](/docs/components/number-input), and this page is about the steps of a task.

::inkline-example{example="stepper/StepperPlayground" title="Stepper playground" controls :height="393"}
::

Beside its controls, the playground has less than 40rem for the Stepper, so it's compact on a wide screen too. Press the line to see the names. Its steps are links with no pages behind them, so pressing one doesn't change the current step.

| Aspect     | Stepper                                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| Element    | A `<div>`, with an `<ol>` of steps in it                                                                    |
| Role       | `list`, on the steps. None on the root                                                                      |
| Name       | `label`, "Steps" by default, or `aria-labelledby`                                                           |
| Each step  | A link or a button once people can go to it, and plain text before that                                     |
| States     | Done, current, not yet, optional and needs a fix, each with a mark and words                                |
| Current    | Exactly one step, with `aria-current="step"`                                                                |
| Keyboard   | `Tab` reaches the steps people can go to. `Enter` goes there, and so does `Space` on a button               |
| Focus      | Stays on the pressed step. In place, your page moves it to the new step's heading                           |
| Small places | Below 40rem of its own width, a row of marks under one line that opens the whole list                     |
| It leaves out | Each step's content, Back and Continue, and what's valid or saved. Those are your page's                  |
| WCAG 2.2   | 1.3.1, 1.3.2, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.2, 2.4.3, 2.4.7, 2.5.2, 2.5.8, 3.3.1, 3.3.7 and 4.1.2 |

A task with fewer than three steps doesn't need one. [When to use one](/docs/components/stepper/ux#when-to-use-one) says what does better.

## Checklist

Here's every rule in one place, along with where it comes from and how to check it. A stepper meets the standard when it meets every **must**, and each **should** is expected unless you have a good reason not to follow it.

The scope says who meets a rule. **Component** rules are met by the Stepper, so they're the ones to check when you build or review one. **Usage** rules are met by the pages around it, like moving focus to a new heading, so they're the ones to check when you review a task. The one **Both** rule is `stepper/error-step`: the Stepper says that a step needs a fix, and its page says what to change.

The basis says where a rule comes from. We follow **WCAG** 2.2 at level AA, and 17 of the 46 rules rest on it and name the success criteria behind them. Two come from **WAI-ARIA** and one from **HTML**. The rest are our own **Open Components** rules, like keeping people from skipping ahead.

A rule that asks for more than its criterion says **beyond** in its basis. There are eight, like `stepper/state-words`. WCAG doesn't ask for a word for each state, and some screen readers say nothing without one.

You'll find the rules for each layer on its page:

- [User Interface (UI) Checklist](/docs/components/stepper/ui#ui-checklist)
- [User Experience (UX) Checklist](/docs/components/stepper/ux#ux-checklist)
- [Developer Experience (DX) Checklist](/docs/components/stepper/dx#dx-checklist)
- [Agentic Experience (AX) Checklist](/docs/components/stepper/ax#ax-checklist)

## Reference implementation

Our Vue 3 reference implementation does its part of every rule on this page. You can copy it into your design system and change how it looks. Keep how it behaves: a word for every state, plain text for a step nobody has reached, and a compact line that opens with no script.

It needs no other component. Copy the Button's [`tokens.css`](/docs/components/button#reference-implementation) into your theme too, since the Stepper reads its colors from there.

The tests are in `Stepper.test.ts`, each named after the rule it checks. To run them, you'll need [Vitest](https://vitest.dev), set to `environment: "jsdom"` and `globals: true`, along with `@testing-library/vue`, `@testing-library/user-event` and `@testing-library/jest-dom`. One of them fills in `StepperInPlaceExample.vue`, a small page with [steps in place](/docs/components/stepper/dx#steps-in-place) that we keep for the tests. Point that one at a page of your own.

::code-collapse
:::code-group
```vue [Stepper.vue]
<script setup lang="ts">
import { computed, onMounted, useAttrs, watch } from "vue";

export interface StepperStep {
  /** The step's key, unique in its list. */
  value: string;
  /** The step's name, a few words long, and the same as its page's heading. */
  label: string;
  /** Whether the step is done, or has something to fix. Leave it out for a step that's still to do. */
  status?: "done" | "error";
  /** Says that people can leave the step out. */
  optional?: boolean;
  /** The step's page. The step is a link to it once people can go there, and a button without one. */
  href?: string;
  /** Whether people can go to the step. By default they can once it has a `status`. */
  reachable?: boolean;
}

export interface StepperLabels {
  current?: string;
  done?: string;
  todo?: string;
  error?: string;
  optional?: string;
  /** The line for narrow places. `{step}` and `{steps}` stand for the current step's number and how many there are. */
  summary?: string;
}

export interface StepperProps {
  /** Every step, in order. */
  steps: Array<StepperStep>;
  /** Names the list, for screen readers. Or point `aria-labelledby` at a visible heading. */
  label?: string;
  /** The words the Stepper adds, in your language. */
  labels?: StepperLabels;
  /** In a row, which goes compact when there's little room, or top to bottom, which never does. */
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
}

const { steps, label = "Steps", labels, orientation = "horizontal", size = "md" } = defineProps<StepperProps>();

/** The current step's value, which `v-model` binds. Without it, the Stepper keeps its own, starting on the first step. */
const model = defineModel<string>();

const WORDS: Required<StepperLabels> = {
  current: "current step",
  done: "done",
  todo: "not done yet",
  error: "needs a fix",
  optional: "optional",
  summary: "Step {step} of {steps}",
};
const word = (key: keyof StepperLabels) => labels?.[key] ?? WORDS[key];

// The name belongs to the list, not to the wrapper around it, so these go to the <ol>
// and everything else, like a class or a router's listener, to the root.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const NAMING = new Set(["aria-label", "aria-labelledby"]);
// Attrs aren't reactive, so these run on every render.
const rootAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([key]) => !NAMING.has(key)));
const listAttrs = () => {
  const labelledby = attrs["aria-labelledby"] as string | undefined;
  const name = (attrs["aria-label"] as string | undefined) ?? label;
  return labelledby ? { "aria-labelledby": labelledby } : { "aria-label": name };
};

// A place and not a value, so exactly one step is current even when two share a value.
const current = computed(() => Math.max(0, steps.findIndex((step) => step.value === model.value)));

const statusOf = (step: StepperStep) => step.status ?? "todo";
const canReach = (step: StepperStep) => step.reachable ?? Boolean(step.status);

// A step nobody has reached is text. A disabled button would be a stop that leads nowhere.
function elementOf(step: StepperStep) {
  if (!canReach(step)) {
    return "span";
  }
  return step.href ? "a" : "button";
}

// A link goes to its page, and the page says which step is current. Only a button sets it here.
function onClick(step: StepperStep, index: number) {
  if (elementOf(step) === "button" && index !== current.value) {
    model.value = step.value;
  }
}

/** What shows under the name. */
const noteOf = (step: StepperStep) =>
  [step.optional && word("optional"), step.status === "error" && word("error")].filter(Boolean).join(", ");

/**
 * Every state in words, for people who hear the step, since `aria-current` alone is silent in some
 * screen readers and nothing in ARIA means "done". The words that show come first, so the name
 * people hear starts with the one they see.
 */
function wordsOf(step: StepperStep, isCurrent: boolean) {
  const status = statusOf(step);
  const said = [
    noteOf(step),
    status === "done" && word("done"),
    // "current step" already says it isn't done.
    status === "todo" && !isCurrent && word("todo"),
    isCurrent && word("current"),
  ];
  return said.filter(Boolean).join(", ");
}

const summary = computed(() =>
  word("summary")
    .replaceAll("{steps}", String(steps.length))
    .replaceAll("{step}", String(current.value + 1)),
);
const failed = computed(() => steps.filter((step) => step.status === "error"));

// One string, so new step objects with the same mistake don't repeat the warning.
const mistakes = computed(() => {
  const values = steps.map((step) => step.value);
  const repeated = values.find((value, index) => values.indexOf(value) !== index);
  return [
    steps.length < 2 && "has fewer than two steps: a task this short needs none.",
    repeated !== undefined && `has two steps with the value "${repeated}": give each its own.`,
    model.value !== undefined &&
      !values.includes(model.value) &&
      `has no step with the value "${model.value}", so it shows the first one as current.`,
  ]
    .filter(Boolean)
    .join("\n");
});
onMounted(() => {
  if (import.meta.env.DEV) {
    watch(mistakes, (text) => text && text.split("\n").forEach((line) => console.warn(`[Stepper] ${line}`)), {
      immediate: true,
    });
  }
});
</script>

<template>
  <div v-bind="rootAttrs()" class="stepper" :data-orientation="orientation" :data-size="size">
    <!-- Only the compact layout shows it. Native, so it opens before any script runs. The list stays
         out of it, since a closed one would hide the list from the wide layout too. -->
    <details data-slot="summary">
      <summary data-slot="trigger">
        <!-- The spaces keep the parts apart for screen readers, as in "Step 2 of 3 Address". -->
        <span data-slot="count">{{ summary }}</span>{{ " " }}<span data-slot="name">{{ steps[current]?.label }}</span>
        <template v-for="step in failed" :key="step.value"
          >{{ " " }}<span data-slot="problem">{{ step.label }}, {{ word("error") }}</span></template
        >
      </summary>
    </details>
    <!-- role="list" keeps it a list in Safari, which drops the role from a list without markers. -->
    <ol data-slot="list" role="list" v-bind="listAttrs()">
      <li
        v-for="(step, index) in steps"
        :key="step.value"
        data-slot="step"
        :data-status="statusOf(step)"
        :data-current="index === current ? '' : undefined"
        :data-optional="step.optional ? '' : undefined"
      >
        <!-- aria-current goes here and not on the <li>, where TalkBack says nothing for it. -->
        <component
          :is="elementOf(step)"
          data-slot="control"
          :type="elementOf(step) === 'button' ? 'button' : undefined"
          :href="elementOf(step) === 'a' ? step.href : undefined"
          :aria-current="index === current ? 'step' : undefined"
          @click="onClick(step, index)"
        >
          <span data-slot="content">
            <span data-slot="marker">
              <span data-slot="number">{{ index + 1 }}</span>
              <svg v-if="step.status" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
                <path :d="step.status === 'done' ? 'm3.5 8.5 3 3 6-7' : 'M8 3v6m0 3v.5'" />
              </svg> </span
            >{{ " "
            }}<span data-slot="label">{{ step.label }}</span
            ><span data-slot="state">, {{ wordsOf(step, index === current) }}</span>
            <!-- The state already says it, so screen readers would hear it twice. -->
            <span v-if="noteOf(step)" data-slot="note" aria-hidden="true">{{ noteOf(step) }}</span>
          </span>
        </component>
      </li>
    </ol>
  </div>
</template>

<style scoped>
/* The same layer order as Tailwind CSS. The stepper's styles go in `components`,
   so a class of yours that sets its variables wins without any specificity tricks. */
@layer theme, base, components, utilities;

@layer components {
  .stepper {
    --stepper--font-size: 0.875rem;
    /* The space around a mark, before its name and before the line to the next one. */
    --stepper--gap: 0.5rem;
    /* At least 24px, since it's all there is to press in the compact layout. */
    --stepper--marker--size: 1.75rem;
    /* Softer than the text, and still at least 3:1 against the page. */
    --stepper--marker--border-color: color-mix(in srgb, var(--color--neutral-text) 65%, transparent);
    --stepper--note--font-size: 0.75rem;
    --stepper--note--color: color-mix(in srgb, var(--color--neutral-text) 80%, transparent);
    --stepper--current--color: var(--color--primary);
    --stepper--done--background: var(--color--primary);
    --stepper--done--color: var(--color--primary-contrast);
    --stepper--error--background: var(--color--error);
    --stepper--error--color: var(--color--error-contrast);
    --stepper--error--note--color: var(--color--error-text);
    /* Decoration: the marks and the words already say what's done. */
    --stepper--line--color: color-mix(in srgb, var(--color--neutral-text) 30%, transparent);

    /* The layout goes by the stepper's own width, in a sidebar or a dialog too. */
    container-type: inline-size;
    /* A container has no width from its content, so in a parent that shrinks to fit it would have none. */
    contain-intrinsic-inline-size: 18rem;
    box-sizing: border-box;
    min-width: 0;
    max-width: 100%;
    color: var(--color--neutral-text);
    font-size: var(--stepper--font-size);
    line-height: 1.5;
    /* Long words, like a German compound, wrap rather than overflow. The page's `lang` gives them a
       hyphen, and a language the browser can't hyphenate still wraps. */
    overflow-wrap: anywhere;
    hyphens: auto;
    hyphenate-limit-chars: 10;
  }
  .stepper[data-size="sm"] {
    --stepper--font-size: 0.75rem;
    --stepper--marker--size: 1.5rem;
    --stepper--note--font-size: 0.6875rem;
  }
  .stepper[data-size="lg"] {
    --stepper--font-size: 1rem;
    --stepper--gap: 0.75rem;
    --stepper--marker--size: 2.25rem;
    --stepper--note--font-size: 0.875rem;
  }

  /* Top to bottom is where every layout starts: the vertical one, and the compact one once it's open. */
  .stepper [data-slot="list"] {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .stepper [data-slot="step"] {
    position: relative;
    box-sizing: border-box;
    min-width: 0;
    margin: 0;
    padding: 0;
  }
  .stepper [data-slot="step"]:not(:last-child) {
    padding-block-end: 1.25rem;
  }
  .stepper [data-slot="control"] {
    display: block;
    box-sizing: border-box;
    width: fit-content;
    min-width: 1.5rem;
    max-width: 100%;
    min-height: 1.5rem;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-align: start;
    text-decoration: none;
  }
  .stepper :is(a, button)[data-slot="control"] {
    cursor: pointer;
  }
  .stepper [data-slot="content"] {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: var(--stepper--gap);
    align-items: start;
  }

  /* The line to the next step. A border, since forced colors take a background away. */
  .stepper [data-slot="step"]:not(:last-child)::after {
    content: "";
    position: absolute;
    inset-block: calc(var(--stepper--marker--size) + 0.375rem) 0.375rem;
    inset-inline-start: calc(var(--stepper--marker--size) / 2 - 0.5px);
    border-inline-start: 1px solid var(--stepper--line--color);
    pointer-events: none;
  }

  .stepper [data-slot="marker"] {
    display: grid;
    grid-row: 1 / span 2;
    place-items: center;
    box-sizing: border-box;
    width: var(--stepper--marker--size);
    height: var(--stepper--marker--size);
    border: 1px solid var(--stepper--marker--border-color);
    border-radius: 50%;
    font-size: var(--stepper--font-size);
    font-variant-numeric: tabular-nums;
    line-height: 1;
    /* A number of two digits stays on one line. */
    overflow-wrap: normal;
  }
  .stepper [data-slot="marker"] > svg {
    width: 62.5%;
    height: 62.5%;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .stepper [data-slot="label"] {
    grid-column: 2;
    /* Level with the middle of the mark. */
    padding-block-start: max(0px, (var(--stepper--marker--size) - 1.5em) / 2);
  }
  .stepper [data-slot="note"] {
    grid-column: 2;
    color: var(--stepper--note--color);
    font-size: var(--stepper--note--font-size);
  }

  /* Each state has a look of its own without its color: a check, an exclamation mark, a dashed
     outline, a heavy one for the current step and a plain one for a step not done yet. */
  .stepper [data-optional][data-status="todo"] [data-slot="marker"] {
    border-style: dashed;
  }
  .stepper [data-status="done"] [data-slot="marker"] {
    border-color: var(--stepper--done--background);
    background: var(--stepper--done--background);
    color: var(--stepper--done--color);
  }
  .stepper [data-status="error"] [data-slot="marker"] {
    border-color: var(--stepper--error--background);
    background: var(--stepper--error--background);
    color: var(--stepper--error--color);
  }
  .stepper [data-status="error"] [data-slot="note"] {
    color: var(--stepper--error--note--color);
  }
  /* Not filled, so the heavy outline shows on a step that's done or failed too. */
  .stepper [data-current] [data-slot="marker"] {
    border-width: 3px;
    border-color: var(--stepper--current--color);
    background: transparent;
    color: inherit;
    font-weight: 700;
  }
  .stepper [data-current][data-status="error"] [data-slot="marker"] {
    border-color: var(--stepper--error--background);
  }
  .stepper [data-current] [data-slot="label"] {
    font-weight: 700;
  }

  /* Around the mark, clear of the lines, and in the same place in every layout. */
  .stepper [data-slot="control"]:focus-visible {
    outline: none;
  }
  .stepper [data-slot="control"]:focus-visible [data-slot="marker"] {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .stepper [data-slot="control"]:focus-visible [data-slot="label"] {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  @media (hover: hover) {
    .stepper :is(a, button)[data-slot="control"]:hover [data-slot="label"] {
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
  }

  /* Out of sight, and still read by screen readers. A mark with an icon keeps its number this way. */
  .stepper [data-slot="state"],
  .stepper [data-slot="step"]:not([data-status="todo"]) [data-slot="number"] {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .stepper [data-slot="summary"] {
    display: none;
  }
  .stepper [data-slot="trigger"] {
    display: block;
    position: relative;
    box-sizing: border-box;
    min-height: 1.5rem;
    margin-block-end: 0.75rem;
    padding-inline-end: 1.5rem;
    border-radius: 0.125rem;
    list-style: none;
    cursor: pointer;
  }
  .stepper [data-slot="trigger"]::-webkit-details-marker {
    display: none;
  }
  /* An arrow that says the line opens. Two borders, so it survives forced colors. */
  .stepper [data-slot="trigger"]::after {
    content: "";
    position: absolute;
    inset-block-start: 0.375em;
    inset-inline-end: 0.375rem;
    width: 0.4375rem;
    height: 0.4375rem;
    border: solid currentColor;
    border-width: 0 1.5px 1.5px 0;
    rotate: 45deg;
  }
  .stepper [data-slot="summary"][open] > [data-slot="trigger"]::after {
    inset-block-start: 0.625em;
    rotate: 225deg;
  }
  .stepper [data-slot="trigger"]:focus-visible {
    outline: 2px solid var(--color--focus);
    outline-offset: 2px;
  }
  .stepper [data-slot="name"] {
    font-weight: 700;
  }
  .stepper [data-slot="problem"] {
    display: block;
    color: var(--stepper--error--note--color);
  }

  /* Compact: the line, over a row of marks. Opening the line brings back every name and note. */
  @container (width < 40rem) {
    .stepper[data-orientation="horizontal"] > [data-slot="summary"] {
      display: block;
    }
    .stepper[data-orientation="horizontal"] > [data-slot="summary"]:not([open]) + [data-slot="list"] {
      flex-flow: row wrap;
      row-gap: 0.5rem;

      [data-slot="step"] {
        flex: 1 0 auto;
        padding: 0;
      }
      [data-slot="step"]:last-child {
        flex-grow: 0;
      }
      [data-slot="step"]:not(:last-child) {
        /* Room for the focus ring between two marks. */
        padding-inline-end: 0.375rem;
      }
      [data-slot="step"]:not(:last-child)::after {
        inset-block: calc(var(--stepper--marker--size) / 2) auto;
        inset-inline: calc(var(--stepper--marker--size) + 0.375rem) 0.375rem;
        border-block-start: 1px solid var(--stepper--line--color);
        border-inline-start: 0;
      }
      [data-slot="content"] {
        display: block;
      }
      [data-slot="label"],
      [data-slot="note"] {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    }
  }

  /* With room, a row, with each name under its mark. */
  @container (width >= 40rem) {
    .stepper[data-orientation="horizontal"] > [data-slot="list"] {
      flex-direction: row;

      [data-slot="step"] {
        flex: 1 1 0;
        padding: 0 0.25rem;
      }
      [data-slot="control"] {
        margin-inline: auto;
        text-align: center;
      }
      [data-slot="content"] {
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      [data-slot="label"] {
        padding-block-start: 0.375rem;
      }
      [data-slot="step"]:not(:last-child)::after {
        inset-block: calc(var(--stepper--marker--size) / 2) auto;
        inset-inline-start: calc(50% + var(--stepper--marker--size) / 2 + var(--stepper--gap));
        width: calc(100% - var(--stepper--marker--size) - 2 * var(--stepper--gap));
        border-block-start: 1px solid var(--stepper--line--color);
        border-inline-start: 0;
      }
    }
  }

  @media (forced-colors: active) {
    .stepper [data-slot="marker"],
    .stepper [data-status] [data-slot="marker"] {
      border-color: currentColor;
      color: inherit;
    }
    .stepper [data-slot="control"]:focus-visible [data-slot="marker"],
    .stepper [data-slot="trigger"]:focus-visible {
      outline-color: Highlight;
    }
  }
}
</style>
```

```ts [Stepper.test.ts]
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import StepperInPlaceExample from "~/components/content/stepper/examples/StepperInPlaceExample.vue";
import Stepper from "./Stepper.vue";
import type { StepperStep } from "./Stepper.vue";
import source from "./Stepper.vue?raw";

// One step in each state: done, failed, current, optional and not done yet.
const STEPS: Array<StepperStep> = [
  { value: "cart", label: "Cart", status: "done" },
  { value: "address", label: "Address", status: "error" },
  { value: "delivery", label: "Delivery", reachable: true },
  { value: "gift", label: "Gift note", optional: true },
  { value: "payment", label: "Payment" },
];
const LINKS = STEPS.map((step) => ({ ...step, href: `/checkout/${step.value}` }));

let warn: MockInstance;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
});

const mount = (props: Record<string, unknown> = {}) =>
  render(Stepper, { props: { steps: STEPS, modelValue: "delivery", ...props } });

const items = () => screen.getAllByRole("listitem");
const control = (index: number) => items()[index]!.querySelector<HTMLElement>('[data-slot="control"]')!;
const slot = (container: Element, name: string) => container.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
// What screen readers read: the text, leaving out what's hidden from them.
const heard = (step: HTMLElement) => {
  const copy = step.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.remove());
  return copy.textContent!.replaceAll(/\s+/g, " ").trim();
};
const currentSteps = (container: Element) => [...container.querySelectorAll("[aria-current]")];

describe("Stepper", () => {
  describe("stepper/target-size", () => {
    it("draws no mark smaller than 24px in any size, and keeps every step and the line at least that tall", () => {
      // jsdom has no layout, so this reads the styles. A test in the browser measures them.
      const marks = [...source.matchAll(/--stepper--marker--size: ([\d.]+)rem/g)].map(([, rem]) => Number(rem));
      expect(marks).toHaveLength(3);
      expect(Math.min(...marks)).toBeGreaterThanOrEqual(1.5);
      expect(source).toMatch(/\[data-slot="control"\] \{[^}]*min-width: 1\.5rem;[^}]*min-height: 1\.5rem;/);
      expect(source).toMatch(/\[data-slot="trigger"\] \{[^}]*min-height: 1\.5rem;/);
    });
  });

  describe("stepper/nothing-hidden", () => {
    it("has a native line that opens, with the whole list right after it and never inside it", () => {
      const { container } = mount();
      const line = slot(container, "summary");
      expect(line.tagName).toBe("DETAILS");
      expect(line).not.toHaveAttribute("open");
      expect(line.firstElementChild!.tagName).toBe("SUMMARY");
      expect(line.nextElementSibling).toBe(screen.getByRole("list"));
      expect(within(line).queryByRole("list")).toBeNull();
      expect(items()).toHaveLength(STEPS.length);
    });

    it("says the current step's number and whole name in the line, and names each step that needs a fix", () => {
      const { container } = mount();
      expect(heard(slot(container, "trigger"))).toBe("Step 3 of 5 Delivery Address, needs a fix");
    });

    it("stays as people left it when the step changes", async () => {
      const { container } = render(Stepper, { props: { steps: STEPS } });
      const line = slot(container, "summary") as HTMLDetailsElement;
      line.open = true;
      await userEvent.click(control(1));
      expect(line.open).toBe(true);
      expect(heard(slot(container, "trigger"))).toContain("Step 2 of 5 Address");
    });
  });

  describe("stepper/goes-back", () => {
    it.each([
      ["a click", (step: HTMLElement) => userEvent.click(step)],
      ["a tap", (step: HTMLElement) => userEvent.pointer({ keys: "[TouchA]", target: step })],
      ["Enter", (step: HTMLElement) => (step.focus(), userEvent.keyboard("{Enter}"))],
      ["Space", (step: HTMLElement) => (step.focus(), userEvent.keyboard(" "))],
    ])("goes to a step people have reached with %s, and says so once", async (_, press) => {
      const { emitted } = mount();
      await press(control(0));
      expect(emitted("update:modelValue")).toEqual([["cart"]]);
    });

    it("says nothing when people press the step they're on", async () => {
      const { emitted } = mount();
      await userEvent.click(control(2));
      expect(emitted("update:modelValue")).toBeUndefined();
    });

    it("fires nothing for the first step when no value is set, since it's already the current one", async () => {
      const { emitted } = mount({ modelValue: undefined });
      expect(control(0)).toHaveAttribute("aria-current", "step");
      await userEvent.click(control(0));
      expect(emitted("update:modelValue")).toBeUndefined();
    });

    it("links a step to its page once people can go there", () => {
      mount({ steps: LINKS });
      expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
        "/checkout/cart",
        "/checkout/address",
        "/checkout/delivery",
      ]);
      expect(screen.queryByRole("button")).toBeNull();
    });
  });

  describe("stepper/not-ahead", () => {
    it("shows a step nobody has reached as plain text, with no tab stop and nothing to press", async () => {
      const { emitted } = mount();
      for (const index of [3, 4]) {
        expect(control(index).tagName).toBe("SPAN");
        expect(control(index)).not.toHaveAttribute("tabindex");
        await userEvent.click(control(index));
      }
      expect(emitted("update:modelValue")).toBeUndefined();

      control(2).focus();
      await userEvent.tab();
      expect(document.body).toHaveFocus();
    });

    it("lets reachable win over the status, both ways, and gives a step with an href no link before that", () => {
      mount({
        steps: [
          { value: "a", label: "A", status: "done", reachable: false, href: "/a" },
          { value: "b", label: "B", href: "/b" },
          { value: "c", label: "C", reachable: true, href: "/c" },
        ],
        modelValue: "b",
      });
      expect([0, 1, 2].map((index) => control(index).tagName)).toEqual(["SPAN", "SPAN", "A"]);
      expect(control(0)).not.toHaveAttribute("href");
    });
  });

  describe("stepper/acts-on-release", () => {
    it("does nothing on the press, and goes on the release", async () => {
      const { emitted } = mount();
      const user = userEvent.setup();
      await user.pointer({ keys: "[MouseLeft>]", target: control(0) });
      expect(emitted("update:modelValue")).toBeUndefined();
      await user.pointer({ keys: "[/MouseLeft]", target: control(0) });
      expect(emitted("update:modelValue")).toEqual([["cart"]]);
    });
  });

  describe("stepper/keeps-focus", () => {
    it("keeps the pressed step's element and its focus, when the page hands over new steps too", async () => {
      const value = ref("two");
      render({
        // New objects each time, as an app that works out each status does.
        render: () =>
          h(Stepper, {
            modelValue: value.value,
            "onUpdate:modelValue": (next?: string) => (value.value = next!),
            steps: ["one", "two", "three"].map((name) => ({
              value: name,
              label: name,
              status: name === value.value ? undefined : ("done" as const),
              reachable: true,
            })),
          }),
      });
      const pressed = control(0);
      pressed.focus();
      await userEvent.keyboard("{Enter}");
      expect(pressed).toHaveAttribute("aria-current", "step");
      expect(control(0)).toBe(pressed);
      expect(pressed).toHaveFocus();
    });

    it("leaves focus to the page, which can move it to the new step's heading", async () => {
      render(StepperInPlaceExample);
      await userEvent.type(screen.getByLabelText("Full name"), "Ada Lovelace");
      await userEvent.click(screen.getByRole("button", { name: "Continue" }));
      expect(screen.getByRole("heading", { name: "Address" })).toHaveFocus();
      await userEvent.click(screen.getByRole("button", { name: /Your details/ }));
      expect(screen.getByRole("heading", { name: "Your details" })).toHaveFocus();
      // What people typed is still there, and so is the way forward.
      expect(screen.getByLabelText("Full name")).toHaveValue("Ada Lovelace");
      expect(screen.getByRole("button", { name: /Address/ })).toBeInTheDocument();
    });
  });

  describe("stepper/error-step", () => {
    it("says a step needs a fix in words that show, in the line too, and lets people go to it", () => {
      const { container } = mount();
      expect(screen.getByRole("button", { name: "2 Address, needs a fix" })).toBe(control(1));
      expect(slot(items()[1]!, "note")).toHaveTextContent("needs a fix");
      expect(slot(container, "problem")).toHaveTextContent("Address, needs a fix");
    });
  });

  describe("stepper/before-script", () => {
    it("has every name, every state and working links in the server's markup", async () => {
      const page = document.createElement("div");
      page.innerHTML = await renderToString(createSSRApp(Stepper, { steps: LINKS, modelValue: "delivery" }));
      const steps = [...page.querySelectorAll("li")];
      expect(steps.map(heard)).toEqual([
        "1 Cart, done",
        "2 Address, needs a fix",
        "3 Delivery, current step",
        "4 Gift note, optional, not done yet",
        "5 Payment, not done yet",
      ]);
      expect([...page.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
        "/checkout/cart",
        "/checkout/address",
        "/checkout/delivery",
      ]);
      expect(slot(page, "trigger").tagName).toBe("SUMMARY");
    });
  });

  describe("stepper/controllable", () => {
    it("follows the value the page sets, without an event", async () => {
      const { rerender, emitted } = mount();
      await rerender({ modelValue: "gift" });
      expect(control(3)).toHaveAttribute("aria-current", "step");
      expect(emitted("update:modelValue")).toBeUndefined();
    });

    it("keeps its own value when it isn't bound, starting on the first step", async () => {
      render(Stepper, { props: { steps: STEPS } });
      expect(control(0)).toHaveAttribute("aria-current", "step");
      await userEvent.click(control(1));
      expect(control(1)).toHaveAttribute("aria-current", "step");
    });
  });

  describe("stepper/app-decides", () => {
    it("never works out that a step is done from where the current one is", () => {
      mount({ steps: STEPS.map(({ value, label }) => ({ value, label })), modelValue: "payment" });
      expect(items().map((step) => step.getAttribute("data-status"))).toEqual(STEPS.map(() => "todo"));
      expect(heard(items()[0]!)).toBe("1 Cart, not done yet");
    });
  });

  describe("stepper/one-current", () => {
    it.each([
      ["the value a step has", STEPS, "delivery", 2],
      ["a value no step has", STEPS, "nope", 0],
      ["no value", STEPS, undefined, 0],
      ["a value two steps share", [STEPS[4]!, STEPS[0]!, STEPS[0]!], "cart", 1],
    ])("marks one step with %s", (_, steps, modelValue, index) => {
      const { container } = render(Stepper, { props: { steps, modelValue } });
      expect(currentSteps(container)).toEqual([control(index)]);
      expect(container.querySelectorAll("[data-current]")).toHaveLength(1);
    });
  });

  describe("stepper/root-element", () => {
    it("puts classes, attributes and listeners on the root, where a router can take a link's click", async () => {
      const visited: Array<string> = [];
      const { container } = mount({
        steps: LINKS,
        id: "checkout",
        class: "mine",
        onClick: (event: MouseEvent) => {
          const link = (event.target as Element).closest("a");
          if (link) {
            event.preventDefault();
            visited.push(link.getAttribute("href")!);
          }
        },
      });
      const root = container.firstElementChild!;
      expect(root).toHaveClass("stepper", "mine");
      expect(root).toHaveAttribute("id", "checkout");
      await userEvent.click(screen.getByRole("link", { name: /Cart/ }));
      expect(visited).toEqual(["/checkout/cart"]);
    });
  });

  describe("stepper/dev-warnings", () => {
    it("warns about a value no step has, two steps with one value, and fewer than two steps", async () => {
      const said = () =>
        warn.mock.calls.map(([message]) => String(message)).filter((message) => message.startsWith("[Stepper]"));
      const { rerender } = mount();
      render(Stepper, { props: { steps: STEPS } });
      expect(said()).toEqual([]);

      await rerender({ modelValue: "nope" });
      expect(said()).toEqual([expect.stringContaining('"nope"')]);
      // New objects with the same mistake don't say it again.
      await rerender({ steps: [...STEPS] });
      expect(said()).toHaveLength(1);
      warn.mockClear();
      mount({ steps: [...STEPS, STEPS[2]] });
      expect(said()).toEqual([expect.stringContaining('"delivery"')]);
      warn.mockClear();
      mount({ steps: [STEPS[2]] });
      expect(said()).toEqual([expect.stringContaining("fewer than two steps")]);
    });
  });

  describe("stepper/named-list", () => {
    it('is an ordered list named "Steps", or by your label', async () => {
      const { rerender } = mount();
      const list = screen.getByRole("list", { name: "Steps" });
      expect(list.tagName).toBe("OL");
      expect(list).toHaveAttribute("role", "list");
      await rerender({ label: "Checkout" });
      expect(list).toHaveAccessibleName("Checkout");
    });

    it("takes an aria-label too, on the list and not on the root", () => {
      const { container } = mount({ "aria-label": "Your order" });
      expect(screen.getByRole("list", { name: "Your order" }).tagName).toBe("OL");
      expect(container.querySelector(".stepper")).not.toHaveAttribute("aria-label");
    });

    it("takes its name from a heading on the page", () => {
      const { container } = render({
        render: () => [
          h("h2", { id: "title" }, "Your order"),
          h(Stepper, { steps: STEPS, modelValue: "cart", "aria-labelledby": "title" }),
        ],
      });
      expect(screen.getByRole("list", { name: "Your order" })).not.toHaveAttribute("aria-label");
      expect(container.querySelector(".stepper")).not.toHaveAttribute("aria-labelledby");
    });
  });

  describe("stepper/reading-order", () => {
    it("has the steps in the page in their own order, numbered from 1", () => {
      mount();
      expect(items().map((step) => slot(step, "label").textContent)).toEqual(STEPS.map((step) => step.label));
      expect(items().map((step) => slot(step, "number").textContent)).toEqual(["1", "2", "3", "4", "5"]);
    });
  });

  describe("stepper/current-step", () => {
    it.each([
      ["link", LINKS, "A"],
      ["button", STEPS, "BUTTON"],
      ["text", STEPS.map(({ value, label }) => ({ value, label })), "SPAN"],
    ])("has aria-current on the current step's %s, and never on its list item", (_, steps, tag) => {
      const { container } = mount({ steps });
      expect(currentSteps(container)).toEqual([control(2)]);
      expect(control(2).tagName).toBe(tag);
      expect(control(2)).toHaveAttribute("aria-current", "step");
    });
  });

  describe("stepper/state-look", () => {
    it("draws a check on a done step and an exclamation mark on a failed one, hidden from screen readers", () => {
      // jsdom has no layout, so this tells the icons apart. A test in the browser compares the looks.
      const { container } = mount();
      const icons = items().map((step) => step.querySelector("path")?.getAttribute("d"));
      const [check, exclamation] = ["m3.5 8.5 3 3 6-7", "M8 3v6m0 3v.5"];
      expect(icons).toEqual([check, exclamation, undefined, undefined, undefined]);
      container.querySelectorAll("svg").forEach((icon) => expect(icon).toHaveAttribute("aria-hidden", "true"));
    });
  });

  describe("stepper/state-words", () => {
    it("says each state in words of its own", () => {
      mount();
      expect(items().map(heard)).toEqual([
        "1 Cart, done",
        "2 Address, needs a fix",
        "3 Delivery, current step",
        "4 Gift note, optional, not done yet",
        "5 Payment, not done yet",
      ]);
    });

    it("says both when a step is current and done, or current, failed and optional", () => {
      mount({ modelValue: "cart" });
      expect(heard(items()[0]!)).toBe("1 Cart, done, current step");
      const both = { value: "gift", label: "Gift note", optional: true, status: "error" as const };
      render(Stepper, { props: { steps: [both, STEPS[4]!] } });
      expect(heard(items()[5]!)).toBe("1 Gift note, optional, needs a fix, current step");
    });

    it("says them in your words, and keeps ours for any you leave out", () => {
      const { container } = mount({
        labels: { done: "erledigt", error: "bitte korrigieren", current: undefined, summary: "Schritt {step} von {steps}" },
      });
      expect(items().slice(0, 3).map(heard)).toEqual([
        "1 Cart, erledigt",
        "2 Address, bitte korrigieren",
        "3 Delivery, current step",
      ]);
      expect(heard(slot(container, "trigger"))).toBe("Schritt 3 von 5 Delivery Address, bitte korrigieren");
    });
  });

  describe("stepper/no-tab-roles", () => {
    it("has no tablist, tab or tabpanel", () => {
      const { container } = mount();
      expect(container.querySelector('[role^="tab"]')).toBeNull();
    });
  });

  describe("stepper/role-and-name", () => {
    it("names each native button by its number, its name and its state", () => {
      mount();
      expect(screen.getAllByRole("button").map((button) => button.tagName)).toEqual(["BUTTON", "BUTTON", "BUTTON"]);
      expect(screen.getByRole("button", { name: "1 Cart, done" })).toHaveAttribute("type", "button");
      expect(screen.getByRole("button", { name: "3 Delivery, current step" })).toBeInTheDocument();
    });

    it("names each native link the same way", () => {
      mount({ steps: LINKS });
      expect(screen.getByRole("link", { name: "2 Address, needs a fix" })).toBe(control(1));
    });
  });

  describe("stepper/no-announcement", () => {
    it("has no live region, before and after a step changes", async () => {
      // The Button leaves its empty region in the page, so this starts without it.
      document.querySelectorAll('[role="status"]').forEach((el) => el.remove());
      const { container } = render(Stepper, { props: { steps: STEPS } });
      await userEvent.click(control(1));
      expect(container.querySelector('[aria-live], [role="status"], [role="alert"], output')).toBeNull();
      expect(document.querySelector('[role="status"]')).toBeNull();
    });
  });

  describe("stepper/deterministic-dom", () => {
    it("renders the same markup twice, on the server too, with no generated IDs", async () => {
      const app = () => createSSRApp(Stepper, { steps: LINKS, modelValue: "delivery" });
      const html = await renderToString(app());
      expect(await renderToString(app())).toBe(html);
      expect(html).not.toMatch(/\bid=/);
    });

    it("takes over the server's markup without changing an element", async () => {
      const app = () => createSSRApp(Stepper, { steps: STEPS, modelValue: "delivery" });
      const page = document.createElement("div");
      page.innerHTML = await renderToString(app());
      const before = [...page.querySelectorAll("*")];
      app().mount(page);
      await nextTick();
      expect([...page.querySelectorAll("*")]).toEqual(before);
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe("stepper/data-attributes", () => {
    it("mirrors its direction and size on the root, and each step's status on the step", async () => {
      const { container, rerender } = mount();
      const root = container.firstElementChild!;
      expect(root).toHaveAttribute("data-orientation", "horizontal");
      expect(root).toHaveAttribute("data-size", "md");
      await rerender({ orientation: "vertical", size: "lg" });
      expect(root).toHaveAttribute("data-orientation", "vertical");
      expect(root).toHaveAttribute("data-size", "lg");
      expect(items().map((step) => step.getAttribute("data-status"))).toEqual(["done", "error", "todo", "todo", "todo"]);
      expect(items().findIndex((step) => step.hasAttribute("data-current"))).toBe(2);
      expect(items().findIndex((step) => step.hasAttribute("data-optional"))).toBe(3);
    });

    it("marks its parts with data-slot, in order", () => {
      const { container } = mount();
      const parts = [...container.querySelectorAll("[data-slot]")].map((part) => part.getAttribute("data-slot"));
      expect([...new Set(parts)]).toEqual([
        "summary",
        "trigger",
        "count",
        "name",
        "problem",
        "list",
        "step",
        "control",
        "content",
        "marker",
        "number",
        "label",
        "state",
        "note",
      ]);
    });
  });
});
```
:::
::

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/)
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/), for `aria-current="step"`, and for a `tablist` as a list of tabs that each have a panel
- [W3C technique ARIA26](https://w3c.github.io/wcag/techniques/aria/ARIA26), for `aria-current="step"` on the link inside a list of steps
- [W3C tutorial: Multi-page forms](https://www.w3.org/WAI/tutorials/forms/multi-page/), for the ordered list, the words for each state and a title that starts with the step
- [W3C draft for WCAG 3: Current step indicated](https://w3c.github.io/wcag3/informative/layout/user-orientation/current-step-indicated/), for a label and `aria-current` together
- [WAI-ARIA Authoring Practices: Patterns](https://www.w3.org/WAI/ARIA/apg/patterns/), which have none for a stepper
- [HTML Standard: the details element](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element), for a line that opens with no script
- [Understanding SC 1.3.1: Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) and [1.3.2: Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html), for the list and its order
- [Understanding SC 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), for states that differ by more than color
- [Understanding SC 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [1.4.11: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), for the names, the marks and the focus ring
- [Understanding SC 1.4.10: Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), for no sideways scroll at 320px, and for content that can move as long as people can still get to it
- [Understanding SC 1.4.4: Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [1.4.12: Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), for text that grows and is never clipped
- [Understanding SC 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.5.2: Pointer Cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) and [4.1.2: Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), for native links and buttons
- [Understanding SC 2.4.2: Page Titled](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html), for a title that changes in place too
- [Understanding SC 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), for the pressed step's focus, the new heading's and the ring
- [Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), for marks of at least 24px
- [Understanding SC 3.2.3: Consistent Navigation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html), for keeping it in the same place on every page
- [Understanding SC 3.3.1: Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), [3.3.4: Error Prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) and [3.3.7: Redundant Entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html), for a step that needs a fix, a last look before sending and answers nobody types twice
- [Understanding SC 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), which leaves out a change that moves focus, so there's nothing to announce
- [a11ysupport.io: aria-current](https://a11ysupport.io/tests/tech__aria__aria-current) and [a11ied: aria-current="step"](https://hypothesi.github.io/a11ied/compatibility/tests/aria-current-step/), for what each screen reader says
- [Scott O'Hara: "Fixing" Lists](https://www.scottohara.me/blog/2019/01/12/lists-and-safari.html), for `role="list"` in Safari
- [GOV.UK: Question pages](https://design-system.service.gov.uk/patterns/question-pages/), for starting with no indicator, and for "Step 2 of 4"
- [GOV.UK: Case studies on a live service](https://userresearch.blog.gov.uk/2014/09/17/6-case-studies-using-research-and-data-to-improve-a-live-service/), for people who expect to go back with it
- [GOV.UK: Do less](https://designnotes.blog.gov.uk/2014/07/07/do-less-problems-as-shared-spaces/), for completion rates that stayed the same without one
- [UX Reference: Step progress](https://uxreference.com/forms/step-progress), for the experiments nobody has published
- [Baymard: Progress indicators](https://baymard.com/blog/progress-indicator-ui-ux), for people who press earlier steps in a checkout
- [NN/g: Wizards](https://www.nngroup.com/articles/wizards/), for showing the steps, and for no step before the ones it needs
- [VA.gov: Navigation progress indicator](https://design.va.gov/components/form/progress-indicator/navigation), for a component that leaves saving and focus to the app, steps that are text until people reach them, and a list that collapses on small screens
- [USWDS: Step indicator](https://designsystem.digital.gov/components/step-indicator/), for three steps as the least
- [Carbon: Progress indicator](https://www.carbondesignsystem.com/building-blocks/core/components/progress-indicator/guidelines), for the same, and for the vertical layout
- [Benevity: Progress steppers](https://skyline.benevity.org/components/feedback/progress-steppers/), for focus on the new step's content
- [Material UI: Stepper](https://mui.com/material-ui/react-stepper/), [Angular Material: Stepper](https://github.com/angular/components/blob/main/src/material/stepper/stepper.md) and [GC Design System: Stepper](https://design-system.canada.ca/en/components/stepper/), for the name
- [NN/g: Input steppers](https://www.nngroup.com/articles/input-steppers/), for the other thing people call a stepper
