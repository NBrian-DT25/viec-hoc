# BÁO CÁO THỰC HÀNH: CI/CD VỚI GITHUB ACTIONS, VERCEL VÀ GIÁM SÁT ỨNG DỤNG

## Thông tin

| Mục | Nội dung |
|---|---|
| Họ và tên | Đoàn Thành Nhân |
| MSSV | 24521228 |
| Lớp | IE104.R11 |
| Link repo GitHub | https://github.com/NBrian-DT25/viec-hoc |
| Link website production (Vercel) | `<điền link *.vercel.app>` |

**Ứng dụng:** "Việc học của tôi", ứng dụng quản lý công việc học tập, viết bằng Next.js 16 (App Router) và Tailwind CSS. Dữ liệu và đăng nhập dùng Supabase. Ứng dụng có hai luồng giao diện độc lập là desktop (`/desktop`) và mobile 390px (`/mobile`). Nhánh chính của repo là `master`.

---

## Phần 1: Website Todo và test

**Số lượng test (kết quả chạy thật: 52 test Vitest + 15 test Playwright, tất cả đạt):**

| Mức | Công cụ | Vị trí | Số test | Yêu cầu |
|---|---|---|---|---|
| Unit | Vitest | `lib/*.test.ts` (3 file) | **29** | ≥ 6 |
| Giao diện (integration) | Vitest + Testing Library | `components/**/*.test.tsx` (4 file) | **23** | ≥ 3 |
| E2E | Playwright (Chromium) | `e2e/*.spec.ts` (5 file) | **15** | ≥ 2 |

Chi tiết từng file:

| File | Nội dung kiểm tra | Số test |
|---|---|---|
| `lib/deadline.test.ts` | Tính mức khẩn (quá hạn, dưới 24 giờ, mốc biên 24 giờ), định dạng "Còn…/Quá hạn…", đổi ngày giờ qua lại | 12 |
| `lib/todo.test.ts` | Kiểm tra tên 1–120 ký tự, lọc Tất cả/Chưa xong/Đã xong, sắp xếp việc khẩn lên đầu, đếm việc sắp đến hạn | 11 |
| `lib/loginGuard.test.ts` | Sai 5 lần thì khóa 30 giây, hết giờ thì mở khóa, đăng nhập đúng thì xóa bộ đếm, dữ liệu hỏng không làm sập | 6 |
| `components/PasswordField.test.tsx` | Ẩn/hiện mật khẩu, giữ nguyên giá trị khi đổi chế độ | 3 |
| `components/screens/LoginScreen.test.tsx` | Để trống, đăng nhập đúng, sai mật khẩu, khóa sau 5 lần, lỗi máy chủ không bị tính là sai | 5 |
| `components/screens/ForgotPasswordScreen.test.tsx` | Email sai định dạng, 6 ô OTP kèm đếm ngược, nhập thiếu số, nhập đúng thì sang bước tạo mật khẩu mới | 5 |
| `components/screens/TasksScreen.test.tsx` | Chuyển về đăng nhập khi chưa có phiên, hiện danh sách, lỗi và Thử lại, thêm việc phải chờ ghi xong, hạn trong quá khứ, đánh dấu xong, thông báo việc sắp đến hạn | 10 |
| `e2e/navigation.spec.ts` | Trang chọn bản, đi qua các màn trong từng luồng mà không lạc sang luồng khác | 3 |
| `e2e/login.spec.ts` | Để trống báo lỗi, nút hiện/ẩn mật khẩu, chưa đăng nhập vào trang công việc thì bị chuyển về đăng nhập | 3 |
| `e2e/register.spec.ts` | Mật khẩu ngắn, mật khẩu xác nhận không khớp | 2 |
| `e2e/forgot-password.spec.ts` | Email sai định dạng, email đúng định dạng | 2 |
| `e2e/mobile-layout.spec.ts` | Bốn màn mobile không tràn ngang ở 390px, khung mobile không rộng quá 390px | 5 |

**Lệnh chạy:**

```
npm test            # unit + giao diện (Vitest)
npm run test:e2e    # E2E (Playwright, tự bật web)
```

**Ảnh chạy `npm test` (tất cả xanh):**

![npm test](images/p1-npm-test.png)

**Ảnh chạy `npm run test:e2e` (tất cả xanh):**

![npm run test:e2e](images/p1-test-e2e.png)

**Giải thích ngắn:**

