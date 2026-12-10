import Link from "next/link";
import { Icon, Logo } from "@/components/Icon";

const FLOWS = [
  { href: "/desktop", icon: "desktop_windows", title: "Bản Desktop", size: "1440px", desc: "Giao diện rộng cho máy tính, bố cục nhiều cột." },
  { href: "/mobile", icon: "smartphone", title: "Bản Mobile", size: "390px", desc: "Giao diện điện thoại, mọi thứ xếp dọc toàn chiều rộng." },
];

export default function Entry() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-lg py-3xl gap-2xl">
      <div className="flex items-center gap-md">
        <Logo size="lg" />
        <h1 className="text-headline-md">Việc học của tôi</h1>
      </div>
      <p className="text-body-md text-on-surface-muted text-center">Chọn luồng giao diện để xem:</p>
      <div className="grid gap-lg sm:grid-cols-2 w-full max-w-[40rem]">
        {FLOWS.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            className="group bg-surface-card rounded-lg border border-outline-subtle p-xl card-shadow flex flex-col gap-md hover:border-primary transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <div className="w-12 h-12 rounded-md bg-primary-tint text-primary flex items-center justify-center">
              <Icon name={f.icon} className="text-title-lg" />
            </div>
            <div>
              <p className="text-title-md">{f.title} <span className="text-label-md text-on-surface-subtle">({f.size})</span></p>
              <p className="text-body-md text-on-surface-muted">{f.desc}</p>
            </div>
            <span className="inline-flex items-center gap-xs text-label-lg text-primary mt-auto">
              Mở luồng <Icon name="arrow_forward" className="text-title-md" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
