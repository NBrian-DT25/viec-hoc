# Việc học của tôi

Ứng dụng quản lý công việc học tập cho sinh viên, viết bằng **Next.js 16** (App Router) và **Tailwind CSS 4**.
Đăng nhập và dữ liệu dùng **Supabase**. Có hai luồng giao diện độc lập: desktop (`/desktop`) và mobile 390px (`/mobile`).

Website: https://viec-hoc-lovat.vercel.app

## Tính năng

- Đăng ký, đăng nhập, đăng xuất. Sai mật khẩu 5 lần thì tạm khóa 30 giây.
- Quên mật khẩu: nhận mã OTP 6 số qua email (đếm ngược 60 giây), sau đó tạo mật khẩu mới.
- Thêm, sửa, xóa, đánh dấu hoàn thành công việc; lọc Tất cả / Chưa xong / Đã xong.
- Hạn chót cho từng việc. Việc còn dưới 24 giờ (hoặc quá hạn) được làm nổi bật và đưa lên đầu danh sách.

## Chạy trên máy

```bash
npm install
cp .env.example .env.local   # điền URL và khóa publishable của Supabase
npm run dev                  # http://localhost:3000
```

Biến môi trường (xem `.env.example`):

| Biến | Ý nghĩa |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Khóa **publishable** (không dùng khóa secret) |

Cơ sở dữ liệu được tạo bằng các file SQL trong `supabase/` (chạy trong Supabase SQL Editor):
`task.sql` (bảng công việc), `deadline.sql` (hạn chót), `tk.sql` (tài khoản).

## Kiểm thử

```bash
npm test            # unit + giao diện (Vitest)
npm run test:e2e    # E2E (Playwright, tự bật web, dùng khóa Supabase giả)
```

| Mức | Công cụ | Vị trí |
|---|---|---|
| Unit | Vitest | `lib/*.test.ts` |
| Giao diện | Vitest + Testing Library | `components/**/*.test.tsx` |
| E2E | Playwright | `e2e/*.spec.ts` |

## CI/CD

- **GitHub Actions** (`.github/workflows/ci.yml`): job `unit-and-build` (test + build), sau đó job `e2e` chạy khi job đầu xanh.
- **Vercel**: mỗi pull request có bản preview, nhánh chính tự triển khai bản production.

## Cấu trúc thư mục

```
app/          trang (App Router): /, /desktop/*, /mobile/*
components/   thành phần dùng chung và từng màn hình (components/screens)
lib/          logic: auth, tasks, deadline, todo, loginGuard
e2e/          test Playwright
supabase/     file SQL, mỗi luồng một file
design/       thiết kế gốc (Stitch)
```
