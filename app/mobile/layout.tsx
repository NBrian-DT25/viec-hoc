// Luồng mobile (390px): khung điện thoại cố định 390px, căn giữa trên màn hình lớn.
export default function MobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-outline-subtle">
      <div className="@container mx-auto w-full max-w-[390px] min-h-screen flex flex-col bg-surface border-x border-outline">
        {children}
      </div>
    </div>
  );
}
