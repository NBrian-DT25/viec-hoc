-- =====================================================================
-- task.sql — QUẢN LÝ BẢNG CÔNG VIỆC (tasks) trên Supabase
-- Chạy trong: Supabase -> SQL Editor -> New query.
-- Mục 1 và 2 chạy một lần (chạy lại vẫn an toàn). Các mục sau chạy khi cần:
-- bôi đen đúng đoạn cần chạy rồi bấm Run.
-- Quản lý tài khoản nằm ở file tk.sql.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. TẠO BẢNG + BẢO MẬT (RLS: mỗi người chỉ thấy/sửa việc của chính mình)
-- ---------------------------------------------------------------------
create table if not exists public.tasks (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 120),
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists tasks_user_created_idx on public.tasks (user_id, created_at desc);

alter table public.tasks enable row level security;

drop policy if exists "tasks_select_own" on public.tasks;
drop policy if exists "tasks_insert_own" on public.tasks;
drop policy if exists "tasks_update_own" on public.tasks;
drop policy if exists "tasks_delete_own" on public.tasks;

create policy "tasks_select_own" on public.tasks for select to authenticated using (user_id = auth.uid());
create policy "tasks_insert_own" on public.tasks for insert to authenticated with check (user_id = auth.uid());
create policy "tasks_update_own" on public.tasks for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "tasks_delete_own" on public.tasks for delete to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- 2. CẤP QUYỀN CHO API (bắt buộc, nếu thiếu sẽ báo "permission denied for table tasks")
-- ---------------------------------------------------------------------
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.tasks to authenticated;
grant all on public.tasks to service_role;

-- ---------------------------------------------------------------------
-- 3. THÊM VIỆC MẪU cho một tài khoản (chạy lại không bị trùng)
--    Đổi email ở dòng "where u.email" nếu dùng tài khoản khác.
--    Việc thêm sau cùng hiện đầu danh sách, nên chèn theo thứ tự ngược.
-- ---------------------------------------------------------------------
insert into public.tasks (user_id, title, done, created_at)
select u.id, t.title, t.done, now() - t.ago
from auth.users u
cross join (values
  ('Làm báo cáo thực hành', true,  interval '3 minutes'),
  ('Ôn Next.js',            false, interval '2 minutes'),
  ('Đọc bài React',         false, interval '1 minute')
) as t(title, done, ago)
where u.email = '24521228@gm.uit.edu.vn'
  and not exists (
    select 1 from public.tasks x where x.user_id = u.id and x.title = t.title
  );

-- ---------------------------------------------------------------------
-- 3b. VIỆC MẪU RIÊNG cho tài khoản 11111111@gm.uit.edu.vn
--     (khác hoàn toàn với tài khoản 24521228: mỗi tài khoản chỉ thấy việc của mình)
-- ---------------------------------------------------------------------
insert into public.tasks (user_id, title, done, created_at)
select u.id, t.title, t.done, now() - t.ago
from auth.users u
cross join (values
  ('Nộp bài tập Cấu trúc dữ liệu',      true,  interval '3 minutes'),
  ('Chuẩn bị thuyết trình nhóm',        false, interval '2 minutes'),
  ('Đọc chương 5 môn Mạng máy tính',    false, interval '1 minute')
) as t(title, done, ago)
where u.email = '11111111@gm.uit.edu.vn'
  and not exists (
    select 1 from public.tasks x where x.user_id = u.id and x.title = t.title
  );

-- ---------------------------------------------------------------------
-- 4. XEM CÔNG VIỆC (kèm email chủ sở hữu)
-- ---------------------------------------------------------------------
select t.id, u.email, t.title, t.done, t.created_at
from public.tasks t
join auth.users u on u.id = t.user_id
order by t.created_at desc;

-- Thống kê theo tài khoản: tổng / đã xong / chưa xong
select u.email,
       count(*)                          as tong,
       count(*) filter (where t.done)     as da_xong,
       count(*) filter (where not t.done) as chua_xong
from public.tasks t
join auth.users u on u.id = t.user_id
group by u.email
order by u.email;

-- ---------------------------------------------------------------------
-- 5. THÊM / SỬA / ĐÁNH DẤU MỘT VIỆC
-- ---------------------------------------------------------------------
-- Thêm việc mới cho một tài khoản
-- insert into public.tasks (user_id, title)
-- select id, 'Ôn tập cấu trúc dữ liệu' from auth.users where email = '24521228@gm.uit.edu.vn';

-- Đổi tên một việc
-- update public.tasks set title = 'Tên mới' where id = 1;

-- Đánh dấu đã xong / chưa xong
-- update public.tasks set done = true where id = 1;

-- ---------------------------------------------------------------------
-- 6. XÓA
--    Đang để dạng chú thích để tránh chạy nhầm. Bỏ "--" khi thật sự muốn xóa.
-- ---------------------------------------------------------------------
-- Xóa một việc
-- delete from public.tasks where id = 1;

-- Xóa các việc đã xong của một tài khoản
-- delete from public.tasks
-- where done and user_id = (select id from auth.users where email = '24521228@gm.uit.edu.vn');

-- Xóa TOÀN BỘ việc của một tài khoản (giữ lại tài khoản)
-- delete from public.tasks
-- where user_id = (select id from auth.users where email = '24521228@gm.uit.edu.vn');

-- ---------------------------------------------------------------------
-- 7. KIỂM TRA QUYỀN (nếu app báo lỗi permission denied)
-- ---------------------------------------------------------------------
select grantee, string_agg(privilege_type, ', ' order by privilege_type) as quyen
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'tasks'
group by grantee
order by grantee;
