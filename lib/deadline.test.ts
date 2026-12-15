import { describe, expect, it } from "vitest";
import { formatRemaining, fromLocalInput, getUrgency, SOON_MS, toLocalInput } from "./deadline";

const NOW = new Date("2026-12-15T10:00:00.000Z").getTime();
const HOUR = 60 * 60 * 1000;
const at = (ms: number) => new Date(NOW + ms).toISOString();

describe("getUrgency", () => {
  it("việc không có hạn thì không khẩn", () => {
    expect(getUrgency({ done: false, due_at: null }, NOW)).toBe("none");
  });

  it("việc đã xong luôn là none dù đã quá hạn", () => {
    expect(getUrgency({ done: true, due_at: at(-2 * HOUR) }, NOW)).toBe("none");
  });

  it("còn dưới 24 giờ là soon", () => {
    expect(getUrgency({ done: false, due_at: at(5 * HOUR) }, NOW)).toBe("soon");
    expect(getUrgency({ done: false, due_at: at(SOON_MS - 60_000) }, NOW)).toBe("soon");
  });

  it("đúng 24 giờ trở lên là later (mốc biên)", () => {
    expect(getUrgency({ done: false, due_at: at(SOON_MS) }, NOW)).toBe("later");
    expect(getUrgency({ done: false, due_at: at(3 * 24 * HOUR) }, NOW)).toBe("later");
  });

  it("đã qua hạn là overdue", () => {
    expect(getUrgency({ done: false, due_at: at(-1) }, NOW)).toBe("overdue");
  });
});

describe("formatRemaining", () => {
  it("hiện phút khi còn dưới 1 giờ", () => {
    expect(formatRemaining(at(45 * 60_000), NOW)).toBe("Còn 45 phút");
  });

  it("hiện giờ và phút", () => {
    expect(formatRemaining(at(HOUR + 20 * 60_000), NOW)).toBe("Còn 1 giờ 20 phút");
    expect(formatRemaining(at(5 * HOUR), NOW)).toBe("Còn 5 giờ");
  });

  it("hiện ngày khi còn từ 24 giờ", () => {
    expect(formatRemaining(at(3 * 24 * HOUR), NOW)).toBe("Còn 3 ngày");
    expect(formatRemaining(at(24 * HOUR + 2 * HOUR), NOW)).toBe("Còn 1 ngày 2 giờ");
  });

  it("hiện 'Quá hạn' khi đã qua hạn", () => {
    expect(formatRemaining(at(-2 * HOUR), NOW)).toBe("Quá hạn 2 giờ");
  });
});

describe("chuyển đổi ngày giờ cho ô nhập", () => {
  it("fromLocalInput trả null khi để trống hoặc sai định dạng", () => {
    expect(fromLocalInput("")).toBeNull();
    expect(fromLocalInput("không phải ngày")).toBeNull();
  });

  it("đi và về giữ nguyên giá trị (round-trip)", () => {
    const iso = fromLocalInput("2026-12-25T17:30");
    expect(iso).not.toBeNull();
    expect(toLocalInput(iso)).toBe("2026-12-25T17:30");
  });

  it("toLocalInput của null là chuỗi rỗng", () => {
    expect(toLocalInput(null)).toBe("");
  });
});
