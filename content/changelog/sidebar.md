---
title: The Sidebar
description: A new component page, on a sidebar that folds without losing names or focus, says where people are and opens in a Drawer on a phone.
date: 2026-12-24T23:55:00Z
category: Components
link:
  label: Read the Sidebar page
  to: /docs/components/sidebar
---

A sidebar is a list of links, and most of what goes wrong is around the list. It folds to icons with no names, or it draws open and then snaps shut on every page load. Sometimes it takes the keyboard focus down with it. The Sidebar page walks you through building one that avoids all three.

## New

- The page says when an app needs a Sidebar, and when a Navigation Menu, a Drawer, a Tree View or Tabs fit better.
- It folds to a rail where every link keeps its name, and shows it on hover and focus.
- Your app keeps the fold in a cookie, and the first paint has the right width. The code is there for every framework.
- Under 768px, the same links open in a Drawer behind a "Menu" button. They can also stay in the page, with no script.
- The current page and its group are both marked. That way, a closed group still says where you are.
- It comes with 43 rules, its own contract, live examples and a tested reference implementation.

## Improved

- The Accordion, Avatar, Breadcrumb, Command Palette, Drawer, Link, Tabs, Tooltip and Tree View pages now link to the Sidebar where it's the better choice.
