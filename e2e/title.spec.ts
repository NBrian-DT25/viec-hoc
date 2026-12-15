import { expect, test } from "@playwright/test";

test.describe("Tiêu đề trang", () => {
  test("mọi màn dùng chung tiêu đề có tên ứng dụng và khẩu hiệu", async ({ page }) => {
    for (const path of ["/", "/desktop/login", "/mobile/register"]) {
      await page.goto(path);
      await expect(page).toHaveTitle("Việc học của tôi | Quản lý việc học mỗi ngày");
    }
  });
});
