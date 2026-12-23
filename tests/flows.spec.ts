import { test, expect } from "@playwright/test";
import { original } from "../src/config";
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  page.on("response", (r) => {
    if (r.status() >= 400) throw Error(r.url() + " " + r.status());
  });
  await page.goto("./");
  await expect(page.locator(".copy")).toBeVisible();
});
test("Arabic first, offers, home sections, search and filtering", async ({
  page: p,
}) => {
  await expect(p.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(p.locator(".motor img")).toBeVisible();
  await expect(p.locator(".motor canvas[data-ready]")).toHaveCount(0);
  await p.locator(".heroActions button").click();
  await expect(p.locator("#dates select")).toBeFocused();
  await p.locator(".lang").click();
  await p.reload();
  await expect(p.locator("html")).toHaveAttribute("dir", "ltr");
  await p.locator("nav").getByText("FAQ").click();
  await expect(p.locator("#faq")).toBeInViewport();
  await p.locator("summary").first().click();
  await expect(p.locator("details[open]")).toHaveCount(1);
  await p.locator("nav").getByText("Offers").click();
  await expect(p.locator(".card")).toHaveCount(
    original.filter((v) => v.offer).length,
  );
  await p.locator(".logo").first().click();
  await p.locator("#dates select").selectOption("2");
  await p.locator("#dates button").click();
  await expect(p.locator(".card")).toHaveCount(27);
  await p.locator(".tools button").click();
  await p.locator(".filters select").first().selectOption("0");
  await p.locator(".filters input[type=checkbox]").check();
  await expect(p.locator(".card")).toHaveCount(1);
  await p.locator(".find input").fill("zzz");
  await expect(p.locator(".empty")).toBeVisible();
  await p.locator(".empty button").click();
  await expect(p.locator(".card")).toHaveCount(29);
  await p.locator(".tools select").selectOption("desc");
  await expect(p.locator(".card h3").first()).toHaveText(
    "Mercedes-Benz G-Class",
  );
  await p.locator(".find input").fill("Yaris");
  await p.locator(".card").click();
  await expect(p.locator("aside select")).toHaveValue("2");
});
test("gallery and inquiry with precise rates", async ({ page: p, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await p.locator(".lang").click();
  await p.goto("./#/vehicle/yaris");
  await p.reload();
  await p.locator(".expand").first().click();
  await expect(p.locator("dialog.full")).toBeVisible();
  await p.keyboard.press("ArrowRight");
  await expect(p.locator("dialog.full .stage span")).toContainText("2 /");
  await p.keyboard.press("Escape");
  await p.locator(".thumbs button").nth(2).click();
  await p.locator("aside input[type=checkbox]").first().check();
  await expect(p.locator(".total")).toContainText("72 JOD");
  await p.locator("aside > .btn").click();
  await expect(p.locator("textarea")).toHaveValue(/Child seat/);
  await p.locator(".review button.btn").click();
  await expect(p.locator(".review button.btn")).toContainText("Copied");
  await p.keyboard.press("Escape");
  await p.locator("aside input[type=date]").last().fill("2000-01-01");
  await expect(p.locator("aside > .btn")).toBeDisabled();
});
test("local dashboard add, change, visibility, delete and restore", async ({
  page: p,
}) => {
  p.on("dialog", (d) => d.accept());
  await p.locator(".lang").click();
  await p.goto("./#/admin");
  const row = p.locator(".row").first();
  await row.getByText("Edit").click();
  await p.locator("dialog").getByLabel("Daily JOD").fill("301");
  await p.locator("dialog").getByLabel("Offer").selectOption("2");
  await p
    .locator("dialog")
    .getByRole("spinbutton", { name: "Discount %" })
    .fill("25");
  await p.locator("dialog .btn").click();
  await p.reload();
  await expect(row).toContainText("301 JOD");
  await row.getByText("Available").click();
  await expect(row).toContainText("Unavailable");
  await row.getByText("Hide").click();
  await p.goto("./#/vehicle/g-class");
  await expect(p.locator("main")).toContainText("Vehicle not listed");
  await p.goto("./#/admin");
  await p.getByText("Add vehicle").click();
  await p.getByLabel("English name").fill("Demo compact");
  await p.getByLabel("الاسم بالعربية").fill("سيارة تجريبية");
  await p
    .locator("input[type=file]")
    .setInputFiles("public/images/yaris-0.webp");
  await expect(p.locator(".photos img")).toHaveCount(1);
  await p.locator("dialog .btn").click();
  await expect(row).toContainText("Demo compact");
  await row.locator("button").last().click();
  await expect(p.locator(".row")).toHaveCount(29);
  await p.getByText("Restore defaults").click();
  await expect(row).toContainText("350 JOD");
  await expect(row).toContainText("Available");
});
test("responsive layout, touch navigation, direct links, both languages", async ({
  page: p,
}) => {
  for (const w of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    await p.setViewportSize({ width: w, height: w < 500 ? 800 : 960 });
    for (const path of ["", "fleet", "offers", "vehicle/g-class", "admin"]) {
      await p.goto("./#/" + path);
      await p
        .locator(path ? ".page" : ".copy")
        .first()
        .waitFor();
      for (let i = 0; i < 2; i++) {
        await p.locator(".lang").click();
        await p.evaluate(() => document.fonts.ready);
        expect(
          await p.evaluate(() => document.documentElement.scrollWidth),
          w + " " + path,
        ).toBeLessThanOrEqual(w);
      }
      if (!path && w < 981) {
        await p.locator(".menu").click();
        await expect(p.locator("nav")).toBeVisible();
        await p.locator(".menu").click();
      }
    }
  }
});
