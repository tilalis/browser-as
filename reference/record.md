# Record a video of your tab

Scripts are run the way SKILL.md says: `BROWSER_AS_DATA=… bash "…/scripts/<script>" <arguments>`.
Recording needs `ffmpeg`. If the script says that it is not installed, tell the user and stop.

1. Open your tab as in **Use a role**. The tab script returned `tab`, the id of your tab.
2. Choose where the video goes: the path the user gave, or a `.mp4` file in the directory Claude Code was started in. The path must be absolute.
3. With or without explanations: do what the user asked. If they did not say, follow the `explain` setting that step 3 of SKILL.md printed.
   - With: set `page.context().myTab.explaining = true`, then read `explain.md`, next to this file, and follow it.
   - Without: set `page.context().myTab.explaining = false`, and do not call `explain()`.
4. Run `browser-as record <name> <tab> <file.mp4>`. It prints `recording to <file.mp4>`.
   Then set `page.context().myTab.recording = true`. From then on each click first moves the mouse to its place, waits for the cursor to arrive, and then clicks.
   Click only with `.click()`, `.dblclick()`, `.check()`, `.uncheck()` or `.mouse.click()` on your tab: other ways to click do not move the mouse first.
   With explanations, the order of each step is strict: `explain()`, then the click. The mouse moves between the two.
5. Do the task in your tab. The video shows the tab as the user would see it, with the mouse cursor and the scrolling.
   Take no screenshots while you record: a screenshot hides the banner for a moment, and the video shows that. Read the page with `ariaSnapshot()`.
6. Run `browser-as record stop <file.mp4>`, before you close the tab. It prints `video: <file.mp4>`.
7. Tell the user where the video is. Do not upload or send it anywhere unless the user asks: it shows what the signed-in user can see.

A page that does not change adds no more than 4 seconds to the video, so waits are short in it.
