-- Chạy file này trong Supabase: SQL Editor -> New query -> Run

create table if not exists public.tasks (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 120),
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists tasks_user_created_idx on public.tasks (user_id, created_at desc);

-- Row Level Security: mỗi người chỉ thấy và sửa công việc của chính mình
alter table public.tasks enable row level security;

drop policy if exists "tasks_select_own" on public.tasks;
drop policy if exists "tasks_insert_own" on public.tasks;
drop policy if exists "tasks_update_own" on public.tasks;
drop policy if exists "tasks_delete_own" on public.tasks;

create policy "tasks_select_own" on public.tasks for select to authenticated using (user_id = auth.uid());
create policy "tasks_insert_own" on public.tasks for insert to authenticated with check (user_id = auth.uid());
create policy "tasks_update_own" on public.tasks for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "tasks_delete_own" on public.tasks for delete to authenticated using (user_id = auth.uid());

-- Cấp quyền cho API (project mới của Supabase không tự cấp cho bảng tạo bằng SQL)
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.tasks to authenticated;
grant all on public.tasks to service_role;
