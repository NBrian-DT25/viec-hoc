-- =====================================================================
-- deadline.sql — THÊM DEADLINE (hạn chót) cho công việc
-- Chạy trong: Supabase -> SQL Editor. Cần có bảng tasks (task.sql) trước.
-- Mục 1 chạy một lần (chạy lại vẫn an toàn). Các mục sau chạy khi cần.
-- Giờ lưu theo UTC (timestamptz); ứng dụng tự hiển thị theo múi giờ của máy.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. THÊM CỘT due_at (để trống = công việc không có deadline)
-- ---------------------------------------------------------------------
alter table public.tasks add column if not exists due_at timestamptz;

-- Truy vấn nhanh các việc chưa xong theo hạn chót của từng người
create index if not exists tasks_user_due_idx
  on public.tasks (user_id, due_at)
  where due_at is not null and not done;

-- (Quyền và RLS của bảng tasks đã bao gồm cột mới, không cần cấp lại.)

-- ---------------------------------------------------------------------
-- 2. VIỆC MẪU CÓ DEADLINE (đặt hạn cho các việc mẫu đã có)
--    Giờ Việt Nam = UTC+7; "now() + interval" tính từ lúc chạy lệnh.
-- ---------------------------------------------------------------------
update public.tasks t
set due_at = now() + interval '5 hours'
from auth.users u
where u.id = t.user_id and u.email = '24521228@gm.uit.edu.vn'
  and t.title = 'Đọc bài React' and t.due_at is null;      -- sắp đến hạn (< 24 giờ)

update public.tasks t
set due_at = now() + interval '3 days'
from auth.users u
where u.id = t.user_id and u.email = '24521228@gm.uit.edu.vn'
  and t.title = 'Ôn Next.js' and t.due_at is null;         -- còn xa

-- Tài khoản 11111111@gm.uit.edu.vn
update public.tasks t
set due_at = now() + interval '2 hours'
from auth.users u
where u.id = t.user_id and u.email = '11111111@gm.uit.edu.vn'
  and t.title = 'Chuẩn bị thuyết trình nhóm' and t.due_at is null;   -- sắp đến hạn (< 24 giờ)

update public.tasks t
set due_at = now() + interval '5 days'
from auth.users u
where u.id = t.user_id and u.email = '11111111@gm.uit.edu.vn'
  and t.title = 'Đọc chương 5 môn Mạng máy tính' and t.due_at is null;   -- còn xa

-- ---------------------------------------------------------------------
-- 3. XEM CÁC VIỆC SẮP ĐẾN HẠN (chưa xong, còn dưới 24 giờ hoặc đã quá hạn)
-- ---------------------------------------------------------------------
select u.email, t.title, t.due_at,
       t.due_at - now() as con_lai
from public.tasks t
join auth.users u on u.id = t.user_id
where not t.done and t.due_at is not null and t.due_at < now() + interval '24 hours'
order by t.due_at;

-- ---------------------------------------------------------------------
-- 4. ĐẶT / ĐỔI / XÓA DEADLINE CỦA MỘT VIỆC
-- ---------------------------------------------------------------------
-- Đặt hạn lúc 23:59 ngày 31/12/2026 giờ Việt Nam
-- update public.tasks set due_at = '2026-12-31 23:59:00+07' where id = 1;

-- Xóa deadline (việc trở lại dạng không có hạn)
-- update public.tasks set due_at = null where id = 1;
