// Tính toán và định dạng thời gian đến hạn (deadline). Chỉ dùng API có sẵn của trình duyệt.

export const SOON_MS = 24 * 60 * 60 * 1000; // dưới 24 giờ là "sắp đến hạn"

export type Urgency = "none" | "later" | "soon" | "overdue";

type Deadlined = { done: boolean; due_at: string | null };

/** Mức khẩn của một việc tại thời điểm `now` (ms). Việc đã xong luôn là "none". */
export function getUrgency(task: Deadlined, now: number): Urgency {
  if (!task.due_at || task.done) return "none";
  const left = new Date(task.due_at).getTime() - now;
  if (left < 0) return "overdue";
  if (left < SOON_MS) return "soon";
  return "later";
}

/** "Còn 3 giờ 20 phút", "Còn 2 ngày", "Quá hạn 1 giờ"... */
export function formatRemaining(dueAt: string, now: number): string {
  const diff = new Date(dueAt).getTime() - now;
  const overdue = diff < 0;
  const mins = Math.floor(Math.abs(diff) / 60000);

  let text: string;
  if (mins < 1) text = overdue ? "vài giây" : "dưới 1 phút";
  else if (mins < 60) text = `${mins} phút`;
  else if (mins < 24 * 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    text = m ? `${h} giờ ${m} phút` : `${h} giờ`;
  } else {
    const d = Math.floor(mins / (24 * 60));
    const h = Math.floor((mins % (24 * 60)) / 60);
    text = h ? `${d} ngày ${h} giờ` : `${d} ngày`;
  }
  return overdue ? `Quá hạn ${text}` : `Còn ${text}`;
}

/** "17:30, 25/12/2026" theo múi giờ của máy. */
export function formatDue(dueAt: string): string {
  const d = new Date(dueAt);
  const time = d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });
  const date = d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  return `${time}, ${date}`;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** ISO (UTC) -> giá trị cho <input type="datetime-local"> theo giờ máy. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Giá trị <input type="datetime-local"> (giờ máy) -> ISO UTC; rỗng thì null. */
export function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Giá trị nhỏ nhất cho ô chọn: bây giờ (làm tròn xuống phút). */
export function nowLocalInput(): string {
  return toLocalInput(new Date().toISOString());
}
