# Set up a role

Scripts are run the way SKILL.md says: `BROWSER_AS_DATA=… bash "…/scripts/<script>" <arguments>`.

1. Get the role name (lowercase letters, digits, `-`), the login URL, and what the role is for. Ask for whatever the user did not give.
   If the role is already in the list, it is set up: tell the user and stop.
2. Run `setup.sh <name> <login-url>`.
   It creates the profile in `profiles/<name>` with password saving and auto sign-in on, and opens the login page in Chromium (Chrome if Chromium is not installed).
3. Ask the user to log in in that window as the desired user and to click **Save** when the browser offers to save the password. End your turn and wait for them to confirm. Never ask for the password in chat.
4. Run the `claude mcp add` command that the script printed.
5. Save what the role is for, in one line, to the role file whose path the script printed. This adds it to the list.
6. Tell the user to restart Claude Code (`claude --continue` keeps the conversation): a session only sees MCP servers that existed when it started.
