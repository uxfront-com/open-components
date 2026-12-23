---
title: The Avatar
description: A new component page, on an avatar with one name for screen readers, whose initials show when the photo fails, with a status that doesn't rely on color.
date: 2026-12-22T16:00:00Z
category: Components
link:
  label: Read the Avatar page
  to: /docs/components/avatar
---

Avatars show who's behind a comment, a message or an account, with a photo, their initials or an icon. The Avatar page walks you through building one that never shows a broken photo, and that screen readers name once, whatever it's showing.

## New

- The initials are under the photo from the start, so they show when it's missing, slow or gone. That includes a photo that failed before the page's script ran, and one that's taken away later.
- It has one name, from its `alt` and its status, like "Ada Lovelace, Away". With neither, it's hidden, since the name is usually in text right beside it.
- Each status has a shape as well as a color, with a ring that keeps it visible on any photo.
- It shows the initials your app gives and never guesses them from a name. The page has a table of names that the usual guess gets wrong.
- It comes with 35 rules, its own contract, live examples and a tested reference implementation.

## Improved

- The Roadmap and the components hub now link to the Avatar.
