// Luồng desktop (1440px): bố cục rộng, toàn màn hình.
export default function DesktopLayout({ children }: { children: React.ReactNode }) {
  return <div className="@container min-h-screen flex flex-col">{children}</div>;
}
