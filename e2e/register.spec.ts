import { expect, test } from "@playwright/test";
import { errorBox } from "./helpers";

test.describe("Màn đăng ký", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/desktop/register");
    await page.getByLabel("Họ và tên").fill("Nguyễn Minh Anh");
    await page.getByLabel("Email").fill("11111111@gm.uit.edu.vn");
  });

  test("mật khẩu dưới 6 ký tự bị từ chối", async ({ page }) => {
    await page.getByLabel("Mật khẩu", { exact: true }).fill("12345");
    await page.getByLabel("Xác nhận mật khẩu").fill("12345");
    await page.getByRole("button", { name: "Đăng ký tài khoản" }).click();
    await expect(errorBox(page)).toContainText("ít nhất 6 ký tự");
  });

  test("mật khẩu xác nhận không khớp bị từ chối", async ({ page }) => {
    await page.getByLabel("Mật khẩu", { exact: true }).fill("MatKhau@123");
    await page.getByLabel("Xác nhận mật khẩu").fill("MatKhau@124");
    await page.getByRole("button", { name: "Đăng ký tài khoản" }).click();
    await expect(errorBox(page)).toContainText("chưa khớp");
  });
});
