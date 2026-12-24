---
title: The File Upload
description: A new component page, on a field that takes files by choosing, dropping or pasting, says which ones don't fit and why, and shows how each upload goes.
date: 2026-12-25T01:00:00Z
category: Components
link:
  label: Read the File Upload page
  to: /docs/components/file-upload
---

A file upload is a field for files that people choose, drop or paste. Many of them only work for a mouse, say "Invalid file" without saying which one, or throw keyboard users back to the top of the page when they remove a file. The File Upload page walks you through building one that works for everyone.

## New

- Choosing, dropping and pasting go through the same checks and give the same list.
- An error names each file and the limit it broke, and the files that fit stay.
- Each file shows its own progress, and people can cancel it or try it again.
- Screen reader users hear what was added, refused and finished, and never a percent.
- Before the script runs, and on Astro, people get the browser's own file field, and files they choose early are kept.
- It comes with 72 rules, its own contract, live examples, a playground and a tested reference implementation.

## Improved

- The Progress pages now point to the File Upload where they show an upload.
