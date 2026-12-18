-- Teachers: the admin can turn a student account into a teacher account, give it a
-- teacher password, and assign students to it. Teachers log in through the small
-- "Teacher area" square (just above the admin square) with their username and that password.
--
-- Run in the Supabase dashboard: SQL Editor → New query → paste this file → Run.
-- Safe to run more than once.

create extension if not exists "pgcrypto";

-- 1. New columns on the existing accounts table
alter table public.student_accounts
  add column if not exists role text not null default 'student';

alter table public.student_accounts
  add column if not exists teacher_password_hash text;

alter table public.student_accounts
  add column if not exists teacher_username text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'student_accounts_role_check'
  ) then
    alter table public.student_accounts
      add constraint student_accounts_role_check check (role in ('student', 'teacher'));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'student_accounts_teacher_fk'
  ) then
    alter table public.student_accounts
      add constraint student_accounts_teacher_fk
      foreign key (teacher_username) references public.student_accounts(username)
      on delete set null on update cascade;
  end if;
end;
$$;

create index if not exists student_accounts_teacher_idx
  on public.student_accounts (teacher_username);

-- 2. Teacher password check (the password is stored hashed, never in plain text)
create or replace function public._teacher_ok(p_username text, p_password text)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from public.student_accounts a
    where a.username = btrim(coalesce(p_username, ''))
      and a.role = 'teacher'
      and a.teacher_password_hash is not null
      and a.teacher_password_hash = crypt(coalesce(p_password, ''), a.teacher_password_hash)
  );
$$;

revoke all on function public._teacher_ok(text, text) from public, anon, authenticated;

-- 3. Admin: list every account with its role and assigned teacher
create or replace function public.admin_list_accounts(p_secret text)
returns table (
  username         text,
  full_name        text,
  level            text,
  role             text,
  teacher_username text,
  parent_email     text,
  updated_at       timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public._admin_api_ok(p_secret) then
    raise exception 'Unauthorized';
  end if;
  return query
    select a.username,
           coalesce(a.full_name, ''),
           coalesce(a.stats -> 'learningHub' ->> 'lastLevel', ''),
           a.role,
           a.teacher_username,
           coalesce(a.parent_email, ''),
           a.updated_at
    from public.student_accounts a
    order by lower(coalesce(nullif(a.full_name, ''), a.username));
end;
$$;

-- 4. Admin: make an account a teacher (or change a teacher's password)
create or replace function public.admin_make_teacher(p_secret text, p_username text, p_password text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_username text := btrim(coalesce(p_username, ''));
  v_password text := coalesce(p_password, '');
begin
  if not public._admin_api_ok(p_secret) then
    raise exception 'Unauthorized';
  end if;
  if length(v_password) < 3 then
    raise exception 'Password too short';
  end if;
  update public.student_accounts a
    set role = 'teacher',
        teacher_password_hash = crypt(v_password, gen_salt('bf')),
        teacher_username = null,
        updated_at = now()
    where a.username = v_username;
  if not found then
    raise exception 'No account with that username';
  end if;
end;
$$;

-- 5. Admin: turn a teacher back into a student (their students become unassigned)
create or replace function public.admin_remove_teacher(p_secret text, p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text := btrim(coalesce(p_username, ''));
begin
  if not public._admin_api_ok(p_secret) then
    raise exception 'Unauthorized';
  end if;
  update public.student_accounts set teacher_username = null where teacher_username = v_username;
  update public.student_accounts a
    set role = 'student', teacher_password_hash = null, updated_at = now()
    where a.username = v_username;
end;
$$;

-- 6. Admin: assign a student to a teacher (p_teacher empty = no teacher)
create or replace function public.admin_assign_teacher(p_secret text, p_student text, p_teacher text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_student text := btrim(coalesce(p_student, ''));
  v_teacher text := nullif(btrim(coalesce(p_teacher, '')), '');
begin
  if not public._admin_api_ok(p_secret) then
    raise exception 'Unauthorized';
  end if;
  if v_teacher is not null and not exists (
    select 1 from public.student_accounts where username = v_teacher and role = 'teacher'
  ) then
    raise exception 'That account is not a teacher';
  end if;
  if v_teacher = v_student then
    raise exception 'A teacher cannot be their own student';
  end if;
  update public.student_accounts a
    set teacher_username = v_teacher
    where a.username = v_student;
end;
$$;

-- 7. Teacher: log in (returns the teacher's name; fails for wrong password or non-teachers)
create or replace function public.teacher_login(p_username text, p_password text)
returns table (username text, full_name text)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public._teacher_ok(p_username, p_password) then
    raise exception 'Unauthorized';
  end if;
  return query
    select a.username, coalesce(a.full_name, '')
    from public.student_accounts a
    where a.username = btrim(p_username);
end;
$$;

-- 8. Teacher: only the students assigned to this teacher
create or replace function public.teacher_list_students(p_username text, p_password text)
returns table (
  username     text,
  full_name    text,
  level        text,
  parent_email text,
  stats        jsonb,
  updated_at   timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public._teacher_ok(p_username, p_password) then
    raise exception 'Unauthorized';
  end if;
  return query
    select a.username,
           coalesce(a.full_name, ''),
           coalesce(a.stats -> 'learningHub' ->> 'lastLevel', ''),
           coalesce(a.parent_email, ''),
           a.stats,
           a.updated_at
    from public.student_accounts a
    where a.teacher_username = btrim(p_username)
    order by lower(coalesce(nullif(a.full_name, ''), a.username));
end;
$$;

grant execute on function public.admin_list_accounts(text) to anon, authenticated;
grant execute on function public.admin_make_teacher(text, text, text) to anon, authenticated;
grant execute on function public.admin_remove_teacher(text, text) to anon, authenticated;
grant execute on function public.admin_assign_teacher(text, text, text) to anon, authenticated;
grant execute on function public.teacher_login(text, text) to anon, authenticated;
grant execute on function public.teacher_list_students(text, text) to anon, authenticated;
