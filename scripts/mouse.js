// Draws a cursor where the automated mouse is, in the role's tab (page.context().myTab). `mode` is
// animated-mouse or jumping-mouse.
// Not run directly: scripts/browser-as wraps it into the file that Claude runs with browser_run_code_unsafe.
// The user's own mouse moves the cursor too: its events are identical to Playwright's (measured, every property).
// shortcut: z-index only, so a modal <dialog> or a popover covers the cursor; move it to the top layer if that matters.
async (page, mode) => {
  const tab = page.context().myTab;

  // Runs inside every document and frame of the tab.
  const cursor = (mode) => {
    const KEY = '__browserAsMouse';
    let el;
    let pos = null; // [x, y] while the cursor is shown

    function show(x, y) {
      pos = [x, y];
      if (!el) {
        // Built node by node with inline styles: a strict CSP or Trusted Types blocks innerHTML and data: images.
        const NS = 'http://www.w3.org/2000/svg';
        el = document.createElementNS(NS, 'svg');
        el.setAttribute('viewBox', '0 0 20 20');
        el.setAttribute('aria-hidden', 'true');
        // left/top put the tip of the arrow, not the corner of the box, on the mouse position.
        el.style.cssText = 'position:fixed;left:-3px;top:-2px;width:20px;height:20px;margin:0;z-index:2147483647;pointer-events:none';
        if (mode !== 'jumping-mouse') el.style.transition = 'transform .25s ease-out';
        const arrow = el.appendChild(document.createElementNS(NS, 'path'));
        arrow.setAttribute('d', 'M3 2l12 9-5.5.8 3.2 5.8-2.2 1.2-3.2-5.9L3 16.5z');
        arrow.style.cssText = 'fill:#000;stroke:#fff;stroke-width:1.2px';
      }
      // On <html>, not <body>: frameworks that own the body remove children they did not render.
      if (!el.isConnected) document.documentElement.append(el);
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.style.display = 'block';
    }

    function hide() {
      pos = null;
      if (el) el.style.display = 'none';
    }

    // Over an iframe the mouse belongs to that frame's document, which draws its own cursor.
    const track = (e) => (/^I?FRAME$/.test(e.target.tagName) ? hide() : show(e.clientX, e.clientY));
    addEventListener('mousemove', track, true);
    addEventListener('mouseover', track, true);
    addEventListener('mouseout', (e) => e.relatedTarget || hide(), true); // left this document

    // Playwright's mouse stays where it was across a navigation, so the cursor does too (same origin only).
    if (window === window.top) {
      addEventListener('pagehide', () => {
        try { sessionStorage[KEY] = JSON.stringify(pos); } catch {}
      });
      addEventListener('DOMContentLoaded', () => {
        try {
          const saved = JSON.parse(sessionStorage[KEY] || 'null');
          if (saved && !pos) show(saved[0], saved[1]);
        } catch {}
      });
    }
  };

  await tab.addInitScript(cursor, mode); // every later document of this tab, and of no other tab
  await Promise.all(tab.frames().map((frame) => frame.evaluate(cursor, mode).catch(() => {}))); // the ones already loaded

  // While a video is recorded (tab.recording, which reference/record.md sets), a click first moves the mouse to
  // its place and waits until the viewer has seen the cursor arrive. Playwright alone clicks while it still glides.
  const ARRIVE = 400;
  const click = tab.mouse.click.bind(tab.mouse);
  tab.mouse.click = async (x, y, options) => {
    if (tab.recording) {
      await tab.mouse.move(x, y);
      await tab.waitForTimeout(ARRIVE);
    }
    return click(x, y, options);
  };
  // Locators are made anew for each call, so theirs are wrapped on the class, once for this MCP server.
  const Locator = Object.getPrototypeOf(tab.locator('html'));
  if (!Locator.browserAsClick) {
    Locator.browserAsClick = true;
    for (const name of ['click', 'dblclick', 'check', 'uncheck']) {
      const original = Locator[name];
      Locator[name] = async function (options) {
        if (this.page().recording) {
          await this.hover({ position: options?.position, force: options?.force });
          await this.page().waitForTimeout(ARRIVE);
        }
        return original.call(this, options);
      };
    }
  }
}
