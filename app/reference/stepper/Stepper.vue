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
    steps.length < 2 && `has ${steps.length} steps: a task this short needs none.`,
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
