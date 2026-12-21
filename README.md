# browser-as: let Claude drive a browser as an already signed-in user

A Claude Code skill that drives a browser as a chosen user. 
Each role has its own browser profile, stays logged in, and gets its own MCP server (`browser-<name>`).

Claude in Chrome refuses to type passwords, so work that needs several users is hard to automate: someone has to sign in and out by hand.
This skill gives each user their own browser, signed in once, that Claude can use at any time.

**Use Chromium, not Google Chrome.** The skill always picks Chromium when it is installed, and falls back to Chrome only when it is not.
In Chromium, Claude gets its own tab group per session. In Chrome it only gets a single tab per session, because Chrome ignores the tab group extension.

## Install

Needs macOS or Linux, Chromium or Google Chrome, Node 20.10 or later (`npx`), `curl` and `jq`. Recording videos also needs `ffmpeg`.

On Linux the browser must be on `PATH` as `chromium`, `chromium-browser`, `google-chrome` or `google-chrome-stable`, and must be able to read `~/.claude`.
A snap or Flatpak Chromium cannot: it is confined away from hidden folders in your home directory.

As a plugin, in Claude Code:

```
/plugin marketplace add tilalis/browser-as
/plugin install browser-as@browser-as
```

Or as a plain skill, cloned to exactly this path:

```bash
git clone git@github.com:tilalis/browser-as.git ~/.claude/skills/browser-as
```

Then restart Claude Code. Installed as a plugin, the command is `/browser-as:browser-as` if another `/browser-as` exists.

## Use

- Add a role: `/browser-as setup <name> <login-url>`. Log in in the window that opens, click **Save** on the password prompt, and restart Claude Code when asked.
- Use a role: "use the browser to test as `<name>`", or `/browser-as <name> <task>`.
- Claude works in its own tab group, named after the task. This uses the small extension in `extension/`, which can only manage tab groups. Google Chrome ignores it, so tabs open there without a group.
- Remove a role: `/browser-as remove <name>`. This permanently deletes its saved login from your computer.
- Mouse cursor: the tab shows a cursor where Claude's mouse is. `/browser-as mouse animated-mouse` (default, the cursor glides), `jumping-mouse` (it jumps) or `no-mouse` (none).
- Scrolling: the tab scrolls smoothly so that you can follow it. `/browser-as scroll jumping-scroll` turns that off, `smooth-scroll` back on.
- Explaining: `/browser-as explain on` makes Claude say what it is doing, step by step, in a banner at the bottom of its tab. It is off by default; `explain off` turns it off again.
- Video: "record a video of this as `<name>`", with or without the explanations. Claude records its own tab, in the background, and saves an `.mp4` file. In a video the mouse always moves to a place before it clicks there, after the explanation if there is one. This needs `ffmpeg`.

Update the plugin with `/plugin marketplace update browser-as`, or a clone with `git pull`.

## Your logins

Profiles hold live sessions and saved passwords: never commit, zip or copy them. Where they live depends on how you installed:
- Plugin: `~/.claude/plugins/data/browser-as-browser-as/profiles`. Claude Code deletes this folder, logins included, when you uninstall the plugin.
- Clone: `profiles/` inside the clone, which git ignores.

Each install has its own roles. To move from a clone to the plugin, quit the role browsers and move the `profiles` folder across.

Do not add your clone to Claude Code as a local marketplace: Claude Code copies the whole folder, `profiles/` included, into its plugin cache.
