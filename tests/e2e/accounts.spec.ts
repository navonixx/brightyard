import { expect, test, type Page } from "@playwright/test";
import { loadEnvConfig } from "@next/env";

/**
 * Site accounts: sign up, log in/out, favourites, settings, and the admin "Site users" page.
 * The test server runs on the local embedded database (see playwright.config.ts), so these
 * accounts never reach the live database.
 */
loadEnvConfig(process.cwd());

const skipIntro = (page: Page) => page.addInitScript(() => sessionStorage.setItem("aw-intro-seen", "1"));
const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

/** Each test looks like its own visitor, so the per-connection rate limits don't interfere. */
async function freshVisitor(page: Page) {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` });
  await skipIntro(page);
}

async function signUp(page: Page, opts: { name?: string; email?: string; password?: string; next?: string } = {}) {
  const email = opts.email ?? `e2e-${uid()}@example.com`;
  const password = opts.password ?? "correct-horse-42";
  await page.goto(opts.next ? `/signup?next=${encodeURIComponent(opts.next)}` : "/signup");
  await page.getByLabel("Your name").fill(opts.name ?? "Test Visitor");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel(/I agree to the/).check();
  await page.getByRole("button", { name: "Create free account" }).click();
  return { email, password };
}

test.describe("accounts", () => {
  test("sign up, see the dashboard, log out and log back in", async ({ page }) => {
    await freshVisitor(page);
    const { email, password } = await signUp(page, { name: "Asha Patel" });
    await expect(page).toHaveURL(/\/account\?welcome=1/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome, Asha!");
    await expect(page.getByRole("link", { name: /Your account \(Asha Patel\)/ })).toBeVisible({ timeout: 10_000 });

    await page.goto("/account/settings");
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login\?next=%2Faccount/);

    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.locator(".aw-form-msg.is-error")).toHaveText("Email or password is incorrect.");
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hi, Asha");
  });

  test("signed in: the cart appears, takes products and checkout stays disabled", async ({ page }) => {
    await freshVisitor(page);
    await signUp(page, { next: "/shop?category=prompts" });
    await expect(page).toHaveURL(/\/shop\?category=prompts/);
    await page.getByRole("link", { name: /Details for Product photography prompt pack/ }).click();
    const dialog = page.getByRole("dialog", { name: /Product photography prompt pack/ });
    await dialog.getByRole("button", { name: /Add to cart/ }).click();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /Open cart, 1 item/ }).click();
    const cartDialog = page.getByRole("dialog", { name: /Cart/ });
    await expect(cartDialog).toContainText("Product photography prompt pack");
    await expect(cartDialog.getByRole("button", { name: "Checkout unavailable" })).toBeDisabled();
    await cartDialog.getByRole("button", { name: /Add one/ }).click();
    await expect(cartDialog).toContainText("$30");
  });

  test("sign-up validation and duplicate emails", async ({ page }) => {
    await freshVisitor(page);
    await page.goto("/signup");
    await page.getByRole("button", { name: "Create free account" }).click();
    await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Your name")).toBeFocused();
    await expect(page.getByText("Please accept the terms to continue.")).toBeVisible();

    const { email } = await signUp(page);
    await expect(page).toHaveURL(/\/account/);
    await page.goto("/account/settings");
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/$/);
    await signUp(page, { email });
    await expect(page.getByText("This email is already registered — log in instead.")).toBeVisible();
  });

  test("favourites: a signed-out save goes to login and back; saved items show in the dashboard", async ({ page }) => {
    await freshVisitor(page);
    await page.goto("/prompts");
    await page.getByRole("button", { name: "Save Logo concept brief to favourites" }).click();
    await expect(page).toHaveURL(/\/login\?next=%2Fprompts/);
    await page.getByRole("link", { name: "Create a free account" }).click();
    await expect(page).toHaveURL(/\/signup\?next=%2Fprompts/);
    await page.getByLabel("Your name").fill("Fav Tester");
    await page.getByLabel("Email", { exact: true }).fill(`e2e-${uid()}@example.com`);
    await page.getByLabel("Password", { exact: true }).fill("correct-horse-42");
    await page.getByLabel(/I agree to the/).check();
    await page.getByRole("button", { name: "Create free account" }).click();
    await expect(page).toHaveURL(/\/prompts$/);

    const save = page.getByRole("button", { name: "Save Logo concept brief to favourites" });
    await save.click();
    await expect(page.getByRole("button", { name: "Remove Logo concept brief from favourites" })).toHaveAttribute("aria-pressed", "true");

    await page.goto("/account/favorites");
    await expect(page.getByRole("link", { name: "Logo concept brief" })).toBeVisible();
    await page.getByRole("button", { name: "Remove Logo concept brief from favourites" }).click();
    await expect(page.getByText("Nothing saved yet.", { exact: false })).toBeVisible();
  });

  test("settings: rename, then delete the account", async ({ page }) => {
    await freshVisitor(page);
    const { email, password } = await signUp(page, { name: "Old Name" });
    await expect(page).toHaveURL(/\/account/);
    await page.goto("/account/settings");
    await page.getByLabel("Name", { exact: true }).fill("New Name");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Profile saved." })).toBeVisible();

    await page.getByLabel("Type DELETE to confirm").fill("DELETE");
    await page.getByRole("button", { name: "Delete my account" }).click();
    await expect(page).toHaveURL(/\/\?deleted=1/);
    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.locator(".aw-form-msg.is-error")).toHaveText("Email or password is incorrect.");
  });

  test("account pages and the admin list are protected", async ({ page, request }) => {
    await freshVisitor(page);
    for (const path of ["/account", "/account/favorites", "/account/plan", "/account/settings"]) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`/login\\?next=${encodeURIComponent(path)}`));
    }
    await page.goto("/admin/site-users");
    await expect(page).toHaveURL(/\/admin\/login/);
    expect((await request.get("/admin/site-users-export", { maxRedirects: 0 })).status()).toBeGreaterThanOrEqual(300);
    expect((await request.get("/api/me")).headers()["cache-control"]).toContain("no-store");
  });

  test("admin can find, suspend and delete a site user", async ({ page, browser, browserName }) => {
    test.skip(!process.env.ADMIN_PASSWORD, "ADMIN_PASSWORD is not set");
    // The admin cookie is HTTPS-only in production builds, and WebKit refuses it on http://127.0.0.1.
    test.skip(browserName === "webkit", "admin login needs HTTPS in WebKit");
    await freshVisitor(page);
    const { email, password } = await signUp(page, { name: "Admin Target" });
    await expect(page).toHaveURL(/\/account/);

    const admin = await (await browser.newContext()).newPage();
    await admin.goto("/admin/login");
    await admin.getByLabel(/password/i).fill(process.env.ADMIN_PASSWORD!);
    await admin.getByRole("button", { name: "Sign in" }).click();
    await admin.waitForURL(/\/admin$/);
    await admin.goto(`/admin/site-users?q=${encodeURIComponent(email)}`);
    await admin.getByRole("link", { name: "Admin Target" }).click();
    await expect(admin.getByRole("heading", { level: 1, name: "Admin Target" })).toBeVisible();
    await admin.locator("#su-status").selectOption("suspended");
    await admin.getByRole("button", { name: "Save changes" }).click();
    await expect(admin.getByText("Saved. The account is suspended and signed out everywhere.")).toBeVisible();

    // The suspended visitor is signed out and can't log back in.
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login/);
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.locator(".aw-form-msg.is-error")).toContainText("This account is suspended");

    admin.once("dialog", (d) => d.accept());
    await admin.getByRole("button", { name: "Delete account" }).click();
    await expect(admin).toHaveURL(/\/admin\/site-users\?deleted=1/);
    await admin.context().close();
  });
});
