import { describe, expect, it } from "vitest";
import { countUrgency, filterTasks, isValidTitle, sortByUrgency, TITLE_MAX } from "./todo";

const NOW = new Date("2026-12-15T10:00:00.000Z").getTime();
const HOUR = 60 * 60 * 1000;
const at = (ms: number) => new Date(NOW + ms).toISOString();

type T = { id: number; done: boolean; due_at: string | null };
const task = (id: number, done: boolean, due: number | null): T => ({
  id,
  done,
  due_at: due === null ? null : at(due),
});

describe("isValidTitle", () => {
  it("từ chối tên rỗng hoặc chỉ có khoảng trắng", () => {
    expect(isValidTitle("")).toBe(false);
    expect(isValidTitle("    ")).toBe(false);
  });

  it("chấp nhận tên 1–120 ký tự (kể cả mốc biên)", () => {
    expect(isValidTitle("a")).toBe(true);
    expect(isValidTitle("a".repeat(TITLE_MAX))).toBe(true);
  });

  it("từ chối tên dài hơn 120 ký tự", () => {
    expect(isValidTitle("a".repeat(TITLE_MAX + 1))).toBe(false);
  });

  it("bỏ khoảng trắng hai đầu trước khi đếm", () => {
    expect(isValidTitle("  Ôn Next.js  ")).toBe(true);
    expect(isValidTitle(" ".repeat(5) + "a".repeat(TITLE_MAX) + " ".repeat(5))).toBe(true);
  });
});

describe("filterTasks", () => {
  const list = [task(1, false, null), task(2, true, null), task(3, false, null)];

  it("'all' giữ nguyên tất cả", () => {
    expect(filterTasks(list, "all")).toHaveLength(3);
  });

  it("'active' chỉ giữ việc chưa xong", () => {
    expect(filterTasks(list, "active").map((t) => t.id)).toEqual([1, 3]);
  });

  it("'done' chỉ giữ việc đã xong", () => {
    expect(filterTasks(list, "done").map((t) => t.id)).toEqual([2]);
  });
});

describe("sortByUrgency", () => {
  it("việc khẩn lên đầu, theo hạn gần nhất; việc khác giữ nguyên thứ tự", () => {
    const list = [
      task(1, false, null), // không hạn
      task(2, false, 3 * 24 * HOUR), // còn xa
      task(3, false, 5 * HOUR), // sắp đến hạn
      task(4, false, -HOUR), // quá hạn
      task(5, false, 2 * HOUR), // sắp đến hạn (gần hơn việc 3)
    ];
    expect(sortByUrgency(list, NOW).map((t) => t.id)).toEqual([4, 5, 3, 1, 2]);
  });

  it("không làm thay đổi mảng gốc", () => {
    const list = [task(1, false, null), task(2, false, HOUR)];
    sortByUrgency(list, NOW);
    expect(list.map((t) => t.id)).toEqual([1, 2]);
  });

  it("việc đã xong không được coi là khẩn", () => {
    const list = [task(1, false, null), task(2, true, HOUR)];
    expect(sortByUrgency(list, NOW).map((t) => t.id)).toEqual([1, 2]);
  });
});

describe("countUrgency", () => {
  it("đếm riêng việc sắp đến hạn và việc quá hạn", () => {
    const list = [
      task(1, false, HOUR),
      task(2, false, 20 * HOUR),
      task(3, false, -HOUR),
      task(4, true, -HOUR), // đã xong: bỏ qua
      task(5, false, 2 * 24 * HOUR), // còn xa: bỏ qua
      task(6, false, null),
    ];
    expect(countUrgency(list, NOW)).toEqual({ overdue: 1, soon: 2 });
  });
});
