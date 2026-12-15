import { expect, test } from "@playwright/test";
import { errorBox } from "./helpers";

test.describe("Màn quên mật khẩu", () => {
  test("email sai định dạng thì báo lỗi", async ({ page }) => {
    await page.goto("/desktop/forgot-password");
    await page.getByLabel("Email").fill("khong-phai-email");
    await page.getByRole("button", { name: "Gửi mã OTP" }).click();
    await expect(errorBox(page)).toContainText("Vui lòng nhập địa chỉ email hợp lệ.");
  });

  test("email đúng định dạng thì không còn báo lỗi định dạng", async ({ page }) => {
    // Khóa Supabase giả nên bước gửi mã sẽ lỗi kết nối, nhưng không phải lỗi định dạng email.
    await page.goto("/desktop/forgot-password");
    await page.getByLabel("Email").fill("11111111@gm.uit.edu.vn");
    await page.getByRole("button", { name: "Gửi mã OTP" }).click();
    await expect(page.getByText("Vui lòng nhập địa chỉ email hợp lệ.")).toHaveCount(0);
  });
});
