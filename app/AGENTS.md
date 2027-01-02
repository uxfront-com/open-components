# AGENTS.md

This guide covers `app/`: the reference implementations in `reference/`, the live examples in `components/content/`, and the theme components that stand in for the layer's, Docus's and Nuxt UI's own. Read the root [`AGENTS.md`](../AGENTS.md) first, since its rules hold here too. This file adds what's only about the code in `app/`.

## Rules

- Reference components put their styles in `@layer components`, after `@layer theme, base, components, utilities;`, so a plain class can override their variables. Examples never use inline styles: they set variables from a class.
- Reference implementations explain the why in their comments, like the props' doc comments in `Button.vue`. Tests use Testing Library, find elements by role and name, and are named as sentences, like `"is a button, named by its label, that never submits by accident"`.
- Reference implementations use native elements first. Every state the page lists (disabled, read-only, invalid, loading) is reachable and tested by role and name, and forced colors, reduced motion and right-to-left still hold.

## Things that change together

- **Replaced theme components.** `app/components/app/AppHeaderBody.vue`, `app/components/docs/DocsPageHeaderLinks.vue` and `app/components/docs/DocsAsideLeftBody.vue` replace the layer's and Docus's own, `app/components/docs/DocsNavigation.vue` renders the sidebar's and the menu's navigation in place of Nuxt UI's `UContentNavigation`, and `app/components/UContentSurround.vue` replaces Nuxt UI's links to the previous and next pages, so both list the components by category, then by name (`app/lib/navigation.ts`, with the categories in `app/data/categories.ts`). Keep them in step with the originals. `@uxfront/layer-docs` replaces Docus's mobile menu toggle and sets the code themes, so the site keeps no copy of either.

## Probes

These inputs broke past changes, so treat them as a floor. Run the ones your change could mishandle, each in a throwaway test or scratch file that you delete afterwards:

- **Layers.** Escape with focus on a control, on the dialog itself and on the trigger, with nested popovers, inside a Dialog and outside one. Closing with Enter or Space on a button inside the layer.
- **Timing.** `open` set to false and then true in one task, a quick close and reopen from another trigger, and two triggers sharing one popover.
- **Sizes.** 320 × 256px (400% zoom) and a phone width, for every placement.
- **Frameworks.** Every framework's example, with `id` and `for` on the control and not on its host (Angular's `appField`), and the Vanilla script.
- **States.** A disabled descendant that isn't the control (an Input's action button), forced colors, and the console during the test suite, where a development warning on every mount is a finding.
