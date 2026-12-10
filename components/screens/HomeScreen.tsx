import Link from "next/link";
import { Icon, Logo } from "@/components/Icon";

const FEATURES = [
  { icon: "add_task", title: "Thêm việc nhanh", text: "Ghi lại bài cần học chỉ với một dòng, tối đa 120 ký tự." },
  { icon: "task_alt", title: "Đánh dấu hoàn thành", text: "Tick xong từng việc và lọc theo Chưa xong / Đã xong." },
  { icon: "edit_note", title: "Sửa & xóa dễ dàng", text: "Chỉnh tên ngay tại chỗ, xóa có bước xác nhận an toàn." },
];

export function HomeScreen({ base }: { base: string }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-surface-card border-b border-outline-subtle">
        <div className="max-w-[64rem] mx-auto w-full px-lg @min-[40rem]:px-xl py-lg flex items-center justify-between gap-sm">
          <Link href={base} className="flex items-center gap-sm @min-[40rem]:gap-md min-w-0">
            <Logo size="lg" />
            <span className="text-title-lg truncate">Việc học của tôi</span>
          </Link>
          <nav className="flex items-center gap-sm shrink-0">
            <Link href={`${base}/login`} className="btn btn-secondary px-md @min-[40rem]:px-lg">Đăng nhập</Link>
            <Link href={`${base}/register`} className="btn btn-primary px-md @min-[40rem]:px-lg hidden @min-[40rem]:inline-flex">Đăng ký</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[64rem] mx-auto px-lg @min-[40rem]:px-xl py-2xl @min-[40rem]:py-3xl flex flex-col gap-3xl">
        <section className="flex flex-col items-center text-center gap-xl">
          <span className="inline-flex items-center gap-xs rounded-full bg-primary-tint text-primary px-lg py-xs text-label-md">
            <Icon name="school" className="text-title-md" />
            Dành cho sinh viên
          </span>
          <h1 className="text-headline-lg @min-[40rem]:text-[44px] @min-[40rem]:leading-[52px] @min-[40rem]:font-bold max-w-[40rem] text-balance">
            Quản lý việc học mỗi ngày, gọn nhẹ và tập trung
          </h1>
          <p className="text-body-lg text-on-surface-muted max-w-[36rem] text-pretty">
            Ghi lại bài cần học, đánh dấu khi hoàn thành và theo dõi tiến độ — không rối mắt, không phân tâm.
          </p>
          <div className="flex flex-col @min-[40rem]:flex-row gap-md w-full @min-[40rem]:w-auto">
            <Link href={`${base}/register`} className="btn btn-primary">
              <Icon name="person_add" className="text-title-md" />
              Bắt đầu miễn phí
            </Link>
            <Link href={`${base}/tasks`} className="btn btn-secondary">
              <Icon name="checklist" className="text-title-md" />
              Xem danh sách công việc
            </Link>
          </div>
        </section>

        <section aria-label="Tính năng" className="grid gap-lg @min-[40rem]:grid-cols-3">
          {FEATURES.map((f) => (
            <article key={f.title} className="bg-surface-card rounded-lg border border-outline-subtle p-xl card-shadow flex flex-col gap-md">
              <div className="w-12 h-12 rounded-md bg-primary-tint text-primary flex items-center justify-center">
                <Icon name={f.icon} className="text-title-lg" />
              </div>
              <h2 className="text-title-md">{f.title}</h2>
              <p className="text-body-md text-on-surface-muted">{f.text}</p>
            </article>
          ))}
        </section>

      </main>

      <footer className="border-t border-outline-subtle py-xl text-center text-label-md text-on-surface-subtle">
        © Việc học của tôi
      </footer>
    </div>
  );
}
