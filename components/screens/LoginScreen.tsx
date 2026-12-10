"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthShell, ErrorBox, FieldIcon } from "@/components/AuthShell";
import { Icon, Logo } from "@/components/Icon";
import { PasswordField } from "@/components/PasswordField";
import { signIn } from "@/lib/auth";
import { getLockUntil, LOCK_SECONDS, MAX_ATTEMPTS, recordFailedLogin, resetLoginGuard } from "@/lib/loginGuard";

export function LoginScreen({ base }: { base: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lockUntil, setLockUntil] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const locked = secondsLeft > 0;

  // Khôi phục trạng thái khóa (kể cả khi tải lại trang)
  useEffect(() => {
    setLockUntil(getLockUntil());
  }, []);

  // Đếm ngược đến khi hết khóa
  useEffect(() => {
    if (!lockUntil) {
      setSecondsLeft(0);
      return;
    }
    const tick = () => {
      const left = Math.ceil((lockUntil - Date.now()) / 1000);
      if (left <= 0) {
        setLockUntil(0);
        setSecondsLeft(0);
        setError("");
      } else {
        setSecondsLeft(left);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [lockUntil]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (locked) return;
    if (!email.trim() || !password) {
      setError("Vui lòng nhập email và mật khẩu.");
      return;
    }
    setError("");
    setLoading(true);
    const result = await signIn(email.trim(), password);
    if (result.ok) {
      resetLoginGuard();
      router.push(`${base}/tasks`);
      return;
    }
    setLoading(false);
    // Chỉ tính vào số lần sai khi sai thông tin đăng nhập
    if (result.message !== "invalid") {
      setError(result.message);
      return;
    }
    const { remaining, lockUntil: until } = recordFailedLogin();
    if (until) {
      setPassword("");
      setLockUntil(until);
    } else {
      setError(`Email hoặc mật khẩu chưa đúng. Bạn còn ${remaining} lần thử.`);
    }
  }

  return (
    <AuthShell>
      <header className="flex flex-col items-center text-center gap-sm">
        <Link href={base} aria-label="Về trang chủ" className="flex items-center gap-sm">
          <Logo />
          <h1 className="text-headline-md">Việc học của tôi</h1>
        </Link>
        <p className="text-body-md text-on-surface-muted">Quản lý việc học mỗi ngày</p>
      </header>

      {locked ? (
        <ErrorBox message={`Bạn đã nhập sai ${MAX_ATTEMPTS} lần. Đăng nhập tạm khóa ${LOCK_SECONDS} giây, vui lòng thử lại sau ${secondsLeft} giây.`} />
      ) : (
        error && <ErrorBox message={error} />
      )}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-lg">
        <div className="flex flex-col gap-sm">
          <label htmlFor="email" className="text-label-lg">Email</label>
          <div className="relative flex items-center">
            <FieldIcon name="mail" />
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="24521228@gm.uit.edu.vn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input pl-3xl"
            />
          </div>
        </div>
        <PasswordField
          id="password"
          label="Mật khẩu"
          value={password}
          onChange={setPassword}
          placeholder="Nhập mật khẩu"
          autoComplete="current-password"
          labelExtra={
            <Link
              href={`${base}/forgot-password`}
              className="text-label-md text-primary hover:underline rounded-sm px-xs"
            >
              Quên mật khẩu?
            </Link>
          }
        />
        <button type="submit" disabled={loading || locked} className="btn btn-primary w-full">
          <Icon name={loading ? "progress_activity" : locked ? "lock_clock" : "login"} className={`text-title-md ${loading ? "animate-spin" : ""}`} />
          {loading ? "Đang đăng nhập..." : locked ? `Thử lại sau ${secondsLeft}s` : "Đăng nhập"}
        </button>
      </form>

      <footer className="pt-md border-t border-outline-subtle text-center text-body-md text-on-surface-muted">
        Chưa có tài khoản?{" "}
        <Link href={`${base}/register`} className="text-label-lg text-primary hover:underline px-xs">
          Đăng ký ngay
        </Link>
      </footer>
    </AuthShell>
  );
}
