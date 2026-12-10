// Khóa đăng nhập tạm thời khi nhập sai nhiều lần (lưu ở trình duyệt)
// Khóa đăng nhập tạm thời khi nhập sai nhiều lần
export const MAX_ATTEMPTS = 5;
export const LOCK_SECONDS = 30;
const LOGIN_GUARD_KEY = "viec-hoc:login-guard";

type LoginGuard = { fails: number; lockUntil: number };

function readGuard(): LoginGuard {
  try {
    const raw = localStorage.getItem(LOGIN_GUARD_KEY);
    return raw ? (JSON.parse(raw) as LoginGuard) : { fails: 0, lockUntil: 0 };
  } catch {
    return { fails: 0, lockUntil: 0 };
  }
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
