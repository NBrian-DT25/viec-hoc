// Lưu trữ cục bộ (localStorage) để mô phỏng đăng nhập và dữ liệu công việc khi chưa có backend.

export type Task = { id: number; title: string; done: boolean };
export type User = { name: string; email: string; password: string };

const USERS_KEY = "viec-hoc:users";
const SESSION_KEY = "viec-hoc:session";
const TASKS_KEY = "viec-hoc:tasks";

const DEFAULT_TASKS: Task[] = [
  { id: 1, title: "Đọc bài React", done: false },
  { id: 2, title: "Ôn Next.js", done: false },
  { id: 3, title: "Làm báo cáo thực hành", done: true },
];

// Tài khoản có sẵn để đăng nhập thử
const SEED_USER: User = {
  name: "Sinh viên",
  email: "24521228@gm.uit.edu.vn",
  password: "thanhnhan",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getUsers(): User[] {
  const stored = read<User[]>(USERS_KEY, []);
  return stored.some((u) => u.email.toLowerCase() === SEED_USER.email) ? stored : [SEED_USER, ...stored];
}

export function registerUser(user: User): "ok" | "exists" {
  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === user.email.toLowerCase())) {
    return "exists";
  }
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  return "ok";
}

export function login(email: string, password: string): boolean {
  const user = getUsers().find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
  );
  if (!user) return false;
  localStorage.setItem(SESSION_KEY, user.email);
  return true;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function getSession(): string | null {
  return localStorage.getItem(SESSION_KEY);
}

function tasksKey(email: string) {
  return `${TASKS_KEY}:${email.toLowerCase()}`;
}

export function loadTasks(email: string): Task[] {
  return read<Task[]>(tasksKey(email), DEFAULT_TASKS);
}

export function saveTasks(email: string, tasks: Task[]) {
  localStorage.setItem(tasksKey(email), JSON.stringify(tasks));
}

// Khóa đăng nhập tạm thời khi nhập sai nhiều lần
export const MAX_ATTEMPTS = 5;
export const LOCK_SECONDS = 30;
const LOGIN_GUARD_KEY = "viec-hoc:login-guard";

type LoginGuard = { fails: number; lockUntil: number };

function readGuard(): LoginGuard {
  return read<LoginGuard>(LOGIN_GUARD_KEY, { fails: 0, lockUntil: 0 });
}

/** Thời điểm (ms) hết khóa; 0 nếu không bị khóa. */
export function getLockUntil(): number {
  const { lockUntil } = readGuard();
  return lockUntil > Date.now() ? lockUntil : 0;
}

/** Ghi nhận một lần sai. Trả về số lần còn lại và thời điểm hết khóa (nếu vừa bị khóa). */
export function recordFailedLogin(): { remaining: number; lockUntil: number } {
  const guard = readGuard();
  const fails = (guard.lockUntil && guard.lockUntil <= Date.now() ? 0 : guard.fails) + 1;
  if (fails >= MAX_ATTEMPTS) {
    const lockUntil = Date.now() + LOCK_SECONDS * 1000;
    localStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify({ fails: 0, lockUntil }));
    return { remaining: 0, lockUntil };
  }
  localStorage.setItem(LOGIN_GUARD_KEY, JSON.stringify({ fails, lockUntil: 0 }));
  return { remaining: MAX_ATTEMPTS - fails, lockUntil: 0 };
}

export function resetLoginGuard() {
  localStorage.removeItem(LOGIN_GUARD_KEY);
}

export function userExists(email: string): boolean {
  return getUsers().some((u) => u.email.toLowerCase() === email.toLowerCase());
}

/** Đặt mật khẩu mới cho tài khoản (cả tài khoản có sẵn). */
export function resetPassword(email: string, password: string): boolean {
  const users = getUsers();
  const target = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!target) return false;
  localStorage.setItem(
    USERS_KEY,
    JSON.stringify(users.map((u) => (u === target ? { ...u, password } : u))),
  );
  resetLoginGuard();
  return true;
}
