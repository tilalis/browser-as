---
name: browser-as
description: Use when the user wants the browser driven as a particular user or role ("use the browser to test as an admin", "test as editor", "check this in chromium", "open it as the support agent"), before the first browser-<name> MCP tool call in a session, or when a browser user, role, profile or login has to be set up or removed.
argument-hint: "<name> [task] | setup <name> [login-url] | remove <name> | mouse [animated-mouse|jumping-mouse|no-mouse] | scroll [smooth-scroll|jumping-scroll] | explain [on|off]"
---

# Browser as a role

Each role is a separate Chromium profile that is already logged in, driven by its own MCP server, `browser-<name>`.

List the roles on this machine, with what each is for:

```bash
BROWSER_AS_DATA="${CLAUDE_PLUGIN_DATA}" bash "${CLAUDE_SKILL_DIR}/scripts/browser-as"
```

Keep the `BROWSER_AS_DATA=…` prefix on every command, exactly as written: it tells the scripts where the profiles are.
The files in `reference/` name only a script and its arguments. Run it the same way: `BROWSER_AS_DATA="${CLAUDE_PLUGIN_DATA}" bash "${CLAUDE_SKILL_DIR}/scripts/<script>" <arguments>`.

Arguments: `$ARGUMENTS`. If they start with one of these words, or the user asks for the same thing in their own words, read that file and follow it in place of **Use a role**:
- `setup` (set up a role, user or login): `${CLAUDE_SKILL_DIR}/reference/setup.md`
- `remove` (remove a role): `${CLAUDE_SKILL_DIR}/reference/remove.md`
- `mouse`, `scroll` or `explain` (change how the mouse cursor, scrolling or explaining behaves from now on): `${CLAUDE_SKILL_DIR}/reference/settings.md`
- a request to record a video of what you do in the browser, with or without explanations: `${CLAUDE_SKILL_DIR}/reference/record.md`, and follow it together with **Use a role**

## Use a role

1. Pick the role the user named. If they named none, pick it from the list by the permissions the task needs, and say which one you picked.
   If the role is not in the list, offer to set it up. Do not substitute another role: permissions differ, so the result would be wrong.
2. Pick a tab group name for this piece of work: 2-4 words that describe the task (`Login check`). Use the same name for every tab you open for it.
3. From the directory Claude Code was started in, run `BROWSER_AS_DATA="${CLAUDE_PLUGIN_DATA}" bash "${CLAUDE_SKILL_DIR}/scripts/browser-as" <name> "<group>" <url>`. It opens the browser, or does nothing if it is already open, and prints the settings (`mouse`, `scroll`, `explain`) and the path of a tab script.
   The browser tools can read that script only under the start directory. If they refuse it, run the command again from there.
4. Load the `mcp__browser-<name>__*` tools with ToolSearch and use only those for this role.
5. Open your tab: call `browser_run_code_unsafe` with `filename` set to the tab script path, and no `code`. The tab opens in the background inside that group (no group in Google Chrome), reuses the empty tab if the browser has just been opened, shows the mouse cursor and scrolls smoothly. It is kept as `page.context().myTab`. The script returns its `url` and `tab`, the id that recording a video needs.
6. Do every later step with `browser_run_code_unsafe` on `page.context().myTab`: `.click()`, `.fill()`, `.locator('body').ariaSnapshot()`, `.screenshot()`. The other `browser_*` tools act on whichever tab is current, which is usually someone else's.
   If step 3 printed `explain: on`, or the user asked you to explain what you do as you go, first read `${CLAUDE_SKILL_DIR}/reference/explain.md` and follow it.
   The tab scrolls smoothly. Screenshots wait for the glide to end; code of yours that reads positions straight after a scroll must first `await page.context().myTab.evaluate(() => window.__browserAsScrollSettled?.())`.
7. When done, close it: `await page.context().myTab.close()`. The group disappears with its last tab.

The user works on the same computer, and other sessions share these browsers:
- Leave every other tab alone. Never call `browser_close`, quit the browser or log out.
- Do not take focus or resize: no `browser_tabs` new/select, `bringToFront`, `setViewportSize` or `browser_resize`. Bring the window forward only when the user asks to see something.

When a login page appears, click the log in button: the browser has filled in the saved password. Never type a login or password. If the fields are empty, ask the user to log in in that window.
