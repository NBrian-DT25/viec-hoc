import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getLockUntil,
  LOCK_SECONDS,
  MAX_ATTEMPTS,
  recordFailedLogin,
  resetLoginGuard,
} from "./loginGuard";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-15T10:00:00.000Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("khóa đăng nhập khi nhập sai", () => {
  it("mỗi lần sai giảm số lần còn lại", () => {
    expect(recordFailedLogin().remaining).toBe(MAX_ATTEMPTS - 1);
    expect(recordFailedLogin().remaining).toBe(MAX_ATTEMPTS - 2);
  });

  it("sai đủ số lần thì bị khóa đúng 30 giây", () => {
    let last = recordFailedLogin();
    for (let i = 1; i < MAX_ATTEMPTS; i++) last = recordFailedLogin();
    expect(last.remaining).toBe(0);
    expect(last.lockUntil).toBe(Date.now() + LOCK_SECONDS * 1000);
    expect(getLockUntil()).toBe(last.lockUntil);
  });

  it("hết 30 giây thì mở khóa", () => {
    for (let i = 0; i < MAX_ATTEMPTS; i++) recordFailedLogin();
    expect(getLockUntil()).not.toBe(0);
    vi.advanceTimersByTime(LOCK_SECONDS * 1000 + 1);
    expect(getLockUntil()).toBe(0);
  });

  it("sau khi hết khóa, bộ đếm bắt đầu lại từ đầu", () => {
    for (let i = 0; i < MAX_ATTEMPTS; i++) recordFailedLogin();
    vi.advanceTimersByTime(LOCK_SECONDS * 1000 + 1);
    expect(recordFailedLogin().remaining).toBe(MAX_ATTEMPTS - 1);
  });

  it("đăng nhập đúng (resetLoginGuard) xóa bộ đếm", () => {
    recordFailedLogin();
    recordFailedLogin();
    resetLoginGuard();
    expect(recordFailedLogin().remaining).toBe(MAX_ATTEMPTS - 1);
  });

  it("dữ liệu hỏng trong localStorage không làm sập, coi như chưa có lần sai", () => {
    localStorage.setItem("viec-hoc:login-guard", "{không phải json");
    expect(getLockUntil()).toBe(0);
  });
});
