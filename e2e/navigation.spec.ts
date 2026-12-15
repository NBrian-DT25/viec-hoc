import { expect, test } from "@playwright/test";

test.describe("Luồng chuyển màn hình", () => {
  test("trang chọn bản dẫn tới đúng luồng desktop và mobile", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Bản Desktop/ }).click();
    await expect(page).toHaveURL(/\/desktop$/);

    await page.goto("/");
    await page.getByRole("link", { name: /Bản Mobile/ }).click();
    await expect(page).toHaveURL(/\/mobile$/);
  });

  for (const flow of ["desktop", "mobile"]) {
    test(`luồng ${flow}: đi từ trang chủ qua đăng nhập, đăng ký, quên mật khẩu mà không lạc sang luồng khác`, async ({ page }) => {
      await page.goto(`/${flow}`);
      await page.getByRole("link", { name: "Đăng nhập" }).first().click();
      await expect(page).toHaveURL(new RegExp(`/${flow}/login$`));

      await page.getByRole("link", { name: "Quên mật khẩu?" }).click();
      await expect(page).toHaveURL(new RegExp(`/${flow}/forgot-password$`));
      await expect(page.getByRole("heading", { name: "Quên mật khẩu" })).toBeVisible();

      await page.getByRole("link", { name: "Quay lại đăng nhập" }).click();
      await page.getByRole("link", { name: "Đăng ký ngay" }).click();
      await expect(page).toHaveURL(new RegExp(`/${flow}/register$`));
      await expect(page.getByRole("heading", { name: "Tạo tài khoản mới" })).toBeVisible();
    });
  }
});
