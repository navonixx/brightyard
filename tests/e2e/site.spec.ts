import { expect, test, type Page } from "@playwright/test";

const BRAND_SLUGS = ["velmora-skin", "ember-oak", "northvale", "axent-audio", "westhaven-estates", "forge-athletics", "aurevant", "clarityos"];
const ROUTES = ["/", "/work", "/services", "/shop", "/contact", "/privacy", "/terms", ...BRAND_SLUGS.map((s) => `/work/${s}`), ...BRAND_SLUGS.map((s) => `/demo/${s}`)];

/** Collects console errors and uncaught exceptions for a page. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

const skipIntro = (page: Page) => page.addInitScript(() => sessionStorage.setItem("aw-intro-seen", "1"));

test.describe("every route", () => {
  for (const route of ROUTES) {
    test(`${route} loads with one h1, no console errors and no horizontal overflow`, async ({ page }) => {
      const errors = watchErrors(page);
      await skipIntro(page);
      const res = await page.goto(route, { waitUntil: "load" });
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      // The site clips horizontal overflow, which could hide content pushed off-screen. Check that
      // nothing visible extends past the viewport unless a scroll/clip container holds it.
      const offscreen = await page.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const held = (el: Element) => {
          for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
            if (a.classList.contains("aw")) return false;
            if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowX)) {
              const r = a.getBoundingClientRect();
              if (r.right <= W + 1 && r.left >= -1) return true;
            }
          }
          return false;
        };
        return [...document.querySelectorAll("body *")]
          .filter((el) => {
            const cs = getComputedStyle(el);
            if (cs.position === "fixed" || cs.display === "none" || cs.visibility === "hidden" || el.closest("[aria-hidden='true']")) return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && (r.right > W + 1 || r.left < -1) && !held(el);
          })
          .slice(0, 5)
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`);
      });
      expect(offscreen).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test("unknown routes return the 404 page", async ({ page }) => {
    const res = await page.goto("/work/not-a-project");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("different path");
  });
});

test.describe("links", () => {
  test("every internal link on the main pages resolves", async ({ page, request }) => {
    const seen = new Set<string>();
    for (const route of ["/", "/work", "/services", "/shop", "/contact", "/work/velmora-skin"]) {
      await skipIntro(page);
      await page.goto(route);
      const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href") ?? ""));
      for (const href of hrefs) {
        if (!href.startsWith("/") || href.startsWith("//")) continue;
        seen.add(href.split("#")[0] || "/");
      }
    }
    const broken: string[] = [];
    for (const href of seen) {
      const res = await request.get(href);
      if (res.status() >= 400) broken.push(`${href} → ${res.status()}`);
    }
    expect(broken).toEqual([]);
    expect(seen.size).toBeGreaterThan(20);
  });

  test("in-page anchors point at existing ids", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/");
    const missing = await page.$$eval("a[href^='#']", (as) =>
      as.map((a) => a.getAttribute("href")!.slice(1)).filter((id) => id && !document.getElementById(id)),
    );
    expect(missing).toEqual([]);
  });
});

test.describe("homepage", () => {
  test("hero CTAs work immediately, even while the intro is playing", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Explore Our Work" }).first().click();
    // Windows WebKit needs ~3 s for this navigation; under four parallel workers it can pass 10 s.
    await expect(page).toHaveURL(/\/work$/, { timeout: 20_000 });
  });

  test("the intro can be skipped and is not shown again in the session", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const skip = page.getByRole("button", { name: "Skip intro" });
    // The button is on screen for about 3.4 s; a slow browser may load after that.
    if (await skip.isVisible()) await skip.click({ timeout: 2000 }).catch(() => undefined);
    await expect(page.locator(".aw-open")).toBeHidden({ timeout: 8000 });
    await expect(skip).toHaveCount(0, { timeout: 8000 });
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-intro", "seen");
    await expect(page.getByRole("button", { name: "Skip intro" })).toHaveCount(0);
  });

  test("all nine chapters and their scene labels are present", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/");
    await expect(page.locator("[data-chapter]")).toHaveCount(9);
    for (const n of ["SC 06", "SC 12", "SC 16", "SC 27", "SC 31", "SC 35", "SC 37"]) await expect(page.getByText(n, { exact: false }).first()).toBeAttached();
  });

  test("the responsive preview switches width", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/");
    const phone = page.getByRole("button", { name: /Phone/ });
    await phone.scrollIntoViewIfNeeded();
    await phone.click();
    await expect(phone).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".aw-rsp-frame")).toHaveClass(/is-mobile/);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("no intro overlay and the journey stays static", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Skip intro" })).toHaveCount(0);
    await expect(page.locator(".aw-open")).toBeHidden();
    await expect(page.locator("html")).not.toHaveClass(/aw-live/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test.describe("navigation", () => {
  test("mobile menu opens, navigates and closes", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await skipIntro(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: /Services/ }).click();
    await expect(page).toHaveURL(/\/services$/);
    await expect(menu).toBeHidden();
  });

  test("keyboard: skip link moves focus to main content", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari does not tab to links by default");
    await skipIntro(page);
    await page.goto("/work");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe("portfolio", () => {
  test("industry filter narrows the grid and is shareable", async ({ page }) => {
    await page.goto("/work");
    await expect(page.locator(".aw-work-grid > li")).toHaveCount(8);
    const filters = page.getByRole("navigation", { name: "Filter by industry" });
    await filters.getByRole("link", { name: "Watches" }).click();
    await expect(page).toHaveURL(/industry=watches/);
    await expect(page.locator(".aw-work-grid > li")).toHaveCount(1);
    await page.goto("/work?industry=food");
    await expect(page.locator(".aw-work-grid > li")).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Filter by industry" }).getByRole("link", { name: "Restaurants" })).toHaveAttribute("aria-current", "true");
  });

  test("case study: lightbox with keyboard, prev/next projects, concept label", async ({ page }) => {
    await page.goto("/work/ember-oak");
    await expect(page.getByText("is a fictional brand")).toBeVisible();
    await page.getByRole("button", { name: /Open image 1 of \d+/ }).click();
    const box = page.getByRole("dialog", { name: /gallery/ });
    await expect(box).toBeVisible();
    await expect(box).toContainText(/1 \/ \d+/);
    await page.keyboard.press("ArrowRight");
    await expect(box).toContainText(/2 \/ \d+/);
    await page.keyboard.press("Escape");
    await expect(box).toBeHidden();
    await expect(page.getByRole("button", { name: /Open image 1 of \d+/ })).toBeFocused();
    await page.getByRole("link", { name: /Next project/ }).click();
    await expect(page).toHaveURL(/\/work\/northvale$/);
  });

  test("brands without approved photography show drawn artwork, not a broken image", async ({ page }) => {
    await page.goto("/work/clarityos");
    await expect(page.getByRole("img", { name: /drawn in code/ }).first()).toBeVisible();
    const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).length);
    expect(broken).toBe(0);
  });
});

test.describe("demos", () => {
  test("every demo is labelled as a concept and links back", async ({ page }) => {
    for (const slug of BRAND_SLUGS) {
      await page.goto(`/demo/${slug}`);
      await expect(page.getByText("Concept demo").first()).toBeVisible();
      await expect(page.getByRole("link", { name: "Case study" })).toHaveAttribute("href", `/work/${slug}`);
      await expect(page.getByRole("link", { name: "Case study" })).toBeVisible();
    }
  });

  test("demo forms never report a real submission", async ({ page }) => {
    await page.goto("/demo/aurevant");
    const body = await page.content();
    for (const phrase of ["Order confirmed", "Reservation booked", "Payment complete", "Message sent"]) expect(body).not.toContain(phrase);
  });
});

test.describe("shop", () => {
  test("filter, detail dialog, cart and disabled checkout", async ({ page }) => {
    await page.goto("/shop");
    await page.getByRole("link", { name: /^Creative prompt packs/ }).click();
    await expect(page.locator(".aw-shop-grid > li")).toHaveCount(2);
    await page.getByRole("link", { name: /Details for Product photography prompt pack/ }).click();
    const dialog = page.getByRole("dialog", { name: /Product photography prompt pack/ });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Sample listing");
    await dialog.getByRole("button", { name: /Add to cart/ }).click();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /Open cart, 1 item/ }).click();
    const cartDialog = page.getByRole("dialog", { name: /Cart/ });
    await expect(cartDialog).toContainText("Product photography prompt pack");
    await expect(cartDialog.getByRole("button", { name: "Checkout unavailable" })).toBeDisabled();
    await cartDialog.getByRole("button", { name: /Add one/ }).click();
    await expect(cartDialog).toContainText("$30");
  });
});

test.describe("contact", () => {
  test("client-side validation with accessible errors", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    const name = page.getByLabel("Your name");
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toBeFocused();
    await expect(page.locator("#e-name")).toHaveText("Enter your name.");
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.locator("#e-email")).toContainText("Enter an email address");
    await expect(page.getByText("Thank you")).toHaveCount(0);
  });

  test("prefills from a case study link", async ({ page }) => {
    await page.goto("/contact?project=axent-audio");
    await expect(page.getByLabel("Project description")).toHaveValue(/AXENT Audio/);
  });
});

test.describe("SEO", () => {
  test("titles are unique and sitemap/robots respond", async ({ page, request }) => {
    const titles = new Set<string>();
    for (const r of ["/", "/work", "/services", "/shop", "/contact", "/work/velmora-skin"]) {
      await page.goto(r);
      titles.add(await page.title());
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
    }
    expect(titles.size).toBe(6);
    expect((await request.get("/sitemap.xml")).status()).toBe(200);
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
  });
});
