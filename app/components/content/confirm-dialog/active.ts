import { shallowRef } from "vue";

/**
 * The example people are using. Only the first Confirm Dialog in a page shows questions, so each
 * example has its own in the page only while people use it.
 */
export const activeExample = shallowRef<symbol>();
