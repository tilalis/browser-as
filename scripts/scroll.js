// Makes scrolling in the role's tab (page.context().myTab) smooth, so that the user can follow it.
// Not run directly: scripts/browser-as wraps it into the file that Claude runs with browser_run_code_unsafe.
// Playwright scrolls in one jump, and CSS `scroll-behavior` does not change that (measured). So when a scroller
// has jumped, this puts it back where it was and glides to where it now is. A click is not held up: Playwright
// sends it at once and checks that it hit its target; the page glides afterwards.
// shortcut: code that reads positions straight after a scroll sees the glide half way; wait for
// window.__browserAsScrollSettled() in the page if that matters. Screenshots already do.
async (page) => {
  const tab = page.context().myTab;

  // Runs inside every document and frame of the tab.
  const smooth = () => {
    const JUMP = 200; // px in one step; less is the user's own scrolling or an animation of the page
    const MS = 300;
    const scrollers = new WeakMap(); // scroller -> { x, y: where it is shown; raf, timer: the glide in progress }
    const gliding = new Set();
    const stop = (s) => {
      cancelAnimationFrame(s.raf);
      clearTimeout(s.timer);
      s.raf = 0;
      gliding.delete(s);
    };
    // Resolves when no glide is in progress.
    window.__browserAsScrollSettled = () => new Promise((resolve) => {
      const check = () => (gliding.size ? setTimeout(check, 20) : resolve());
      setTimeout(check, 50); // a scroll made just now starts its glide in the next frame
    });

    addEventListener('scroll', (e) => {
      const el = e.target === document ? document.scrollingElement : e.target;
      if (!el || !('scrollTop' in el)) return;
      const x = el.scrollLeft;
      const y = el.scrollTop;
      let s = scrollers.get(el);
      if (!s) scrollers.set(el, (s = { x: 0, y: 0 })); // scrollers start at 0, and every later move passes here
      if (s.raf && Math.abs(x - s.x) < 2 && Math.abs(y - s.y) < 2) return; // our own step
      stop(s);
      if (Math.hypot(x - s.x, y - s.y) < JUMP) {
        s.x = x;
        s.y = y;
        return;
      }
      const fromX = s.x;
      const fromY = s.y;
      const start = performance.now();
      const put = (k) => {
        el.scrollTo({ left: fromX + (x - fromX) * k, top: fromY + (y - fromY) * k, behavior: 'instant' });
        s.x = el.scrollLeft; // read back: the browser rounds and clamps
        s.y = el.scrollTop;
      };
      const step = (now) => {
        const p = Math.min(Math.max((now - start) / MS, 0), 1); // the first frame's time is before `start`
        put(1 - (1 - p) ** 3); // ease out
        if (p < 1) s.raf = requestAnimationFrame(step);
        else stop(s);
      };
      gliding.add(s);
      step(start); // in this same frame, before it is painted, so the jump is never shown
      // If frames stop coming (a throttled tab), still end at the target.
      s.timer = setTimeout(() => {
        stop(s);
        put(1);
      }, MS * 3);
    }, true);
  };

  await tab.addInitScript(smooth); // every later document of this tab, and of no other tab
  await Promise.all(tab.frames().map((frame) => frame.evaluate(smooth).catch(() => {}))); // the ones already loaded

  // A screenshot taken during a glide shows the wrong part of the page, so screenshots wait for it to end.
  const settled = (p) => p.evaluate(() => window.__browserAsScrollSettled?.()).catch(() => {});
  const shootPage = tab.screenshot.bind(tab);
  tab.screenshot = async (...args) => {
    await settled(tab);
    return shootPage(...args);
  };
  // Locators are made anew for each call, so theirs is wrapped on the class, once for this MCP server.
  const Locator = Object.getPrototypeOf(tab.locator('html'));
  if (!Locator.browserAsScreenshot) {
    Locator.browserAsScreenshot = Locator.screenshot;
    Locator.screenshot = async function (...args) {
      await this.scrollIntoViewIfNeeded().catch(() => {}); // the scroll that screenshot() would do itself
      await settled(this.page());
      return Locator.browserAsScreenshot.apply(this, args);
    };
  }
}
