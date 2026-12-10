"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, Logo } from "@/components/Icon";
import { getSession, loadTasks, logout, saveTasks, type Task } from "@/lib/storage";

type Filter = "all" | "active" | "done";
type ViewState = "list" | "loading" | "empty" | "error";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "active", label: "Chưa xong" },
  { key: "done", label: "Đã xong" },
];

const valid = (s: string) => s.length >= 1 && s.length <= 120;

export function TasksScreen({ base }: { base: string }) {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<ViewState>("list");
  const [newTitle, setNewTitle] = useState("");
  const [addError, setAddError] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [deleting, setDeleting] = useState<Task | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Bảo vệ trang: chưa đăng nhập thì chuyển về /login
  useEffect(() => {
    const session = getSession();
    if (!session) {
      router.replace(`${base}/login`);
      return;
    }
    setEmail(session);
    setTasks(loadTasks(session));
  }, [router, base]);

  function update(next: Task[]) {
    setTasks(next);
    if (email) saveTasks(email, next);
  }

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    const title = newTitle.trim();
    if (!valid(title)) return setAddError(true);
    setAddError(false);
    update([{ id: Date.now(), title, done: false }, ...tasks]);
    setNewTitle("");
    setView("list");
  }

  function saveEdit(id: number) {
    const title = editTitle.trim();
    if (!valid(title)) return;
    update(tasks.map((t) => (t.id === id ? { ...t, title } : t)));
    setEditingId(null);
  }

  function askDelete(task: Task) {
    setDeleting(task);
    dialogRef.current?.showModal();
  }

  function confirmDelete() {
    if (deleting) update(tasks.filter((t) => t.id !== deleting.id));
    setDeleting(null);
    dialogRef.current?.close();
  }

  function handleLogout() {
    logout();
    router.push(`${base}/login`);
  }

  if (!email) return null;

  const filtered = tasks.filter((t) =>
    filter === "active" ? !t.done : filter === "done" ? t.done : true,
  );

  let summary = `${filtered.length} công việc`;
  if (view === "loading") summary = "Đang tải...";
  if (view === "empty") summary = "0 công việc";
  if (view === "error") summary = "";

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-surface-card border-b border-outline-subtle">
        <div className="max-w-[48rem] mx-auto w-full px-lg @min-[40rem]:px-xl py-lg flex items-center justify-between gap-sm @min-[40rem]:gap-lg">
          <Link href={base} className="flex items-center gap-sm @min-[40rem]:gap-md min-w-0">
            <Logo size="lg" />
            <span className="text-title-lg truncate">Việc học của tôi</span>
          </Link>
          <button type="button" onClick={handleLogout} className="btn btn-secondary px-md @min-[40rem]:px-lg shrink-0">
            <Icon name="logout" className="text-title-md" />
            Đăng xuất
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[48rem] mx-auto px-lg @min-[40rem]:px-xl py-xl @min-[40rem]:py-2xl flex flex-col gap-xl">
        <section className="bg-surface-card rounded-lg border border-outline-subtle p-lg @min-[40rem]:p-xl card-shadow">
          <form onSubmit={addTask} noValidate className="flex flex-col gap-sm">
            <label htmlFor="new-task" className="text-label-lg">Tên công việc</label>
            <div className="flex flex-col @min-[40rem]:flex-row @min-[40rem]:items-center gap-md">
              <input
                id="new-task"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ví dụ: Ôn tập cấu trúc dữ liệu..."
                aria-invalid={addError}
                aria-describedby="new-task-error"
                className="input flex-1"
              />
              <button type="submit" className="btn btn-primary shrink-0">
                <Icon name="add" className="text-title-lg" />
                Thêm công việc
              </button>
            </div>
            {addError && (
              <p id="new-task-error" role="alert" className="text-label-md text-error pt-xs">
                Tên phải có 1–120 ký tự
              </p>
            )}
          </form>
        </section>

        <section aria-label="Bộ lọc công việc" className="flex flex-wrap items-center justify-between gap-md">
          <div role="group" aria-label="Lọc theo trạng thái" className="inline-flex flex-wrap gap-sm">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => {
                  setFilter(f.key);
                  setView("list");
                }}
                className={`min-h-11 px-lg py-sm rounded-md text-label-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  filter === f.key
                    ? "bg-primary text-on-primary"
                    : "bg-surface-card border border-outline-subtle text-on-surface-muted hover:bg-surface-subtle"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <span className="text-body-md text-on-surface-muted tabular-nums">{summary}</span>
        </section>

        <section aria-label="Danh sách công việc" className="flex flex-col gap-md">
          {view === "loading" &&
            [0, 1, 2].map((i) => (
              <div key={i} aria-busy="true" aria-label="Đang tải công việc" className="bg-surface-card rounded-lg border border-outline-subtle px-xl py-lg flex items-center justify-between gap-md animate-pulse">
                <div className="flex items-center gap-md flex-1">
                  <div className="w-6 h-6 rounded-sm bg-surface-subtle shrink-0" />
                  <div className="h-5 w-3/5 rounded-sm bg-surface-subtle" />
                </div>
                <div className="hidden @min-[40rem]:flex gap-sm shrink-0">
                  <div className="w-16 h-11 rounded-md bg-surface-subtle" />
                  <div className="w-16 h-11 rounded-md bg-surface-subtle" />
                </div>
              </div>
            ))}

          {view === "error" && (
            <div role="alert" className="bg-surface-card rounded-lg border border-error/30 p-2xl card-shadow flex flex-col items-center text-center gap-lg">
              <div className="w-12 h-12 rounded-full bg-error-tint text-error flex items-center justify-center">
                <Icon name="cloud_off" className="text-headline-md" />
              </div>
              <div className="flex flex-col gap-xs">
                <p className="text-title-md">Không tải được dữ liệu</p>
                <p className="text-body-md text-on-surface-muted">Vui lòng kiểm tra kết nối mạng và thử lại.</p>
              </div>
              <button type="button" onClick={() => setView("list")} className="btn btn-primary">
                <Icon name="refresh" className="text-title-md" />
                Thử lại
              </button>
            </div>
          )}

          {(view === "empty" || (view === "list" && filtered.length === 0)) && (
            <div className="bg-surface-card rounded-lg border border-outline-subtle p-3xl card-shadow flex flex-col items-center text-center gap-lg">
              <div className="w-24 h-24 rounded-lg bg-primary-tint text-primary flex items-center justify-center">
                <Icon name="checklist" className="text-[48px]" />
              </div>
              <p className="text-body-lg text-on-surface-muted">Chưa có công việc nào, hãy thêm việc đầu tiên</p>
            </div>
          )}

          {view === "list" &&
            filtered.map((task) =>
              editingId === task.id ? (
                <article key={task.id} className="bg-surface-card rounded-lg border-2 border-primary px-lg @min-[40rem]:px-xl py-lg card-shadow flex flex-col @min-[40rem]:flex-row @min-[40rem]:items-center gap-md">
                  <input
                    autoFocus
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit(task.id);
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    aria-label="Sửa tên công việc"
                    aria-invalid={!valid(editTitle.trim())}
                    className="input flex-1"
                  />
                  <div className="flex gap-sm shrink-0">
                    <button type="button" onClick={() => saveEdit(task.id)} className="btn btn-primary px-lg">
                      <Icon name="check" className="text-title-md" />
                      Lưu
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="btn btn-subtle">
                      Hủy
                    </button>
                  </div>
                </article>
              ) : (
                <article key={task.id} className="bg-surface-card rounded-lg border border-outline-subtle px-lg @min-[40rem]:px-xl py-lg card-shadow flex flex-col @min-[40rem]:flex-row @min-[40rem]:items-center justify-between gap-md">
                  <div className="flex items-center gap-md min-w-0 flex-1">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={task.done}
                      aria-label={`${task.done ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành"} ${task.title}`}
                      onClick={() => update(tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))}
                      className={`shrink-0 w-6 h-6 rounded-sm flex items-center justify-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        task.done ? "bg-success text-on-primary" : "border-2 border-outline bg-surface-card hover:border-primary"
                      }`}
                    >
                      {task.done && <Icon name="check" className="text-body-md" />}
                    </button>
                    <span className={`text-body-md break-words min-w-0 ${task.done ? "text-on-surface-subtle line-through" : "text-on-surface"}`}>
                      {task.title}
                    </span>
                  </div>
                  <footer className="flex items-center gap-sm shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(task.id);
                        setEditTitle(task.title);
                      }}
                      className="btn btn-subtle gap-xs"
                    >
                      <Icon name="edit" className="text-title-md" />
                      Sửa
                    </button>
                    <button type="button" onClick={() => askDelete(task)} className="btn btn-danger-soft gap-xs">
                      <Icon name="delete" className="text-title-md" />
                      Xóa
                    </button>
                  </footer>
                </article>
              ),
            )}
        </section>

        <section aria-label="Chuyển trạng thái hiển thị" className="pt-xl border-t border-outline-subtle flex flex-wrap items-center gap-sm">
          <span className="text-label-md text-on-surface-subtle mr-sm">Xem trạng thái:</span>
          {([
            ["list", "Danh sách"],
            ["loading", "Đang tải"],
            ["empty", "Danh sách rỗng"],
            ["error", "Lỗi tải dữ liệu"],
          ] as [ViewState, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setView(key)}
              aria-pressed={view === key}
              className={`min-h-11 px-md py-xs rounded-md text-label-md border transition-colors duration-150 hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-primary ${
                view === key ? "bg-primary-tint border-primary text-primary" : "bg-surface-card border-outline-subtle text-on-surface"
              }`}
            >
              {label}
            </button>
          ))}
        </section>
      </main>

      <dialog
        ref={dialogRef}
        role="alertdialog"
        aria-labelledby="delete-title"
        aria-describedby="delete-body"
        onClose={() => setDeleting(null)}
        className="m-auto rounded-lg bg-surface-card border border-outline-subtle p-xl @min-[40rem]:p-2xl card-shadow max-w-[28rem] w-[calc(100%-32px)]"
      >
        <h2 id="delete-title" className="text-title-lg mb-md">Xác nhận xóa công việc?</h2>
        <p id="delete-body" className="text-body-md text-on-surface-muted mb-xl">
          Bạn có chắc muốn xóa công việc &ldquo;<span className="text-label-lg text-on-surface">{deleting?.title}</span>&rdquo;? Hành động này không thể hoàn tác.
        </p>
        <div className="flex items-center justify-end gap-md">
          <button type="button" onClick={() => dialogRef.current?.close()} className="btn btn-subtle px-xl">Hủy</button>
          <button type="button" onClick={confirmDelete} className="btn btn-danger">Xóa</button>
        </div>
      </dialog>
    </div>
  );
}
