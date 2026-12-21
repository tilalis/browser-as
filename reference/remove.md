# Remove a role

Scripts are run the way SKILL.md says: `BROWSER_AS_DATA=… bash "…/scripts/<script>" <arguments>`.

1. Tell the user that this permanently deletes the role's saved password and login session from this computer, and ask them to confirm. End your turn and wait, even if they asked for the removal: the profile cannot be restored.
2. Run `remove.sh <name>`.
   If it says the browser is open, ask the user to quit that window, then run it again. Do not quit it yourself: another session may be using it.
3. Run the `claude mcp remove` command that the script printed.
