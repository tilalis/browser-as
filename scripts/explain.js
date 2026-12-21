// Lets Claude say what it is doing in a banner at the bottom of the role's tab (page.context().myTab):
//   await tab.explain('Opening the settings page')   show it, and wait long enough for it to be read
//   await tab.explain('')                            take it away
// It does nothing unless tab.explaining is true, which is the saved setting `on` here, or set by Claude for one task.
// Not run directly: scripts/browser-as wraps it into the file that Claude runs with browser_run_code_unsafe.
async (page, on) => {
  const tab = page.context().myTab;
  const PAUSE = 700; // ms to read a banner before the step it announces
  const BANNER = 'html > [data-browser-as-explain]';
  tab.explaining = on;
  let last = '';

  // Runs in the page. Built with inline styles and textContent: a strict CSP or Trusted Types blocks the rest.
  const show = ([selector, text]) => {
    let el = document.querySelector(selector);
    if (!text) return el?.remove();
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('data-browser-as-explain', '');
      el.setAttribute('aria-hidden', 'true'); // and outside <body>: Claude's own reads of the page do not see it
      el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:80vw;margin:0;z-index:2147483646;pointer-events:none;padding:10px 18px;border-radius:10px;background:rgba(20,20,20,.92);color:#fff;font:600 16px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.35)';
      document.documentElement.append(el);
    }
    el.textContent = text;
  };
  const put = () => tab.evaluate(show, [BANNER, last]).catch(() => {}); // fails during a navigation; shown again after it

  tab.explain = async (text) => {
    if (!tab.explaining) return;
    last = String(text ?? '');
    await put();
    if (last) await tab.waitForTimeout(PAUSE);
  };
  tab.on('domcontentloaded', () => {
    if (tab.explaining && last) put(); // a new page starts without the banner
  });

  // The banner is for the user, so it is kept out of screenshots.
  const hidden = async (p, shoot) => {
    if (!p.explaining) return shoot();
    const set = (v) => p.evaluate(([selector, v]) => {
      const el = document.querySelector(selector);
      if (el) el.style.visibility = v;
    }, [BANNER, v]).catch(() => {});
    await set('hidden');
    try {
      return await shoot();
    } finally {
      await set('visible');
    }
  };
  const shootPage = tab.screenshot.bind(tab);
  tab.screenshot = (...args) => hidden(tab, () => shootPage(...args));
  // Locators are made anew for each call, so theirs is wrapped on the class, once for this MCP server.
  const Locator = Object.getPrototypeOf(tab.locator('html'));
  if (!Locator.browserAsExplainScreenshot) {
    const shootLocator = (Locator.browserAsExplainScreenshot = Locator.screenshot);
    Locator.screenshot = function (...args) {
      return hidden(this.page(), () => shootLocator.apply(this, args));
    };
  }
}
