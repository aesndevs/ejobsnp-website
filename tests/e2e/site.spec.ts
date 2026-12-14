import { expect, test, type Page } from "@playwright/test";

/** Every page rebuilt in Next.js */
const PAGES = [
  "/",
  "/about-us/",
  "/our-services/",
  "/contact/",
  "/blog/",
  "/job-list/",
  "/privacy-policy/",
  "/termsconditions/",
];

/** Returns the visible primary navigation, opening the mobile menu first on small screens */
async function primaryNav(page: Page) {
  const menuButton = page.getByRole("button", { name: "Open menu" });
  if (await menuButton.isVisible()) {
    await menuButton.click();
    return page.getByRole("navigation", { name: "Mobile" });
  }
  return page.getByRole("navigation", { name: "Main" });
}

test.describe("Homepage", () => {
  test("renders the hero with the headline and a working Apply link", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/E-Jobs Nepal/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Hire Smarter");
    await expect(page.getByRole("link", { name: /Apply Now/i }).first()).toHaveAttribute(
      "href",
      /docs\.google\.com\/forms/,
    );
  });

  test("switches article pages in place without reloading", async ({ page }) => {
    await page.goto("/");
    const pageTwo = page.getByRole("button", { name: "Page 2" });
    test.skip((await pageTwo.count()) === 0, "WordPress API unavailable, so only fallback posts are shown");

    const firstTitle = page.locator('[aria-live="polite"] h3').first();
    const before = (await firstTitle.textContent()) ?? "";

    await pageTwo.scrollIntoViewIfNeeded();
    await pageTwo.click();

    await expect(pageTwo).toHaveAttribute("aria-current", "page");
    await expect(firstTitle).not.toHaveText(before);
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe("Navigation", () => {
  test("goes from the homepage to About Us and marks it as the current page", async ({ page }) => {
    await page.goto("/");
    const nav = await primaryNav(page);
    // On desktop, About Us is inside a dropdown
    const group = nav.getByRole("button", { name: "About Us" });
    if (await group.isVisible()) await group.click();
    await nav.getByRole("link", { name: /^About Us/ }).click();

    await expect(page).toHaveURL(/\/about-us\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bridging Nepal");
    await expect(page).toHaveTitle("About Us | E-Jobs Nepal");
  });

  test("has no broken internal links on any page", async ({ page, request }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "Links are identical on mobile; checked once on desktop");
    test.setTimeout(120_000);

    const checked = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      const hrefs = await page
        .locator('a[href^="/"]')
        .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href") ?? ""))]);

      for (const href of hrefs.map((link) => link.split("#")[0]).filter(Boolean)) {
        if (checked.has(href)) continue;
        checked.add(href);
        const response = await request.get(href);
        expect(response.status(), `${href} linked from ${path}`).toBeLessThan(400);
      }
    }
  });

  test("every page has its own title and a single main heading", async ({ page }) => {
    const titles = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 }), path).toHaveCount(1);
      titles.add(await page.title());
    }
    expect(titles.size).toBe(PAGES.length);
  });

  test("redirects the legacy /about URL to /about-us/", async ({ page }) => {
    await page.goto("/about");
    await expect(page).toHaveURL(/\/about-us\/$/);
  });

  test("shows the custom 404 page with a way back home", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist/");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/couldn.t find that page/i);

    await page.getByRole("link", { name: /Back to home/ }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe("Responsive layout", () => {
  test("mobile menu opens, lists every page and closes with Escape", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile-only behaviour");

    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();

    const menu = page.getByRole("navigation", { name: "Mobile" });
    await expect(menu).toBeVisible();
    for (const label of ["Home", "About Us", "Privacy Policy", "Terms & Conditions", "Our Services", "Job List", "Blog", "Contact"]) {
      await expect(menu.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  });

  test("pages never scroll sideways on a phone", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "Mobile-only check");

    for (const path of PAGES) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("Dropdown navigation", () => {
  test("groups open on click, show their pages and close with Escape", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "Desktop-only dropdowns");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    const services = nav.getByRole("button", { name: "Our Services" });

    await expect(services).toHaveAttribute("aria-expanded", "false");
    await services.click();
    await expect(services).toHaveAttribute("aria-expanded", "true");
    await expect(nav.getByRole("link", { name: /Job List/ })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(nav.getByRole("link", { name: /Job List/ })).toBeHidden();
    await expect(services).toBeFocused();

    await nav.getByRole("button", { name: "About Us" }).click();
    await nav.getByRole("link", { name: /Privacy Policy/ }).click();
    await expect(page).toHaveURL(/\/privacy-policy\/$/);
    await expect(nav.getByRole("button", { name: "About Us" })).toHaveAttribute("aria-expanded", "false");
  });
});

test.describe("Inner pages", () => {
  test("services page shows both service lines and the six BPO services", async ({ page }) => {
    await page.goto("/our-services/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Hire and Scale");
    await expect(page.locator("#recruitment")).toBeVisible();
    await expect(page.locator("#bpo h3")).toHaveCount(6);
  });

  test("contact form checks its fields before sending", async ({ page }) => {
    await page.goto("/contact/");
    let posted = false;
    await page.route("**/api/contact/", (route) => {
      posted = true;
      return route.abort();
    });

    await page.getByRole("button", { name: "Send Message" }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
    await expect(page.getByLabel("Your name")).toBeFocused();
    expect(posted).toBe(false);
  });

  test("contact API rejects an invalid message", async ({ request }) => {
    const response = await request.post("/api/contact/", { data: { name: "", email: "nope", message: "" } });
    expect(response.status()).toBe(422);
  });

  test("blog lists articles and opens one at its original URL", async ({ page }) => {
    await page.goto("/blog/");
    const firstLink = page.locator('main a[href^="/20"]').first();
    test.skip((await firstLink.count()) === 0, "WordPress API unavailable");

    const href = (await firstLink.getAttribute("href")) ?? "";
    expect(href).toMatch(/^\/\d{4}\/\d{2}\/\d{2}\/[\w-]+\/$/);
    await page.goto(href);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".article-body p").first()).toBeVisible();
    const nav = await primaryNav(page);
    await expect(nav.getByRole("link", { name: "Blog", exact: true })).toHaveAttribute("aria-current", "page");
  });

  test("blog search filters the list", async ({ page }) => {
    await page.goto("/blog/");
    await page.getByPlaceholder("Search articles").fill("zzzz-no-such-article");
    await expect(page.getByText("No articles match your search.")).toBeVisible();
  });

  test("legal pages show a table of contents that links to each section", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "The table of contents is shown on wide screens");
    await page.goto("/privacy-policy/");
    const toc = page.getByRole("navigation", { name: "On this page" });
    await toc.getByRole("link").first().click();
    await expect(page).toHaveURL(/#1-about-e-jobs-nepal$/);
  });
});

test.describe("Dashboard", () => {
  test("sends visitors who aren't signed in to the sign-in page", async ({ page }) => {
    for (const path of ["/admin/", "/admin/messages/", "/admin/jobs/new/", "/admin/posts/"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/login\/$/);
    }
    await expect(page.getByRole("heading", { name: "Sign in to the dashboard" })).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
  });

  test("is hidden from search engines", async ({ page }) => {
    await page.goto("/admin/login/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("an unknown job shows the 404 page", async ({ page }) => {
    await page.goto("/job-list/no-such-job/");
    await expect(page.getByRole("heading", { name: "We couldn't find that page" })).toBeVisible();
  });
});
