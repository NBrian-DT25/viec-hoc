import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TasksScreen } from "./TasksScreen";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  getSessionEmail: vi.fn(),
  signOut: vi.fn(),
  fetchTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

// Next.js thật trả về cùng một đối tượng router ở mọi lần render nên mock cũng phải ổn định
const router = { push: vi.fn(), replace: mocks.replace };
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/auth", () => ({ getSessionEmail: mocks.getSessionEmail, signOut: mocks.signOut }));
vi.mock("@/lib/tasks", () => ({
  fetchTasks: mocks.fetchTasks,
  createTask: mocks.createTask,
  updateTask: mocks.updateTask,
  deleteTask: mocks.deleteTask,
}));

const HOUR = 60 * 60 * 1000;
const inHours = (h: number) => new Date(Date.now() + h * HOUR).toISOString();

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
  mocks.getSessionEmail.mockResolvedValue("a@gm.uit.edu.vn");
  mocks.fetchTasks.mockResolvedValue([
    { id: 1, title: "Đọc bài React", done: false, due_at: null },
    { id: 2, title: "Làm báo cáo", done: true, due_at: null },
  ]);
  mocks.updateTask.mockResolvedValue(undefined);
});

describe("Màn danh sách công việc", () => {
  it("chưa đăng nhập thì chuyển về trang đăng nhập", async () => {
    mocks.getSessionEmail.mockResolvedValue(null);
    render(<TasksScreen base="/desktop" />);
    await vi.waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/desktop/login"));
    expect(mocks.fetchTasks).not.toHaveBeenCalled();
  });

  it("hiện danh sách lấy từ database và số lượng", async () => {
    render(<TasksScreen base="/desktop" />);
    expect(await screen.findByText("Đọc bài React")).toBeInTheDocument();
    expect(screen.getByText("Làm báo cáo")).toBeInTheDocument();
    expect(screen.getByText("2 công việc")).toBeInTheDocument();
  });

  it("hiện lỗi kèm nút Thử lại khi không tải được dữ liệu", async () => {
    mocks.fetchTasks.mockRejectedValueOnce(new Error("mạng"));
    render(<TasksScreen base="/desktop" />);
    expect(await screen.findByText("Không tải được dữ liệu")).toBeInTheDocument();
    mocks.fetchTasks.mockResolvedValueOnce([{ id: 9, title: "Sau khi thử lại", done: false, due_at: null }]);
    await userEvent.setup().click(screen.getByRole("button", { name: "Thử lại" }));
    expect(await screen.findByText("Sau khi thử lại")).toBeInTheDocument();
  });

  it("tên rỗng thì báo lỗi và không gọi database", async () => {
    render(<TasksScreen base="/desktop" />);
    await screen.findByText("Đọc bài React");
    await userEvent.setup().click(screen.getByRole("button", { name: /Thêm công việc/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("Tên phải có 1–120 ký tự");
    expect(mocks.createTask).not.toHaveBeenCalled();
  });

  it("thêm việc: chờ database ghi xong rồi mới hiện trong danh sách", async () => {
    let resolveCreate!: (v: unknown) => void;
    mocks.createTask.mockReturnValue(new Promise((r) => (resolveCreate = r)));
    render(<TasksScreen base="/desktop" />);
    await screen.findByText("Đọc bài React");
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Tên công việc"), "Ôn Next.js");
    await user.click(screen.getByRole("button", { name: /Thêm công việc/ }));

    expect(mocks.createTask).toHaveBeenCalledWith("Ôn Next.js", null);
    expect(screen.queryByText("Ôn Next.js")).not.toBeInTheDocument(); // chưa ghi xong

    resolveCreate({ id: 3, title: "Ôn Next.js", done: false, due_at: null });
    expect(await screen.findByText("Ôn Next.js")).toBeInTheDocument();
  });

  it("hạn chót trong quá khứ bị từ chối", async () => {
    render(<TasksScreen base="/desktop" />);
    await screen.findByText("Đọc bài React");
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Tên công việc"), "Việc có hạn");
    const due = screen.getByLabelText(/Hạn chót/);
    await user.type(due, "2020-01-01T08:00");
    await user.click(screen.getByRole("button", { name: /Thêm công việc/ }));
    expect(await screen.findByText("Hạn chót phải là thời điểm trong tương lai")).toBeInTheDocument();
    expect(mocks.createTask).not.toHaveBeenCalled();
  });

  it("đánh dấu hoàn thành gọi updateTask rồi đổi trạng thái", async () => {
    render(<TasksScreen base="/desktop" />);
    await screen.findByText("Đọc bài React");
    const box = screen.getByRole("checkbox", { name: /Đánh dấu hoàn thành Đọc bài React/ });
    await userEvent.setup().click(box);
    expect(mocks.updateTask).toHaveBeenCalledWith(1, { done: true });
    await vi.waitFor(() => expect(box).toHaveAttribute("aria-checked", "true"));
  });
});

describe("Thông báo việc sắp đến hạn", () => {
  it("việc còn dưới 24 giờ hiện khung thông báo, nhãn 'Còn…' và lên đầu danh sách", async () => {
    mocks.fetchTasks.mockResolvedValue([
      { id: 1, title: "Việc còn xa", done: false, due_at: inHours(72) },
      { id: 2, title: "Việc gấp", done: false, due_at: inHours(5) },
    ]);
    render(<TasksScreen base="/desktop" />);
    expect(await screen.findByText(/Có 1 công việc sắp đến hạn trong 24 giờ tới/)).toBeInTheDocument();
    expect(screen.getByText(/^Còn 4 giờ|^Còn 5 giờ/)).toBeInTheDocument();

    const titles = screen.getAllByRole("article").map((a) => within(a).getByText(/Việc (gấp|còn xa)/).textContent);
    expect(titles).toEqual(["Việc gấp", "Việc còn xa"]);
  });

  it("việc đã quá hạn hiện thông báo quá hạn", async () => {
    mocks.fetchTasks.mockResolvedValue([{ id: 1, title: "Trễ rồi", done: false, due_at: inHours(-2) }]);
    render(<TasksScreen base="/desktop" />);
    expect(await screen.findByText(/Có 1 công việc đã quá hạn/)).toBeInTheDocument();
    expect(screen.getByText(/^Quá hạn/)).toBeInTheDocument();
  });

  it("việc đã xong thì không bị coi là sắp đến hạn", async () => {
    mocks.fetchTasks.mockResolvedValue([{ id: 1, title: "Xong rồi", done: true, due_at: inHours(2) }]);
    render(<TasksScreen base="/desktop" />);
    await screen.findByText("Xong rồi");
    expect(screen.queryByText(/sắp đến hạn/)).not.toBeInTheDocument();
  });
});

describe("Khóa nút khi đang xử lý", () => {
  it("bấm Thêm thì nút bị khóa đến khi database trả lời, bấm đúp không tạo việc trùng", async () => {
    let resolveCreate!: (v: unknown) => void;
    mocks.createTask.mockReturnValue(new Promise((r) => (resolveCreate = r)));
    render(<TasksScreen base="/desktop" />);
    await screen.findByText("Đọc bài React");
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Tên công việc"), "Việc bấm đúp");

    await user.click(screen.getByRole("button", { name: /Thêm công việc/ }));
    const busyButton = await screen.findByRole("button", { name: /Đang xử lý/ });
    expect(busyButton).toBeDisabled();

    await user.click(busyButton); // bấm lần hai khi đang chờ
    expect(mocks.createTask).toHaveBeenCalledTimes(1);

    resolveCreate({ id: 5, title: "Việc bấm đúp", done: false, due_at: null });
    expect(await screen.findByRole("button", { name: /Thêm công việc/ })).toBeEnabled();
    expect(screen.getAllByText("Việc bấm đúp")).toHaveLength(1);
  });

  it("khi đang xử lý, ô đánh dấu hoàn thành cũng bị khóa", async () => {
    let resolveUpdate!: () => void;
    mocks.updateTask.mockReturnValue(new Promise<void>((r) => (resolveUpdate = r)));
    render(<TasksScreen base="/desktop" />);
    await screen.findByText("Đọc bài React");
    const box = screen.getByRole("checkbox", { name: /Đánh dấu hoàn thành Đọc bài React/ });
    await userEvent.setup().click(box);
    await vi.waitFor(() => expect(box).toBeDisabled());
    resolveUpdate();
    await vi.waitFor(() => expect(box).toBeEnabled());
  });
});
