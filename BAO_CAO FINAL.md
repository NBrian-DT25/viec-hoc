# BÁO CÁO THỰC HÀNH: CI/CD VỚI GITHUB ACTIONS, VERCEL VÀ GIÁM SÁT ỨNG DỤNG

## Thông tin

| Mục | Nội dung |
|---|---|
| Họ và tên | Đoàn Thành Nhân |
| MSSV | 24521228 |
| Lớp | IE104.R11 |
| Link repo GitHub | https://github.com/NBrian-DT25/viec-hoc |
| Link website production (Vercel) | https://viec-hoc-lovat.vercel.app |

**Ứng dụng:** "Việc học của tôi", ứng dụng quản lý công việc học tập, viết bằng Next.js 16 (App Router) và Tailwind CSS. Dữ liệu và đăng nhập dùng Supabase. Ứng dụng có hai luồng giao diện độc lập là desktop (`/desktop`) và mobile 390px (`/mobile`). Nhánh chính của repo là `master`.

---

## Phần 1: Website Todo và test

**Số lượng test (kết quả chạy thật: 54 test Vitest + 16 test Playwright, tất cả đạt):**

| Mức | Công cụ | Vị trí | Số test | Yêu cầu |
|---|---|---|---|---|
| Unit | Vitest | `lib/*.test.ts` (3 file) | **29** | ≥ 6 |
| Giao diện (integration) | Vitest + Testing Library | `components/**/*.test.tsx` (4 file) | **25** | ≥ 3 |
| E2E | Playwright (Chromium) | `e2e/*.spec.ts` (6 file) | **16** | ≥ 2 |

Chi tiết từng file:

