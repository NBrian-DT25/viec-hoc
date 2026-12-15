// Logic thuần của danh sách công việc: kiểm tra tên, lọc, sắp xếp việc khẩn.
// Tách riêng khỏi giao diện để test được mà không cần trình duyệt hay database.

import { getUrgency } from "./deadline";

export type Filter = "all" | "active" | "done";

export type TaskLike = { done: boolean; due_at: string | null };

export const TITLE_MAX = 120;

/** Tên hợp lệ: sau khi bỏ khoảng trắng hai đầu phải dài 1–120 ký tự. */
export function isValidTitle(title: string): boolean {
  const t = title.trim();
  return t.length >= 1 && t.length <= TITLE_MAX;
}

export function filterTasks<T extends TaskLike>(tasks: T[], filter: Filter): T[] {
  if (filter === "active") return tasks.filter((t) => !t.done);
  if (filter === "done") return tasks.filter((t) => t.done);
  return tasks;
}

/** Việc chưa xong và còn dưới 24 giờ (hoặc đã quá hạn). */
export function isUrgent(task: TaskLike, now: number): boolean {
  const u = getUrgency(task, now);
  return u === "soon" || u === "overdue";
}

/** Việc khẩn lên đầu (hạn gần nhất trước); các việc còn lại giữ nguyên thứ tự. */
export function sortByUrgency<T extends TaskLike>(tasks: T[], now: number): T[] {
  return [...tasks].sort((a, b) => {
    const ua = isUrgent(a, now);
    const ub = isUrgent(b, now);
    if (ua !== ub) return ua ? -1 : 1;
    if (ua && ub) return new Date(a.due_at!).getTime() - new Date(b.due_at!).getTime();
    return 0;
  });
}

export function countUrgency(tasks: TaskLike[], now: number): { overdue: number; soon: number } {
  let overdue = 0;
  let soon = 0;
  for (const t of tasks) {
    const u = getUrgency(t, now);
    if (u === "overdue") overdue++;
    else if (u === "soon") soon++;
  }
  return { overdue, soon };
}
