import { expect, test } from "@playwright/test";

test.describe("Luồng mobile 390px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const path of ["/mobile", "/mobile/login", "/mobile/register", "/mobile/forgot-password"]) {
    test(`${path} không bị tràn ngang`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("khung mobile không rộng quá 390px dù màn hình lớn", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/mobile/login");
    const card = page.locator("article").first();
    const box = await card.boundingBox();
    expect(box!.width).toBeLessThanOrEqual(390);
  });
});
