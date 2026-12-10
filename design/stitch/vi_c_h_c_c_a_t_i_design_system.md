---
name: "Việc học của tôi"
description: "Hệ thống thiết kế tối giản, sáng sủa và thân thiện cho ứng dụng quản lý công việc học tập của sinh viên."
---

## Overview

**Việc học của tôi** là ứng dụng quản lý công việc học tập dành cho sinh viên Việt Nam, mang tinh thần **Minimalism** nhẹ nhàng như Notion và Todoist nhưng tối giản hơn để sinh viên tập trung hoàn toàn vào danh sách bài học và nhiệm vụ mỗi ngày. Giao diện sử dụng nền trắng ngà dịu mắt, thẻ trắng bo góc 16px với bóng đổ rất nhẹ, độ tương phản cao, khoảng trắng rộng rãi và ngôn ngữ tiếng Việt tự nhiên, rõ ràng.

## Colors

Bảng màu giữ nguyên các sắc độ chủ đạo do người dùng chỉ định trên nền sáng, hạn chế tối đa màu trang trí để làm nổi bật hành động chính và trạng thái công việc:

- **Primary (`#2563EB`)**: Dành cho nút hành động chính ("Đăng nhập", "Thêm công việc", "Lưu"), trạng thái đang chọn của bộ lọc và viền focus.
- **Success (`#16A34A`)**: Chỉ dùng cho trạng thái hoàn thành công việc (checkbox đã chọn, biểu tượng hoàn thành).
- **Error (`#DC2626`)**: Chỉ dùng cho hành động xóa ("Xóa") và thông báo lỗi xác thực hoặc lỗi tải dữ liệu.
- **Surface (`#F8FAFC`) & Card (`#FFFFFF`)**: Nền trang trắng ngà dịu mắt kết hợp với thẻ trắng tinh khiết, tạo phân tầng nhẹ nhàng mà không cần đường viền nặng.

```yaml
colors:
  primary: "#2563EB"
  primary-hover: "#1D4ED8"
  primary-tint: "#EEF0FF"
  on-primary: "#FFFFFF"
  success: "#16A34A"
  success-tint: "#ECFDF3"
  on-success: "#002109"
  on-success-container: "#005320"
  error: "#DC2626"
  error-hover: "#B91C1C"
  error-tint: "#FFEDEA"
  on-error: "#FFFFFF"
  on-error-container: "#93000B"
  surface: "#F8FAFC"
  surface-card: "#FFFFFF"
  surface-subtle: "#F1F5F9"
  on-surface: "#0F172A"
  on-surface-muted: "#475569"
  on-surface-subtle: "#627188"
  outline: "#CBD5E1"
  outline-subtle: "#E2E8F0"
```

## Typography

Toàn bộ giao diện sử dụng font **Be Vietnam Pro** để hiển thị sắc nét tiếng Việt có dấu ở mọi kích thước. Tiêu đề đậm tạo điểm neo thị giác rõ ràng, nội dung chính tối thiểu `16px` với chiều cao dòng thoáng (`1.5`) giúp đọc nhanh danh sách công việc trên cả máy tính và điện thoại.

```yaml
typography:
  headline-lg:
    fontFamily: "Be Vietnam Pro"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Be Vietnam Pro"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Be Vietnam Pro"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
  title-md:
    fontFamily: "Be Vietnam Pro"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
  body-lg:
    fontFamily: "Be Vietnam Pro"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
  body-md:
    fontFamily: "Be Vietnam Pro"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  label-lg:
    fontFamily: "Be Vietnam Pro"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
  label-md:
    fontFamily: "Be Vietnam Pro"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
```

## Layout & Spacing

Bố cục sử dụng lưới một cột căn giữa (`max-w-3xl` cho trang danh sách công việc trên desktop 1440px, `max-w-md` cho thẻ đăng nhập) với khoảng trắng hai bên rộng rãi. Trên màn hình di động (390px), các nhóm nhập liệu và nút bấm xếp dọc toàn chiều rộng để tránh tràn ngang. Thang khoảng cách dựa trên bội số `4px` / `8px`. Mọi nút bấm và ô nhập liệu tương tác có chiều cao tối thiểu `44px`.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
```

## Elevation & Depth

Sử dụng chiến lược **Ambient shadows** rất nhẹ (`0 1px 3px rgba(15, 23, 42, 0.05), 0 4px 16px rgba(15, 23, 42, 0.04)`) kết hợp viền mảnh độ tương phản thấp (`#E2E8F0`) để tách thẻ trắng khỏi nền `#F8FAFC`. Không dùng hiệu ứng làm mờ nền (`backdrop-blur`), không dùng bóng đổ nặng.

## Shapes

Ngôn ngữ hình khối mềm mại, nhất quán: thẻ nội dung và hộp thoại bo góc `16px` (`rounded-lg`), nút bấm và ô nhập liệu bo góc `12px` (`rounded-md`), checkbox bo góc `6px` (`rounded-sm`).

```yaml
rounded:
  sm: 6px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Chuyển động nhanh, dứt khoát và không gây xao nhãng. Trạng thái hover, focus và đánh dấu hoàn thành phản hồi tức thì; hộp thoại xác nhận xuất hiện mượt mà. Chỉ animate `transform`, `opacity` và `color`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Giọng điệu**: Thân thiện, ngắn gọn, khích lệ nhẹ nhàng bằng tiếng Việt tự nhiên (ví dụ: "Quản lý việc học mỗi ngày", "Chưa có công việc nào, hãy thêm việc đầu tiên").
- **Nhãn nút bấm**: Dùng động từ rõ nghĩa ("Đăng nhập", "Đăng xuất", "Thêm công việc", "Sửa", "Xóa", "Lưu", "Hủy", "Thử lại").
- **Thông báo lỗi**: Ngắn gọn, chỉ rõ nguyên nhân và hướng khắc phục bằng tiếng Việt ("Tên phải có 1–120 ký tự", "Không tải được dữ liệu").
- **Ràng buộc phạm vi**: Tuyệt đối không thêm thanh toán, biểu đồ thống kê, trang quản trị hay ảnh stock phức tạp.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Skeleton** → `@components/skeleton.html` — `skeleton-text`, `skeleton-card`
