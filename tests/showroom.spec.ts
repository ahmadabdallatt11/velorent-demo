import { test, expect } from "@playwright/test";
test.use({
  reducedMotion: "no-preference",
  launchOptions: { args: ["--enable-unsafe-swiftshader"] },
});
test("a single 3D scene responds to scroll and releases on reduced motion", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  const motor = page.locator(".motor canvas");
  await expect(motor).toHaveAttribute("data-ready", "true", { timeout: 25000 });
  await expect(page.locator(".motor img")).toBeHidden();
  const before = await motor.screenshot();
  await page.mouse.wheel(0, 195);
  await expect
    .poll(() =>
      page
        .locator(".hero")
        .evaluate((s) =>
          parseFloat(getComputedStyle(s).getPropertyValue("--advance")),
        ),
    )
    .toBeGreaterThan(0.2);
  await page.waitForTimeout(600);
  expect((await motor.screenshot()).equals(before)).toBe(false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".motor img")).toBeVisible();
  await expect(page.locator("canvas[data-ready]")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("phone fallback skips WebGL, uses selected dates for fleet prices", async ({
  page,
}) => {
  const models: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".glb")) models.push(r.url());
  });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("./");
  await expect(page.locator(".motor img")).toBeVisible();
  await page.locator(".heroActions button").click();
  await page.locator("#dates button").click();
  await page.locator(".find input").fill("يارس");
  await expect(page.locator(".subtotal")).toContainText("60");
  await page
    .locator(".trip input")
    .last()
    .fill(
      await page
        .locator(".trip input")
        .first()
        .evaluate((a: HTMLInputElement) =>
          new Date(Date.parse(a.value) + 86400000).toISOString().slice(0, 10),
        ),
    );
  await expect(page.locator(".subtotal")).toContainText("25");
  await expect(page.locator(".cardfoot del")).toHaveCount(0);
  expect(models).toEqual([]);
});
