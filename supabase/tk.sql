-- =====================================================================
-- tk.sql — QUẢN LÝ TÀI KHOẢN trên Supabase
-- Chạy trong: Supabase -> SQL Editor -> New query.
-- Chạy từng mục một: bôi đen đúng đoạn cần chạy rồi bấm Run.
-- Cần chạy task.sql trước (để có bảng tasks).
--
-- Các tài khoản có sẵn (thêm tài khoản mới ở danh sách trong mục 1):
--   24521228@gm.uit.edu.vn  /  thanhnhan
--   11111111@gm.uit.edu.vn  /  MatKhau@123
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. TẠO TÀI KHOẢN từ danh sách bên dưới (chạy lại nhiều lần vẫn an toàn:
--    tài khoản nào có rồi thì bỏ qua). Muốn thêm tài khoản: thêm một dòng
--    ('email', 'mật khẩu', 'tên') vào danh sách values.
-- ---------------------------------------------------------------------
create extension if not exists pgcrypto;

do $$
declare
  r    record;
  v_id uuid;
begin
  for r in
    select * from (values
      ('24521228@gm.uit.edu.vn', 'thanhnhan',   'Sinh viên'),
      ('11111111@gm.uit.edu.vn', 'MatKhau@123', 'Sinh viên')
    ) as a(email, password, name)
  loop
    if exists (select 1 from auth.users where email = r.email) then
      raise notice 'Tài khoản % đã tồn tại, bỏ qua.', r.email;
      continue;
    end if;

    v_id := gen_random_uuid();

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, recovery_token, email_change, email_change_token_new
    ) values (
      '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
      r.email, crypt(r.password, gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}',
      jsonb_build_object('name', r.name),
      now(), now(),
      '', '', '', ''
    );

    insert into auth.identities (
      id, user_id, provider_id, provider, identity_data,
      last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_id, v_id::text, 'email',
      jsonb_build_object('sub', v_id::text, 'email', r.email, 'email_verified', true),
      now(), now(), now()
    );

    raise notice 'Đã tạo tài khoản %', r.email;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 2. XEM DANH SÁCH TÀI KHOẢN
-- ---------------------------------------------------------------------
select id, email, raw_user_meta_data ->> 'name' as ten,
       email_confirmed_at is not null as da_xac_nhan,
       created_at, last_sign_in_at
from auth.users
order by created_at;

-- ---------------------------------------------------------------------
-- 3. ĐỔI MẬT KHẨU
-- ---------------------------------------------------------------------
update auth.users
set encrypted_password = crypt('thanhnhan', gen_salt('bf')),  -- <- mật khẩu mới
    updated_at = now()
where email = '24521228@gm.uit.edu.vn';

-- ---------------------------------------------------------------------
-- 4. XÁC NHẬN EMAIL THỦ CÔNG (khi tài khoản đăng ký mà chưa bấm link)
-- ---------------------------------------------------------------------
update auth.users
set email_confirmed_at = coalesce(email_confirmed_at, now())
where email = '24521228@gm.uit.edu.vn';

-- ---------------------------------------------------------------------
-- 5. VIỆC MẪU cho tài khoản (giống bản thiết kế). Chạy lại sẽ không bị trùng.
-- ---------------------------------------------------------------------
insert into public.tasks (user_id, title, done)
select u.id, t.title, t.done
from auth.users u
cross join (values
  ('Đọc bài React', false),
  ('Ôn Next.js', false),
  ('Làm báo cáo thực hành', true)
) as t(title, done)
where u.email = '24521228@gm.uit.edu.vn'
  and not exists (
    select 1 from public.tasks x where x.user_id = u.id and x.title = t.title
  );

-- ---------------------------------------------------------------------
-- 6. XÓA CÔNG VIỆC CỦA MỘT TÀI KHOẢN (giữ lại tài khoản)
-- ---------------------------------------------------------------------
-- delete from public.tasks
-- where user_id = (select id from auth.users where email = '24521228@gm.uit.edu.vn');

-- ---------------------------------------------------------------------
-- 7. XÓA TÀI KHOẢN (kéo theo xóa toàn bộ công việc của tài khoản đó)
--    Đang để dạng chú thích để tránh chạy nhầm. Bỏ "--" khi thật sự muốn xóa.
-- ---------------------------------------------------------------------
-- delete from auth.users where email = '24521228@gm.uit.edu.vn';
