# Explaining what you do

Tell the user what you are doing as you go, in a banner at the bottom of your tab.

- Before every step, and in the same code as the step, call `await page.context().myTab.explain('<what you are about to do>')`, in a few plain words (`Opening the settings page`, `Saving the form`).
- When you have finished, call it with `''` to take the banner away.
- The call shows the banner and waits long enough for it to be read. The banner is not in your screenshots or your reads of the page.
- The call does nothing while explaining is off. If step 3 of SKILL.md printed `explain: off` and the user asked you to explain only for the task at hand, set `page.context().myTab.explaining = true` once after opening the tab. Do not change the saved setting for that.
