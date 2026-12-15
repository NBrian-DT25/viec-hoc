import type { Page } from "@playwright/test";

/** Hộp thông báo lỗi của ứng dụng (bỏ qua phần tử ẩn đọc chuyển trang của Next.js). */
export const errorBox = (page: Page) => page.locator('[role="alert"]:not(#__next-route-announcer__)');
