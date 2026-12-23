// The keyboard shortcut that opens the palette from anywhere on the page.

interface Shortcut {
  key: string;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
}

// ⌘ on Apple devices, and Ctrl everywhere else, which is what `mod` stands for.
const onApple = () => /Mac|iP/.test(navigator.platform);

const MODIFIERS = new Set(["mod", "ctrl", "meta", "alt", "shift"]);

/**
 * Reads a shortcut like `mod+k` or `mod+shift+p`. It's `undefined` for one with no Ctrl, ⌘
 * or Alt, since a single letter gets in the way of typing, of speech input, whose words
 * arrive as letters, and of a screen reader's own keys.
 */
function parse(shortcut: string): Shortcut | undefined {
  // A last + is the key itself, as in `mod++`.
  const parts = shortcut.toLowerCase().split(/\+(?!$)/);
  const key = parts.pop();
  const has = (name: string) => parts.includes(name);
  if (!key || !parts.every((part) => MODIFIERS.has(part)) || !parts.some((part) => part !== "shift")) {
    return undefined;
  }
  const apple = onApple();
  return {
    key,
    ctrl: has("ctrl") || (has("mod") && !apple),
    meta: has("meta") || (has("mod") && apple),
    alt: has("alt"),
    shift: has("shift"),
  };
}

function matches(event: KeyboardEvent, shortcut: Shortcut) {
  const key = event.key.toLowerCase();
  // On a Cyrillic or a Greek keyboard, or with ⌥ on a Mac, the key types something else, so
  // the physical key counts. On another Latin layout, like Dvorak, the letter does.
  const physical = !/^[a-z0-9]$/.test(key) && [`key${shortcut.key}`, `digit${shortcut.key}`].includes(event.code.toLowerCase());
  return (
    (key === shortcut.key || physical) &&
    event.ctrlKey === shortcut.ctrl &&
    event.metaKey === shortcut.meta &&
    event.altKey === shortcut.alt &&
    event.shiftKey === shortcut.shift
  );
}

// The shortcuts being listened for, to warn about two that are the same.
const listening: Array<string> = [];

/**
 * Listens for a shortcut on the whole page, and returns what stops it. `press` says whether
 * it used the key. When it didn't, the key does what it does anywhere else.
 */
export function listenFor(shortcut: string, press: () => boolean): () => void {
  if (!shortcut) {
    return () => {};
  }
  const wanted = parse(shortcut);
  if (!wanted) {
    if (import.meta.env.DEV) {
      console.warn(`[CommandPalette] ignores the shortcut "${shortcut}": give it a modifier, like mod+k.`);
    }
    return () => {};
  }
  if (import.meta.env.DEV && listening.includes(shortcut)) {
    console.warn(`[CommandPalette] another palette on this page opens with "${shortcut}" too: keep one, or change one's openShortcut.`);
  }
  listening.push(shortcut);

  // Holding the keys down doesn't open and close it over and over, and does what the first press did.
  let used = false;
  const onKeydown = (event: KeyboardEvent) => {
    // Browsers fill in a form with a keydown that has no key. A control that has used this
    // one, like an editor that adds a link, canceled it on its way here.
    if (!event.key || event.defaultPrevented || event.isComposing || !matches(event, wanted)) {
      return;
    }
    if (!event.repeat) {
      used = press();
    }
    if (used) {
      event.preventDefault();
    }
  };
  window.addEventListener("keydown", onKeydown);
  return () => {
    window.removeEventListener("keydown", onKeydown);
    listening.splice(listening.indexOf(shortcut), 1);
  };
}
