<script lang="ts">
import { Comment, Fragment, Text, cloneVNode, defineComponent, h, isVNode, onMounted } from "vue";
import type { PropType, SlotsType, VNode } from "vue";
import Checkbox from "../checkbox/Checkbox.vue";
import CheckboxGroup from "../checkbox-group/CheckboxGroup.vue";
import FieldGroup from "../field-group/FieldGroup.vue";
import RadioGroup from "../radio-group/RadioGroup.vue";
import Switch from "../switch/Switch.vue";

export interface FieldProps {
  /** The control's `id`, which its label, hint and error point at. Without it, the control's own `id`, then its `name`. */
  id?: string;
  /** Names a text control or a Switch, as its <label>. A Checkbox, a Checkbox Group and a Radio Group name themselves, so they don't take one. */
  label?: string;
  /** Help people need before they fill it in, like the format you expect. Screen readers read it after the control's name. */
  hint?: string;
  /** What's wrong and how to fix it. While it's set, the control is invalid, and screen readers say so. */
  error?: string;
  /** Sets the control's native `required`, which screen readers announce. A Checkbox Group never gets it, since HTML can't require one of a group of checkboxes. */
  required?: boolean;
  /** Disables the control, which leaves it out of its form. */
  disabled?: boolean;
  /** The text size, which also goes to a component control, but never a native one. Without it, the control's own. */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

/**
 * What the Field renders around a control depends on what it is, which it reads from
 * the control's component, so none of the controls needs to know about the Field:
 *
 * - `text`: an Input, a Textarea, a Select, a Combobox or a native <input>, <textarea> or <select>. The label
 *   above it, the hint between them, the error after it.
 * - `checkbox`: a Checkbox, which its own <label> names. The hint and error after it.
 * - `switch`: a Switch. The label before it on the same row, the hint and error under it.
 * - `checkbox-group`: a Checkbox Group, which its <legend> names. The hint and error after it.
 * - `radio-group`: a Radio Group, which renders its own legend, hint and error, so the
 *   Field renders nothing and hands it the props instead.
 * - `field-group`: a Field Group, laid out like a text control. The label, hint and error
 *   belong to its main control, so the Field hands them to the slot and sets nothing on the group.
 */
export type FieldControl = "text" | "checkbox" | "switch" | "checkbox-group" | "radio-group" | "field-group";

/** What the Field sets on its control. The slot gets it too, for the main control of a Field Group. */
export interface FieldControlAttrs {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: "true";
  required?: true;
  disabled?: true;
  size?: FieldProps["size"];
}

/** The one control in the default slot, leaving out comments and blank text. */
function controls(nodes: Array<VNode> = []): Array<VNode> {
  return nodes.flatMap((node) => {
    if (node.type === Fragment && Array.isArray(node.children)) {
      return controls(node.children.filter(isVNode));
    }
    if (node.type === Comment || (node.type === Text && !String(node.children).trim())) {
      return [];
    }
    return [node];
  });
}

function kindOf(control: VNode): FieldControl {
  if (control.type === Checkbox) {
    return "checkbox";
  }
  if (control.type === Switch) {
    return "switch";
  }
  if (control.type === CheckboxGroup) {
    return "checkbox-group";
  }
  if (control.type === RadioGroup) {
    return "radio-group";
  }
  if (control.type === FieldGroup) {
    return "field-group";
  }
  return "text";
}

// A native checkbox or radio isn't a text control, and a label above it would read wrong.
const nativeToggle = (control: VNode) =>
  control.type === "input" && ["checkbox", "radio"].includes(String(control.props?.type));

export default defineComponent({
  name: "Field",
  props: {
    id: String,
    label: String,
    hint: String,
    error: String,
    required: Boolean,
    disabled: Boolean,
    size: String as PropType<FieldProps["size"]>,
  },
  slots: Object as SlotsType<{
    /**
     * One control: an Input, a Textarea, a Checkbox, a Switch, a Checkbox Group, a Radio Group, a Select, a Combobox or a native text control.
     * Or a Field Group, whose main control takes the attributes the slot is handed.
     */
    default?: (control: FieldControlAttrs) => Array<VNode>;
  }>,
  setup(props, { slots }) {
    // What the last render found in the slot, which the development checks read once it
    // has mounted, since calling the slot outside a render wouldn't track what it reads.
    let found: Array<VNode> = [];

    onMounted(() => {
      if (!import.meta.env.DEV) {
        return;
      }
      const control = found[0];
      if (found.length !== 1 || !control) {
        console.warn(`[Field] needs exactly one control, and has ${found.length}: give each control a Field of its own.`);
        return;
      }
      const kind = kindOf(control);
      if (nativeToggle(control)) {
        console.warn("[Field] has a native checkbox or radio: use a Checkbox, or a Radio Group, which name themselves.");
      }
      const named = { checkbox: "Checkbox", "checkbox-group": "Checkbox Group", "radio-group": "Radio Group" } as const;
      if (props.label && kind in named) {
        console.warn(`[Field] has a label, but a ${named[kind as keyof typeof named]} names itself: put the text in its label or legend instead.`);
      }
      if (kind === "field-group" && props.id) {
        const inside = (control.el as Element).querySelectorAll("[id]");
        if (![...inside].some((element) => element.id === props.id)) {
          console.warn(`[Field] has a Field Group with no "${props.id}" in it: spread what the slot is handed on its main control.`);
        }
      }
      const own = kind === "field-group" ? undefined : (control.props?.id ?? control.props?.name);
      if (kind !== "radio-group" && !(props.id ?? own)) {
        console.warn("[Field] has no id: give it one, or give its control an id or a name, so its label, hint and error can point at it.");
      }
    });

    /** The control's attributes, whose IDs come from the Field's `id`, else from the control's own props. */
    function attrsFor(own: NonNullable<VNode["props"]> = {}): FieldControlAttrs {
      // IDs come from what you pass, rather than being made up, so the markup is the
      // same on the server, on the client and in every snapshot, and the label works
      // before any script runs.
      const id = props.id ?? own.id ?? own.name;
      // The hint, then the error, so the error is read after what it's about, then
      // anything the control adds itself, like a Textarea's count.
      const describedBy = [props.hint && id && `${id}-hint`, props.error && id && `${id}-error`, own["aria-describedby"]];
      return {
        id,
        "aria-describedby": describedBy.filter(Boolean).join(" ") || undefined,
        ...(props.error && { "aria-invalid": "true" }),
        ...(props.required && { required: true }),
        ...(props.disabled && { disabled: true }),
        ...(props.size && { size: props.size }),
      };
    }

    return () => {
      found = controls(slots.default?.(attrsFor()));
      const control = found[0];
      if (!control) {
        return null;
      }
      const kind = kindOf(control);
      const own = control.props ?? {};
      const size = props.size ?? own.size ?? "md";
      // The label and the hint go above a text control, and above a row of them.
      const above = kind === "text" || kind === "field-group";

      // A Radio Group builds its legend, hint and error, and their IDs from its name, so
      // it gets the Field's props, which win over its own, and the Field renders nothing.
      if (kind === "radio-group") {
        return cloneVNode(control, {
          ...(props.hint && { hint: props.hint }),
          ...(props.error && { error: props.error }),
          ...(props.required && { required: true }),
          ...(props.disabled && { disabled: true }),
          ...(props.size && { size: props.size }),
        });
      }

      const { required, size: controlSize, ...attrs } = attrsFor(kind === "field-group" ? {} : own);
      const id = attrs.id;
      const hintId = props.hint && id ? `${id}-hint` : undefined;
      const errorId = props.error && id ? `${id}-error` : undefined;

      const wired =
        kind === "field-group"
          ? control
          : cloneVNode(control, {
              ...attrs,
              // HTML has no way to require one of a group of checkboxes, so a Checkbox Group
              // never gets it: say so in the hint, and check it on submit.
              ...(required && kind !== "checkbox-group" && { required }),
              // A native control's `size` is a number of characters or rows, so only components get it.
              ...(controlSize && typeof control.type !== "string" && { size: controlSize }),
            });

      // A Checkbox and a Checkbox Group name themselves, so they get no label. Its own ID lets
      // a price range, a group of two inputs, take it as its name with aria-labelledby.
      const label =
        props.label && (above || kind === "switch")
          ? h("label", { "data-slot": "label", id: id && `${id}-label`, for: id }, props.label)
          : null;
      const hint = props.hint ? h("p", { "data-slot": "hint", id: hintId }, props.hint) : null;
      // Rendered only while there's an error, so screen readers never read an empty one.
      // It isn't a live region: people hear it when they reach the control.
      const error = props.error ? h("p", { "data-slot": "error", id: errorId }, props.error) : null;

      return h("div", { class: "field", "data-size": size, "data-control": kind }, [
        label,
        // People read the hint before they type, so it sits between the control and its label.
        above ? hint : null,
        wired,
        above ? null : hint,
        error,
      ]);
    };
  },
});
</script>

<style scoped>
/* The same layer order as Tailwind CSS. The field's styles go in `components`,
   so they win over the resets in `base`, and give way to utilities and to any
   style outside a layer, like a class of yours that sets its variables. */
@layer theme, base, components, utilities;

@layer components {
  .field {
    /* Set per size. The gap and the text sizes are the Radio Group's, so a field and a
       group sit well together in a form. */
    --field--gap: 0.25rem;
    --field--font-size: 0.875rem;
    /* The space between a Switch and its label, on the same row. */
    --field--column-gap: 1rem;
    /* How far a Checkbox's hint and error sit in, so they line up with its label. */
    --field--indent: 1.625rem;

    display: flex;
    flex-direction: column;
    gap: var(--field--gap);
    /* In a flex row, it can get narrower than its control is on its own, rather than overflow. */
    min-width: 0;
    color: var(--color--neutral-text);
    font-family: inherit;
    font-size: var(--field--font-size);
    line-height: 1.25;
  }

  /* Sizes */
  .field[data-size="xs"] {
    --field--font-size: 0.75rem;
    --field--indent: 1.25rem;
  }
  .field[data-size="sm"] {
    --field--indent: 1.5rem;
  }
  .field[data-size="lg"] {
    --field--font-size: 1rem;
    --field--indent: 1.75rem;
  }
  .field[data-size="xl"] {
    --field--font-size: 1rem;
    --field--indent: 2.125rem;
  }

  /* Parts */
  .field > [data-slot="label"] {
    /* The Radio Group's legend weight, so labels and legends look alike. */
    font-weight: 500;
  }
  .field > [data-slot="hint"],
  .field > [data-slot="error"] {
    margin: 0;
  }
  .field > [data-slot="hint"] {
    /* The text color at 70%, which has 4.5:1 against the page, like the Radio Group's hint. */
    color: color-mix(in srgb, currentColor 70%, transparent);
  }
  .field > [data-slot="error"] {
    color: var(--color--error-text);
  }

  /* A Checkbox's hint and error line up with its label, rather than its box. */
  .field[data-control="checkbox"] > [data-slot="hint"],
  .field[data-control="checkbox"] > [data-slot="error"] {
    padding-inline-start: var(--field--indent);
  }

  /* A Switch sits after its label on the same row, with the hint and error under both.
     Logical, so it mirrors in right-to-left layouts. */
  .field[data-control="switch"] {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    column-gap: var(--field--column-gap);
    row-gap: var(--field--gap);
  }
  .field[data-control="switch"] > [data-slot="hint"],
  .field[data-control="switch"] > [data-slot="error"] {
    grid-column: 1 / -1;
  }

  /* States. Each one reads the control's own attribute, so the label can't look
     disabled while the control isn't. Only the control counts, whether it's native or
     a component's control part, and not a button in an Input's actions. */
  .field:has(> :disabled, > * > [data-slot="control"]:disabled) > [data-slot="label"] {
    opacity: 0.5;
  }

  @media (forced-colors: active) {
    .field:has(> :disabled, > * > [data-slot="control"]:disabled) > [data-slot="label"] {
      color: GrayText;
      opacity: 1;
    }
  }
}
</style>
