// Opens the role's tab at `url`, in the background, inside the tab group `group`, and keeps it as
// page.context().myTab. Reuses the empty tab if the browser has just been opened.
// Not run directly: scripts/browser-as wraps it into the file that Claude runs with browser_run_code_unsafe.
async (page, group, url) => {
  const ctx = page.context();
  const cdp = await ctx.browser().newBrowserCDPSession();
  // Only Chromium is started with the tab group extension; Chrome opens the url directly.
  const { commandLine } = await cdp.send('SystemInfo.getInfo');
  const target = !commandLine.includes('--load-extension') ? url : `chrome-extension://bcfjjengnfkckdjnkjilpnimjbggclka/open.html?group=${encodeURIComponent(group)}&url=${encodeURIComponent(url)}`;
  const pages = ctx.pages();
  if (pages.length && pages.every(p => /^(about:blank|chrome:\/\/new)/.test(p.url()))) {
    ctx.myTab = pages[0]; // browser just opened: reuse its empty tab
    await ctx.myTab.goto(target).catch(() => {});
  } else {
    const opened = ctx.waitForEvent('page');
    await cdp.send('Target.createTarget', { url: target, background: true });
    ctx.myTab = await opened;
  }
  // If the extension fails, open the url without a group.
  await ctx.myTab.waitForURL(/^https?:/, { waitUntil: 'commit', timeout: 5000 }).catch(() => ctx.myTab.goto(url));
  await ctx.myTab.waitForLoadState();
}
