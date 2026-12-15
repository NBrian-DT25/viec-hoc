import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginScreen } from "./LoginScreen";

const { push, signIn } = vi.hoisted(() => ({ push: vi.fn(), signIn: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn() }) }));
vi.mock("@/lib/auth", () => ({ signIn }));

async function fillAndSubmit(email: string, password: string) {
  const user = userEvent.setup();
  await user.clear(screen.getByLabelText("Email"));
  if (email) await user.type(screen.getByLabelText("Email"), email);
  await user.clear(screen.getByLabelText("Mật khẩu"));
  if (password) await user.type(screen.getByLabelText("Mật khẩu"), password);
  await user.click(screen.getByRole("button", { name: /^Đăng nhập$/ }));
}

beforeEach(() => {
  push.mockClear();
  signIn.mockReset();
});

describe("Màn đăng nhập", () => {
  it("báo lỗi khi để trống email hoặc mật khẩu, không gọi đăng nhập", async () => {
    render(<LoginScreen base="/desktop" />);
    await fillAndSubmit("", "");
    expect(await screen.findByRole("alert")).toHaveTextContent("Vui lòng nhập email và mật khẩu.");
    expect(signIn).not.toHaveBeenCalled();
  });

  it("đăng nhập đúng thì chuyển tới danh sách công việc của đúng luồng", async () => {
    signIn.mockResolvedValue({ ok: true });
    render(<LoginScreen base="/mobile" />);
    await fillAndSubmit("a@gm.uit.edu.vn", "matkhau");
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/mobile/tasks"));
    expect(signIn).toHaveBeenCalledWith("a@gm.uit.edu.vn", "matkhau");
  });

  it("sai mật khẩu thì báo số lần thử còn lại", async () => {
    signIn.mockResolvedValue({ ok: false, message: "invalid" });
    render(<LoginScreen base="/desktop" />);
    await fillAndSubmit("a@gm.uit.edu.vn", "sai");
    expect(await screen.findByRole("alert")).toHaveTextContent("Bạn còn 4 lần thử");
    expect(push).not.toHaveBeenCalled();
  });

  it("sai 5 lần thì khóa nút đăng nhập", async () => {
    signIn.mockResolvedValue({ ok: false, message: "invalid" });
    render(<LoginScreen base="/desktop" />);
    for (let i = 0; i < 5; i++) {
      await fillAndSubmit("a@gm.uit.edu.vn", "sai");
      await vi.waitFor(() => expect(signIn).toHaveBeenCalledTimes(i + 1));
    }
    const locked = await screen.findByRole("button", { name: /Thử lại sau/ });
    expect(locked).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("tạm khóa 30 giây");
  });

  it("lỗi máy chủ không bị tính vào số lần thử sai", async () => {
    signIn.mockResolvedValue({ ok: false, message: "Máy chủ xác thực đang gặp sự cố." });
    render(<LoginScreen base="/desktop" />);
    await fillAndSubmit("a@gm.uit.edu.vn", "matkhau");
    expect(await screen.findByRole("alert")).toHaveTextContent("Máy chủ xác thực đang gặp sự cố.");
    expect(screen.getByRole("alert")).not.toHaveTextContent("lần thử");
  });
});
