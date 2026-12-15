import { expect, test } from "@playwright/test";
import { errorBox } from "./helpers";

test.describe("Màn đăng nhập", () => {
  test("để trống thì báo lỗi, không chuyển trang", async ({ page }) => {
    await page.goto("/desktop/login");
    await page.getByRole("button", { name: "Đăng nhập" }).click();
    await expect(errorBox(page)).toContainText("Vui lòng nhập email và mật khẩu.");
    await expect(page).toHaveURL(/\/desktop\/login$/);
  });

  test("nút con mắt hiện và ẩn mật khẩu", async ({ page }) => {
    await page.goto("/desktop/login");
    const password = page.getByLabel("Mật khẩu", { exact: true });
    await password.fill("MatKhau@123");
    await expect(password).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Hiện mật khẩu" }).click();
    await expect(password).toHaveAttribute("type", "text");
  });

  test("chưa đăng nhập mà vào trang công việc thì bị chuyển về đăng nhập", async ({ page }) => {
    await page.goto("/desktop/tasks");
    await expect(page).toHaveURL(/\/desktop\/login$/);
    await page.goto("/mobile/tasks");
    await expect(page).toHaveURL(/\/mobile\/login$/);
  });
});
