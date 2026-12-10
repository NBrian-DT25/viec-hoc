"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AuthShell, ErrorBox, FieldIcon } from "@/components/AuthShell";
import { Icon } from "@/components/Icon";
import { PasswordField } from "@/components/PasswordField";
import { resetPassword, userExists } from "@/lib/storage";

const OTP_LENGTH = 6;
const OTP_SECONDS = 60;

const newOtp = () => String(Math.floor(100000 + Math.random() * 900000));

export function ForgotPasswordScreen({ base }: { base: string }) {
  const [step, setStep] = useState<"email" | "otp" | "reset" | "done">("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [expectedOtp, setExpectedOtp] = useState("");
  const [expiresAt, setExpiresAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  // Đếm ngược 60 giây cho mã OTP
  useEffect(() => {
    if (step !== "otp" || !expiresAt) return;
    const tick = () => setSecondsLeft(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [step, expiresAt]);

  const expired = step === "otp" && secondsLeft === 0;

  function issueOtp() {
    setExpectedOtp(newOtp());
    setExpiresAt(Date.now() + OTP_SECONDS * 1000);
    setSecondsLeft(OTP_SECONDS);
    setDigits(Array(OTP_LENGTH).fill(""));
    setError("");
    setTimeout(() => inputs.current[0]?.focus(), 0);
  }

  function sendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }
    if (!userExists(email.trim())) {
      setError("Email này chưa được đăng ký tài khoản.");
      return;
    }
    setError("");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("otp");
      issueOtp();
    }, 600);
  }

  function setDigit(i: number, value: string) {
    const d = value.replace(/\D/g, "");
    if (!d) {
      setDigits((cur) => cur.map((x, idx) => (idx === i ? "" : x)));
      return;
    }
    // Hỗ trợ dán nhiều số cùng lúc
    setDigits((cur) => {
      const next = [...cur];
      d.slice(0, OTP_LENGTH - i)
        .split("")
        .forEach((ch, k) => (next[i + k] = ch));
      return next;
    });
    inputs.current[Math.min(i + d.length, OTP_LENGTH - 1)]?.focus();
  }

  function onKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) inputs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < OTP_LENGTH - 1) inputs.current[i + 1]?.focus();
  }

  function verify(e: React.FormEvent) {
    e.preventDefault();
    if (expired) return;
    const code = digits.join("");
    if (code.length < OTP_LENGTH) return setError("Vui lòng nhập đủ 6 số.");
    if (code !== expectedOtp) {
      setError("Mã OTP chưa đúng. Vui lòng kiểm tra lại.");
      setDigits(Array(OTP_LENGTH).fill(""));
      inputs.current[0]?.focus();
      return;
    }
    setError("");
    setStep("reset");
  }

  function submitReset(e: React.FormEvent) {
    e.preventDefault();
    if (newPass.length < 6) return setError("Mật khẩu cần có ít nhất 6 ký tự.");
    if (newPass !== confirmPass) return setError("Mật khẩu xác nhận chưa khớp.");
    if (!resetPassword(email.trim(), newPass)) return setError("Không tìm thấy tài khoản. Vui lòng thử lại.");
    setError("");
    setStep("done");
  }

  return (
    <AuthShell>
      <header className="flex flex-col items-center text-center gap-sm">
        <div className="w-14 h-14 rounded-lg bg-primary-tint text-primary flex items-center justify-center mb-xs">
          <Icon name={step === "email" ? "lock_reset" : step === "otp" ? "pin" : step === "reset" ? "password" : "verified"} className="text-headline-lg" />
        </div>
        <h1 className="text-headline-md">
          {step === "email" ? "Quên mật khẩu" : step === "otp" ? "Nhập mã OTP" : step === "reset" ? "Tạo mật khẩu mới" : "Đặt lại mật khẩu thành công"}
        </h1>
        <p className="text-body-md text-on-surface-muted text-pretty">
          {step === "email" && "Nhập email sinh viên của bạn để nhận mã OTP đặt lại mật khẩu."}
          {step === "otp" && (
            <>
              Mã gồm 6 số đã được gửi tới <span className="text-label-lg text-on-surface break-all">{email.trim()}</span>.
            </>
          )}
          {step === "reset" && "Mã OTP chính xác. Hãy nhập mật khẩu mới cho tài khoản của bạn."}
          {step === "done" && "Mật khẩu của bạn đã được cập nhật. Hãy đăng nhập bằng mật khẩu mới."}
        </p>
      </header>

      {error && <ErrorBox message={error} />}

      {step === "email" && (
        <form onSubmit={sendEmail} noValidate className="flex flex-col gap-lg">
          <div className="flex flex-col gap-sm">
            <label htmlFor="email" className="text-label-lg">Email</label>
            <div className="relative flex items-center">
              <FieldIcon name="mail" />
              <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="24521228@gm.uit.edu.vn" value={email} onChange={(e) => setEmail(e.target.value)} className="input pl-3xl" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            <Icon name={loading ? "progress_activity" : "send"} className={`text-title-md ${loading ? "animate-spin" : ""}`} />
            {loading ? "Đang gửi..." : "Gửi mã OTP"}
          </button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={verify} noValidate className="flex flex-col gap-lg">
          {/* Chưa có dịch vụ email thật nên hiển thị mã để thử nghiệm */}
          {!expired && (
            <p className="rounded-md bg-surface-subtle px-lg py-md text-label-md text-on-surface-muted text-center">
              Chế độ thử nghiệm — mã OTP của bạn:{" "}
              <span className="text-label-lg text-on-surface tracking-widest tabular-nums">{expectedOtp}</span>
            </p>
          )}

          <div role="group" aria-label="Mã OTP 6 số" className="flex justify-center gap-sm">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputs.current[i] = el;
                }}
                value={d}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => onKeyDown(i, e)}
                onFocus={(e) => e.target.select()}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={OTP_LENGTH}
                disabled={expired}
                aria-label={`Số thứ ${i + 1}`}
                aria-invalid={!!error}
                className="input !px-0 w-11 h-12 !min-h-12 text-center text-title-lg tabular-nums disabled:opacity-50"
              />
            ))}
          </div>

          <p className={`text-center text-body-md tabular-nums ${expired ? "text-error" : "text-on-surface-muted"}`} aria-live="polite">
            {expired ? "Mã OTP đã hết hạn." : <>Mã hết hạn sau <span className="text-label-lg text-on-surface">{secondsLeft}s</span></>}
          </p>

          <button type="submit" disabled={expired} className="btn btn-primary w-full">
            <Icon name="verified_user" className="text-title-md" />
            Xác nhận
          </button>
          <button type="button" onClick={issueOtp} disabled={!expired} className="btn btn-secondary w-full">
            <Icon name="refresh" className="text-title-md" />
            {expired ? "Gửi lại mã" : `Gửi lại mã sau ${secondsLeft}s`}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("email");
              setError("");
            }}
            className="text-label-lg text-primary hover:underline self-center"
          >
            Đổi email khác
          </button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={submitReset} noValidate className="flex flex-col gap-lg">
          <PasswordField id="new-password" label="Mật khẩu mới" value={newPass} onChange={setNewPass} placeholder="Tối thiểu 6 ký tự" autoComplete="new-password" />
          <PasswordField id="confirm-password" label="Xác nhận mật khẩu mới" icon="verified_user" value={confirmPass} onChange={setConfirmPass} placeholder="Nhập lại mật khẩu mới" autoComplete="new-password" />
          <button type="submit" className="btn btn-primary w-full">
            <Icon name="save" className="text-title-md" />
            Lưu mật khẩu mới
          </button>
        </form>
      )}

      {step === "done" && (
        <div role="status" className="rounded-md bg-success-tint border border-success/30 px-lg py-md flex items-start gap-sm">
          <Icon name="check_circle" className="text-on-success-container shrink-0 mt-xs" />
          <p className="text-body-md text-on-success-container">Mật khẩu đã được đổi thành công.</p>
        </div>
      )}

      <footer className="pt-md border-t border-outline-subtle text-center">
        <Link href={`${base}/login`} className={step === "done" ? "btn btn-primary w-full" : "inline-flex items-center justify-center gap-xs min-h-11 px-md text-label-lg text-primary hover:underline rounded-md"}>
          <Icon name="arrow_back" className="text-title-md" />
          Quay lại đăng nhập
        </Link>
      </footer>
    </AuthShell>
  );
}
