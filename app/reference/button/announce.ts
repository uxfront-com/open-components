import { topModal } from "../dialog/modal";

/**
 * Announces a message to screen reader users through one polite live region,
 * shared by every component on the page.
 *
 * Screen readers only announce changes to a live region that's already in the
 * page, so components prepare it when they mount, long before anything is
 * announced. Each message is a new node, so repeating a message announces it again.
 *
 * While a modal Dialog is open, the rest of the page is inert, and screen readers
 * don't hear a region outside it. So the region goes inside the Dialog on top, which
 * prepares its own as it opens, and the page's comes back into use once it closes.
 */
const regions = new WeakMap<Element, HTMLElement>();

// A region made in the same task as its first message isn't heard by NVDA or JAWS, and
// Safari needs about this long to notice a new one, so a message for a new region waits.
const NEW_REGION_DELAY = 100;
// How long a message stays in the region, long enough for the slowest screen reader to read it.
const MESSAGE_LIFETIME = 5000;

export function prepareAnnouncer(): HTMLElement {
  const container = topModal() ?? document.body;
  const existing = regions.get(container);
  if (existing?.isConnected) {
    return existing;
  }
  const region = document.createElement("div");
  region.setAttribute("role", "status");
  // `status` is atomic, so a screen reader would read every message still in the region
  // again with each new one. Only the new node is read with this.
  region.setAttribute("aria-atomic", "false");
  // Visually hidden, but not with display: none, which would take it out of the accessibility tree.
  region.style.cssText =
    "position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
  container.append(region);
  regions.set(container, region);
  return region;
}

export function announce(message: string) {
  const container = topModal() ?? document.body;
  const prepared = regions.get(container)?.isConnected;
  const region = prepareAnnouncer();
  const node = document.createElement("div");
  node.textContent = message;
  const add = () => {
    region.append(node);
    setTimeout(() => node.remove(), MESSAGE_LIFETIME);
  };
  if (prepared) {
    add();
  } else {
    setTimeout(add, NEW_REGION_DELAY);
  }
}
