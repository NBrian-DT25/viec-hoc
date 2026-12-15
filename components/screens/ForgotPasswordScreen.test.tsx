import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForgotPasswordScreen } from "./ForgotPasswordScreen";

const mocks = vi.hoisted(() => ({
  sendResetOtp: vi.fn(),
  verifyResetOtp: vi.fn(),
  setNewPassword: vi.fn(),
}));

vi.mock("@/lib/auth", () => mocks);

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
});

async function goToOtpStep() {
  mocks.sendResetOtp.mockResolvedValue({ ok: true });
  const user = userEvent.setup();
  render(<ForgotPasswordScreen base="/desktop" />);
  await user.type(screen.getByLabelText("Email"), "a@gm.uit.edu.vn");
  await user.click(screen.getByRole("button", { name: "Gửi mã OTP" }));
  await screen.findByText("Nhập mã OTP");
  return user;
}

describe("Màn quên mật khẩu", () => {
  it("email sai định dạng thì báo lỗi và không gửi mã", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordScreen base="/desktop" />);
    await user.type(screen.getByLabelText("Email"), "khong-phai-email");
    await user.click(screen.getByRole("button", { name: "Gửi mã OTP" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Vui lòng nhập địa chỉ email hợp lệ.");
    expect(mocks.sendResetOtp).not.toHaveBeenCalled();
  });

  it("gửi mã thành công thì hiện 6 ô OTP và đếm ngược 60 giây", async () => {
    await goToOtpStep();
    expect(screen.getAllByRole("textbox", { name: /Số thứ/ })).toHaveLength(6);
    expect(screen.getByText(/Mã hết hạn sau/)).toBeInTheDocument();
    expect(screen.getByText(/Mã hết hạn sau/).textContent).toMatch(/(60|59)s/);
    expect(screen.getByRole("button", { name: /Gửi lại mã sau/ })).toBeDisabled();
  });

  it("nhập thiếu số thì báo lỗi, không gọi kiểm tra", async () => {
    const user = await goToOtpStep();
    await user.type(screen.getByRole("textbox", { name: "Số thứ 1" }), "123");
    await user.click(screen.getByRole("button", { name: "Xác nhận" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Vui lòng nhập đủ 6 số.");
    expect(mocks.verifyResetOtp).not.toHaveBeenCalled();
  });

  it("nhập đúng 6 số thì sang bước tạo mật khẩu mới", async () => {
    mocks.verifyResetOtp.mockResolvedValue({ ok: true });
    const user = await goToOtpStep();
    await user.type(screen.getByRole("textbox", { name: "Số thứ 1" }), "123456");
    await user.click(screen.getByRole("button", { name: "Xác nhận" }));
    expect(mocks.verifyResetOtp).toHaveBeenCalledWith("a@gm.uit.edu.vn", "123456");
    expect(await screen.findByText("Tạo mật khẩu mới")).toBeInTheDocument();
  });

  it("mật khẩu mới ngắn hơn 6 ký tự hoặc không khớp thì bị từ chối", async () => {
    mocks.verifyResetOtp.mockResolvedValue({ ok: true });
    const user = await goToOtpStep();
    await user.type(screen.getByRole("textbox", { name: "Số thứ 1" }), "123456");
    await user.click(screen.getByRole("button", { name: "Xác nhận" }));
    await screen.findByText("Tạo mật khẩu mới");

    await user.type(screen.getByLabelText("Mật khẩu mới"), "12345");
    await user.click(screen.getByRole("button", { name: "Lưu mật khẩu mới" }));
    expect(screen.getByRole("alert")).toHaveTextContent("ít nhất 6 ký tự");

    await user.clear(screen.getByLabelText("Mật khẩu mới"));
    await user.type(screen.getByLabelText("Mật khẩu mới"), "matkhau1");
    await user.type(screen.getByLabelText("Xác nhận mật khẩu mới"), "khac");
    await user.click(screen.getByRole("button", { name: "Lưu mật khẩu mới" }));
    expect(screen.getByRole("alert")).toHaveTextContent("chưa khớp");
    expect(mocks.setNewPassword).not.toHaveBeenCalled();
  });
});