| File | Nội dung kiểm tra | Số test |
|---|---|---|
| `lib/deadline.test.ts` | Tính mức khẩn (quá hạn, dưới 24 giờ, mốc biên 24 giờ), định dạng "Còn…/Quá hạn…", đổi ngày giờ qua lại | 12 |
| `lib/todo.test.ts` | Kiểm tra tên 1–120 ký tự, lọc Tất cả/Chưa xong/Đã xong, sắp xếp việc khẩn lên đầu, đếm việc sắp đến hạn | 11 |
| `lib/loginGuard.test.ts` | Sai 5 lần thì khóa 30 giây, hết giờ thì mở khóa, đăng nhập đúng thì xóa bộ đếm, dữ liệu hỏng không làm sập | 6 |
| `components/PasswordField.test.tsx` | Ẩn/hiện mật khẩu, giữ nguyên giá trị khi đổi chế độ | 3 |
| `components/screens/LoginScreen.test.tsx` | Để trống, đăng nhập đúng, sai mật khẩu, khóa sau 5 lần, lỗi máy chủ không bị tính là sai | 5 |
| `components/screens/ForgotPasswordScreen.test.tsx` | Email sai định dạng, 6 ô OTP kèm đếm ngược, nhập thiếu số, nhập đúng thì sang bước tạo mật khẩu mới | 5 |
| `components/screens/TasksScreen.test.tsx` | Chuyển về đăng nhập khi chưa có phiên, hiện danh sách, lỗi và Thử lại, thêm việc phải chờ ghi xong, hạn trong quá khứ, đánh dấu xong, thông báo việc sắp đến hạn, khóa nút khi đang xử lý | 12 |
| `e2e/navigation.spec.ts` | Trang chọn bản, đi qua các màn trong từng luồng mà không lạc sang luồng khác | 3 |
| `e2e/login.spec.ts` | Để trống báo lỗi, nút hiện/ẩn mật khẩu, chưa đăng nhập vào trang công việc thì bị chuyển về đăng nhập | 3 |
| `e2e/register.spec.ts` | Mật khẩu ngắn, mật khẩu xác nhận không khớp | 2 |
| `e2e/forgot-password.spec.ts` | Email sai định dạng, email đúng định dạng | 2 |
| `e2e/mobile-layout.spec.ts` | Bốn màn mobile không tràn ngang ở 390px, khung mobile không rộng quá 390px | 5 |
| `e2e/title.spec.ts` | Tiêu đề trang đúng ở trang chủ, đăng nhập và đăng ký (thêm trong pull request #2) | 1 |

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
| `unit-and-build` | `npm ci`, `npm test` (54 test), `npm run build` |
| `e2e` | `needs: unit-and-build`, cài Chromium, `npm run test:e2e` (16 test), lưu báo cáo HTML |

**Workflow chạy xanh (tab Actions, hai job `unit-and-build` và `e2e`):**

![workflow xanh](images/p2-workflow-xanh.png)

**Pull request bị CI báo đỏ (nhánh `thu-loi`):**

![PR đỏ](images/p2-pr-do.png)

Pull request: https://github.com/NBrian-DT25/viec-hoc/pull/5 (nhánh `thu-loi`, cố ý không merge).

Lỗi cố ý đưa vào: trong `lib/todo.ts`, hàm `filterTasks` đổi `tasks.filter((t) => !t.done)` thành `tasks.filter((t) => t.done)`, nên bộ lọc "Chưa xong" trả về nhầm các việc đã xong. Kết quả CI:

| Job | Kết quả |
|---|---|
| `unit-and-build` | **Đỏ** (1 test sai, 53 test đạt trên tổng 54) |
| `e2e` | **Bị bỏ qua** vì có `needs: unit-and-build` |

**Dòng log chỉ ra test sai:**

![log test sai](images/p2-log-test-sai.png)

```
FAIL  lib/todo.test.ts > filterTasks > 'active' chỉ giữ việc chưa xong
AssertionError: expected [ 2 ] to deeply equal [ 1, 3 ]
Tests  1 failed | 53 passed (54)
```

Log nói rõ test nào sai, mong đợi việc số 1 và 3 (chưa xong) nhưng nhận được việc số 2 (đã xong). Nhờ vậy tìm ra đúng dòng code bị sửa mà không cần đoán.

**Giải thích ngắn:**

- **`on`:** workflow chạy khi có `push` vào nhánh chính (`master` hoặc `main`) và khi mở hoặc cập nhật `pull_request` vào nhánh chính. Nhờ vậy mọi thay đổi đều bị kiểm tra trước khi vào nhánh chính.
- **`needs: unit-and-build`:** job `e2e` chỉ chạy khi job `unit-and-build` đã xanh. Nếu unit test hay build hỏng thì dừng ngay, không tốn thời gian cài trình duyệt và chạy E2E chậm.
- **Vì sao dùng `npm ci`:** cài đúng phiên bản ghi trong `package-lock.json`, sạch và lặp lại được. Khác với `npm install` có thể tự nâng phiên bản, nên kết quả trên máy CI giống hệt máy mình. Nó báo lỗi ngay nếu `package.json` và `package-lock.json` không khớp.
- **Khóa Supabase giả:** biến môi trường `NEXT_PUBLIC_SUPABASE_*` được đặt giá trị giả ngay trong workflow, nên CI không cần và không giữ khóa thật.

---

## Phần 3: Pull request, bảo vệ nhánh chính và merge

**Cấu hình bảo vệ nhánh chính (`master`):**

![bảo vệ nhánh](images/p3-bao-ve-nhanh.png)

Cấu hình đã bật cho nhánh `master`:

| Quy tắc | Giá trị |
|---|---|
| Bắt buộc đi qua pull request | Bật (số người duyệt bắt buộc: 0) |
| Status check bắt buộc | `unit-and-build`, `e2e` |
| Nhánh phải cập nhật với `master` trước khi merge | Bật |
| Áp dụng cả với chủ repo (administrators) | Bật |
| Cho phép force push | Tắt |
| Cho phép xóa nhánh | Tắt |

**Thông báo khi push thẳng lên nhánh chính:**

![push thẳng bị chặn](images/p3-push-bi-chan.png)

Khi thử `git push origin master` với một commit mới, GitHub từ chối:

```
remote: error: GH006: Protected branch update failed for refs/heads/master.
remote: - Changes must be made through a pull request.
remote: - 2 of 2 required status checks are expected.
 ! [remote rejected] master -> master (protected branch hook declined)
```

**Giải thích ngắn:**

- **Quy tắc bảo vệ nhánh chính** gồm ba phần: bắt buộc đi qua pull request (không ai push thẳng), bắt buộc hai status check `unit-and-build` và `e2e` phải xanh, và bắt buộc nhánh phải cập nhật với nhánh chính trước khi merge. Số người duyệt bắt buộc để 0 vì GitHub không cho tác giả tự duyệt pull request của chính mình.
- **Vì sao chọn đúng tên `unit-and-build` và `e2e`:** đây là tên job trong `ci.yml`. GitHub chỉ cho chọn hai tên này sau khi workflow đã chạy ít nhất một lần.
- **Quy trình mỗi chức năng:** tạo nhánh riêng, viết code kèm test, mở pull request, tự đọc lại ở tab Files changed, chờ CI xanh rồi mới merge và xóa nhánh.

**Pull request có test đỏ, nút merge bị khóa:**

![nút merge bị khóa](images/p3-merge-bi-khoa.png)

Pull request #5 (có test đỏ) ở trạng thái `BLOCKED`: GitHub không cho merge cho tới khi hai check bắt buộc xanh.

**Danh sách pull request đã merge (ít nhất 3):**

| # | Chức năng | Nhánh | Link PR |
|---|---|---|---|
| 1 | Thiết lập kiểm thử tự động Playwright | `feature/playwright` | https://github.com/NBrian-DT25/viec-hoc/pull/1 |
| 2 | Đổi tiêu đề trang và thêm test tiêu đề | `feature/doi-tieu-trang` | https://github.com/NBrian-DT25/viec-hoc/pull/2 |
| 3 | Viết lại README cho dự án | `feature/cap-nhat-readme` | https://github.com/NBrian-DT25/viec-hoc/pull/3 |
| 4 | Khóa nút khi đang xử lý ở màn công việc (kèm 2 test) | `feature/khoa-nut-khi-xu-ly` | https://github.com/NBrian-DT25/viec-hoc/pull/4 |

![danh sách PR đã merge](images/p3-pr-da-merge.png)

---

## Phần 4: Deploy lên Vercel

| Mục | Link |
|---|---|
| Bản preview của một pull request (PR #2) | https://viec-hoc-git-feature-doi-tieu-trang-nb-rian69.vercel.app |
| Bản production (nhánh chính) | https://viec-hoc-lovat.vercel.app |

**Ảnh link preview trong pull request:**

![preview](images/p4-preview.png)

**Thời gian đo được từ lúc bấm merge đến lúc production đổi tiêu đề:** **32 giây**.

Cách đo: pull request #2 đổi tiêu đề trang từ "Việc học của tôi" thành "Việc học của tôi | Quản lý việc học mỗi ngày". Sau khi CI xanh, bấm merge lúc 13:38:08 (UTC, GitHub ghi nhận). Từ đó cứ 3 giây gọi trang production một lần, đọc thẻ `<title>` cho tới khi thấy tiêu đề mới. Số liệu đối chiếu với Vercel: bản triển khai bắt đầu lúc 13:38:11 và hoàn tất lúc 13:38:27 (khoảng 16 giây build), phần còn lại là thời gian cập nhật bản mới ra mạng và khoảng cách giữa các lần kiểm tra.

**So sánh preview và production:**

| | Preview | Production |
|---|---|---|
| Khi nào có | Mỗi lần push lên nhánh khác nhánh chính và mỗi pull request | Mỗi lần nhánh chính thay đổi, tức là sau khi merge |
| Link | Mỗi bản một link riêng | Một link cố định của dự án |
| Ai dùng | Người làm mở ra kiểm tra thay đổi chạy thật trước khi merge | Người dùng thật |

Vì nhánh chính chỉ nhận code đã qua CI nên bản production luôn là code đã qua test. GitHub Actions là cổng chặn, merge là cửa, Vercel là đường ra người dùng.

---

## Phần mở rộng A: Firebase Crashlytics

Không thực hiện (phần không bắt buộc).

## Phần mở rộng B: Firebase Analytics

Không thực hiện (phần không bắt buộc).

---

## Kết luận

Qua bài thực hành, em dựng được một quy trình hoàn chỉnh cho ứng dụng "Việc học của tôi": mỗi thay đổi đi qua pull request, được GitHub Actions chạy 54 test Vitest, build và 16 test Playwright, chỉ khi cả hai job xanh mới được merge vào nhánh chính, rồi Vercel tự triển khai bản production.

Điều em thấy có ích nhất là test tự động chạy lại ở một máy sạch, nên lỗi "chạy được trên máy em" bị phát hiện sớm. Thực tế test đã bắt được một lỗi thật là biểu thức kiểm tra email bị mất dấu `\` ở màn quên mật khẩu. Em cũng hiểu vì sao dùng `npm ci`, vì sao E2E đặt sau (`needs`) và dùng khóa Supabase giả để CI không cần hay làm lộ khóa thật.

Hạn chế: các test E2E hiện chỉ kiểm tra giao diện và chuyển trang, chưa chạy với database thật; hai phần mở rộng Firebase Crashlytics và Analytics chưa thực hiện nên chưa có theo dõi lỗi và hành vi người dùng khi chạy thật.
