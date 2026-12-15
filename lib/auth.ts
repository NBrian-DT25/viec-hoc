import { getSupabase } from "./supabase";

export type AuthResult = { ok: true } | { ok: false; message: string };

const fail = (message: string): AuthResult => ({ ok: false, message });

/** Email của người đang đăng nhập, hoặc null. */
export async function getSessionEmail(): Promise<string | null> {
  const { data } = await getSupabase().auth.getSession();
  return data.session?.user.email ?? null;
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  try {
    const { error } = await getSupabase().auth.signInWithPassword({ email, password });
    if (!error) return { ok: true };
    const msg = error.message.toLowerCase();
    if (msg.includes("email not confirmed")) {
      return fail("Email chưa được xác nhận. Hãy kiểm tra hộp thư của bạn.");
    }
    // Chỉ sai thông tin đăng nhập mới được tính vào số lần thử
    if (error.code === "invalid_credentials" || msg.includes("invalid login credentials")) {
      return fail("invalid");
    }
    if (msg.includes("secret api key") || msg.includes("forbidden")) {
      return fail("Khóa Supabase không hợp lệ. Hãy dùng khóa publishable trong .env.local.");
    }
    // Lỗi 5xx: máy chủ xác thực của Supabase đang gặp sự cố, không phải do người dùng
    if ((error.status ?? 0) >= 500) {
      return fail("Máy chủ xác thực đang gặp sự cố. Vui lòng thử lại sau ít phút.");
    }
    return fail("Không đăng nhập được lúc này. Vui lòng thử lại sau.");
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (/secret api key|forbidden/i.test(msg)) {
      return fail("Khóa Supabase không hợp lệ. Hãy dùng khóa publishable trong .env.local.");
    }
    return fail("Không kết nối được máy chủ. Vui lòng kiểm tra cấu hình hoặc mạng.");
  }
}

export async function signUp(name: string, email: string, password: string): Promise<AuthResult & { needsConfirm?: boolean }> {
  const { data, error } = await getSupabase().auth.signUp({
    email,
    password,
    options: { data: { name } },
  });
  if (error) {
    if (/already|registered/i.test(error.message)) return fail("Email này đã được đăng ký. Hãy đăng nhập.");
    return fail("Không tạo được tài khoản. Vui lòng thử lại.");
  }
  // Người dùng đã tồn tại: Supabase trả về identities rỗng
  if (data.user && data.user.identities?.length === 0) return fail("Email này đã được đăng ký. Hãy đăng nhập.");
  // Bật xác nhận email thì chưa có phiên đăng nhập
  if (!data.session) return { ok: true, needsConfirm: true };
  return { ok: true };
}

export async function signOut() {
  await getSupabase().auth.signOut();
}

/** Quên mật khẩu bước 1: gửi mã OTP 6 số về email (không tạo tài khoản mới). */
export async function sendResetOtp(email: string): Promise<AuthResult> {
  const { error } = await getSupabase().auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false },
  });
  if (!error) return { ok: true };
  if (/rate|seconds|too many/i.test(error.message)) return fail("Bạn thao tác quá nhanh. Vui lòng đợi một lát rồi thử lại.");
  if (/not allowed|not found|signups/i.test(error.message)) return fail("Email này chưa được đăng ký tài khoản.");
  return fail("Không gửi được mã OTP. Vui lòng thử lại.");
}

/** Bước 2: xác thực mã OTP (thành công sẽ có phiên tạm để đổi mật khẩu). */
export async function verifyResetOtp(email: string, token: string): Promise<AuthResult> {
  const { error } = await getSupabase().auth.verifyOtp({ email, token, type: "email" });
  if (error) return fail("Mã OTP chưa đúng hoặc đã hết hạn.");
  return { ok: true };
}

/** Bước 3: đặt mật khẩu mới rồi đăng xuất để người dùng đăng nhập lại. */
export async function setNewPassword(password: string): Promise<AuthResult> {
  const supabase = getSupabase();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (/same|different/i.test(error.message)) return fail("Mật khẩu mới phải khác mật khẩu cũ.");
    return fail("Không đổi được mật khẩu. Vui lòng thử lại.");
  }
  await supabase.auth.signOut();
  return { ok: true };
}
