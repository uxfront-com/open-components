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