- **Vì sao tách logic ra `lib/`:** các quy tắc như kiểm tra tên 1–120 ký tự, lọc, sắp xếp việc khẩn, tính thời gian đến hạn (`lib/todo.ts`, `lib/deadline.ts`) là hàm thuần, không dính giao diện hay database. Tách riêng thì test được trong vài mili giây, không cần mở trình duyệt hay kết nối Supabase, và khi sửa giao diện không làm hỏng logic.
- **Vì sao có 3 mức test:** unit test nhanh và chỉ ra chính xác hàm nào sai. Test giao diện kiểm tra các thành phần ghép lại đúng, ví dụ bấm Thêm thì phải chờ database ghi xong rồi mới hiện trong danh sách (Supabase được thay bằng bản giả). E2E mở trình duyệt thật chạy trên web thật, bắt lỗi mà hai mức trên không thấy, như chuyển trang sai luồng hoặc tràn ngang ở 390px. E2E chậm hơn nên chỉ giữ cho các luồng quan trọng.
- **E2E không gọi database thật:** workflow và cấu hình Playwright dùng khóa Supabase giả, nên test chỉ kiểm tra giao diện và chuyển trang, không tạo hay xóa dữ liệu thật và không làm lộ khóa.
- **Test đã phát hiện một lỗi thật:** khi viết test cho màn quên mật khẩu, test báo email hợp lệ vẫn bị từ chối. Nguyên nhân là biểu thức kiểm tra email bị mất dấu `\` (`/^S+@S+.S+$/` thay vì `/^\S+@\S+\.\S+$/`), nên gần như mọi email đều bị coi là sai. Đã sửa trong `components/screens/ForgotPasswordScreen.tsx`, test hiện giữ cho lỗi này không quay lại.

---

## Phần 2: GitHub Actions chạy test tự động

File workflow: `.github/workflows/ci.yml`, gồm hai job:

| Job | Việc làm |
|---|---|
| `unit-and-build` | `npm ci`, `npm test` (52 test), `npm run build` |
| `e2e` | `needs: unit-and-build`, cài Chromium, `npm run test:e2e` (15 test), lưu báo cáo HTML |

**Workflow chạy xanh (tab Actions, hai job `unit-and-build` và `e2e`):**

![workflow xanh](images/p2-workflow-xanh.png)

**Pull request bị CI báo đỏ (nhánh `thu-loi`):**

![PR đỏ](images/p2-pr-do.png)

**Dòng log chỉ ra test sai:**

![log test sai](images/p2-log-test-sai.png)

**Giải thích ngắn:**

- **`on`:** workflow chạy khi có `push` vào nhánh chính (`master` hoặc `main`) và khi mở hoặc cập nhật `pull_request` vào nhánh chính. Nhờ vậy mọi thay đổi đều bị kiểm tra trước khi vào nhánh chính.
- **`needs: unit-and-build`:** job `e2e` chỉ chạy khi job `unit-and-build` đã xanh. Nếu unit test hay build hỏng thì dừng ngay, không tốn thời gian cài trình duyệt và chạy E2E chậm.
- **Vì sao dùng `npm ci`:** cài đúng phiên bản ghi trong `package-lock.json`, sạch và lặp lại được. Khác với `npm install` có thể tự nâng phiên bản, nên kết quả trên máy CI giống hệt máy mình. Nó báo lỗi ngay nếu `package.json` và `package-lock.json` không khớp.
- **Khóa Supabase giả:** biến môi trường `NEXT_PUBLIC_SUPABASE_*` được đặt giá trị giả ngay trong workflow, nên CI không cần và không giữ khóa thật.

---

## Phần 3: Pull request, bảo vệ nhánh chính và merge

**Cấu hình bảo vệ nhánh chính (`master`):**

![bảo vệ nhánh](images/p3-bao-ve-nhanh.png)

**Thông báo khi push thẳng lên nhánh chính:**

![push thẳng bị chặn](images/p3-push-bi-chan.png)

**Pull request có test đỏ, nút merge bị khóa:**

![nút merge bị khóa](images/p3-merge-bi-khoa.png)

**Danh sách pull request đã merge (ít nhất 3):**

| # | Chức năng | Nhánh | Link PR |
|---|---|---|---|
| 1 | `<điền>` | `feature/...` | `<link>` |
| 2 | `<điền>` | `feature/...` | `<link>` |
| 3 | `<điền>` | `feature/...` | `<link>` |

![danh sách PR đã merge](images/p3-pr-da-merge.png)

---

## Phần 4: Deploy lên Vercel

| Mục | Link |
|---|---|
| Bản preview của một pull request | `<điền link>` |
| Bản production (nhánh chính) | `<điền link>` |

**Ảnh link preview trong pull request:**

![preview](images/p4-preview.png)

**Thời gian đo được từ lúc bấm merge đến lúc production đổi tiêu đề:** `<điền số giây/phút thật đo được>`

**So sánh preview và production:** `<khác nhau thế nào, ai dùng bản nào>`

---

## Phần mở rộng A: Firebase Crashlytics

Không thực hiện (phần không bắt buộc).

## Phần mở rộng B: Firebase Analytics

Không thực hiện (phần không bắt buộc).

---

## Kết luận

`<vài câu: quy trình CI/CD giúp ích gì, bạn học được gì, điều gì còn chưa làm được>`
