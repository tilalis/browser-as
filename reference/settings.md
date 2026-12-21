# Settings: mouse, scroll, explain

Scripts are run the way SKILL.md says: `BROWSER_AS_DATA=… bash "…/scripts/<script>" <arguments>`.

Each setting is saved. It applies to every tab opened afterwards, in every session; a tab keeps the settings it was opened with. Without a value, the command prints the current one.

## Mouse cursor: `browser-as mouse <mode>`

The tab shows a cursor where the automated mouse is. It appears in screenshots.
- `animated-mouse` (default): the cursor glides from one position to the next.
- `jumping-mouse`: the cursor jumps, which is how Playwright really moves the mouse.
- `no-mouse`: no cursor, and nothing is injected into the page.

## Scrolling: `browser-as scroll <mode>`

- `smooth-scroll` (default): the tab glides to where Playwright scrolls it, so that the user can follow.
- `jumping-scroll`: the tab jumps there, which is how Playwright really scrolls.

## Explaining: `browser-as explain <on|off>`

- `off` (default): no banner.
- `on`: Claude says what it is doing, step by step, in a banner at the bottom of its tab. How to do that is in `explain.md`, next to this file.
