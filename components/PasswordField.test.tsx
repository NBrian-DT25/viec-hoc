import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { PasswordField } from "./PasswordField";

function Harness() {
  const [value, setValue] = useState("");
  return <PasswordField id="pw" label="Mật khẩu" value={value} onChange={setValue} />;
}

describe("Ô nhập mật khẩu", () => {
  it("mặc định ẩn mật khẩu", () => {
    render(<Harness />);
    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "password");
  });

  it("bấm nút con mắt thì hiện, bấm lại thì ẩn", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Ẩn mật khẩu" }));
    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "password");
  });

  it("giá trị gõ vào được giữ nguyên khi đổi chế độ hiện/ẩn", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(screen.getByLabelText("Mật khẩu"), "MatKhau@123");
    await user.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
    expect(screen.getByLabelText("Mật khẩu")).toHaveValue("MatKhau@123");
  });
});
