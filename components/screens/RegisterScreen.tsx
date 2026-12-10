"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell, ErrorBox, FieldIcon } from "@/components/AuthShell";
import { Icon, Logo } from "@/components/Icon";
import { PasswordField } from "@/components/PasswordField";
import { signUp } from "@/lib/auth";

export function RegisterScreen({ base }: { base: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    const m = email.trim();
    if (!n) return setError("Vui lòng nhập họ và tên của bạn.");
    if (!m || !/^\S+@\S+\.\S+$/.test(m)) return setError("Email chưa đúng định dạng.");
    if (password.length < 6) return setError("Mật khẩu cần có ít nhất 6 ký tự.");
    if (password !== confirm) return setError("Mật khẩu xác nhận chưa khớp.");

    setError("");
    setNotice("");
    setLoading(true);
    const result = await signUp(n, m, password);
    setLoading(false);
    if (!result.ok) return setError(result.message);
    if (result.needsConfirm) {
      setNotice("Đã gửi email xác nhận. Hãy bấm liên kết trong hộp thư rồi đăng nhập.");
      return;
    }
    router.push(`${base}/tasks`);
  }

  return (
    <AuthShell>
      <header className="flex flex-col items-center text-center gap-sm">
        <Link href={base} aria-label="Về trang chủ" className="flex items-center gap-sm">
          <Logo />
          <span className="text-title-lg">Việc học của tôi</span>
        </Link>
        <h1 className="text-headline-md">Tạo tài khoản mới</h1>
        <p className="text-body-md text-on-surface-muted">Bắt đầu quản lý việc học mỗi ngày</p>
      </header>

      {error && <ErrorBox message={error} />}
      {notice && (
        <div role="status" className="rounded-md bg-success-tint border border-success/30 px-lg py-md flex items-start gap-sm">
          <Icon name="mark_email_read" className="text-on-success-container shrink-0 mt-xs" />
          <p className="text-body-md text-on-success-container">{notice}</p>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-md">
        <div className="flex flex-col gap-xs">
          <label htmlFor="name" className="text-label-lg">Họ và tên</label>
          <div className="relative flex items-center">
            <FieldIcon name="person" />
            <input id="name" type="text" autoComplete="name" placeholder="Nguyễn Minh Anh" value={name} onChange={(e) => setName(e.target.value)} className="input pl-3xl" />
          </div>
        </div>
        <div className="flex flex-col gap-xs">
          <label htmlFor="email" className="text-label-lg">Email</label>
          <div className="relative flex items-center">
            <FieldIcon name="mail" />
            <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="24521228@gm.uit.edu.vn" value={email} onChange={(e) => setEmail(e.target.value)} className="input pl-3xl" />
          </div>
        </div>
        <PasswordField id="password" label="Mật khẩu" value={password} onChange={setPassword} placeholder="Tối thiểu 6 ký tự" autoComplete="new-password" />
        <PasswordField id="confirm" label="Xác nhận mật khẩu" icon="verified_user" value={confirm} onChange={setConfirm} placeholder="Nhập lại mật khẩu" autoComplete="new-password" />
        <button type="submit" disabled={loading} className="btn btn-primary w-full mt-xs">
          <Icon name={loading ? "progress_activity" : "person_add"} className={`text-title-md ${loading ? "animate-spin" : ""}`} />
          {loading ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}
        </button>
      </form>

      <footer className="pt-md border-t border-outline-subtle text-center text-body-md text-on-surface-muted">
        Đã có tài khoản?{" "}
        <Link href={`${base}/login`} className="text-label-lg text-primary hover:underline px-xs">
          Đăng nhập
        </Link>
      </footer>
    </AuthShell>
  );
}
