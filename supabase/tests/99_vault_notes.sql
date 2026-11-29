-- v0.8.22 LLM 위키: 내 노트만 찾고, 화면(authenticated)은 쓸 수 없다
\set ON_ERROR_STOP on
\o /dev/null
create function pg_temp.as_user(uid text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'email', 'o@example.invalid')::text, false);
  perform set_config('role', 'authenticated', false);
end $$;
create function pg_temp.check(ok boolean, label text) returns void language plpgsql as $$
begin
  if not ok then raise exception 'check failed: %', label; end if;
  raise notice 'ok: %', label;
end $$;
insert into auth.users (id, email) values ('11111111-1111-4111-8111-111111111111', 'o@example.invalid'), ('22222222-2222-4222-8222-222222222222', 'p@example.invalid') on conflict do nothing;
insert into vault_notes (owner_id, path, sha, title, body) values
  ('11111111-1111-4111-8111-111111111111', '40 지식/블로그 자동화.md', 'a1', '블로그 자동화', '# 블로그 자동화\n사진을 올리면 AI가 블로그 원고를 쓴다. 미니로그에서 한다.'),
  ('11111111-1111-4111-8111-111111111111', '40 지식/운동.md', 'a2', '운동 루틴', '# 운동 루틴\n월수금 하체.'),
  ('11111111-1111-4111-8111-111111111111', '50 기록/데일리/2026-11-01.md', 'a3', '2026-11-01', '블로그 자동화 블로그 자동화'),
  ('22222222-2222-4222-8222-222222222222', '40 지식/블로그.md', 'b1', '블로그 자동화 남의 것', '블로그 자동화');
select pg_temp.as_user('11111111-1111-4111-8111-111111111111');
select pg_temp.check((select path from vault_search('블로그 자동화 어떻게 했지', 3) limit 1) = '40 지식/블로그 자동화.md', 'finds my similar note first');
select pg_temp.check((select count(*) from vault_search('블로그 자동화', 8) where path like '50 기록/데일리/%') = 0, 'daily logs excluded');
select pg_temp.check((select count(*) from vault_search('블로그 자동화', 8) where title like '%남의 것%') = 0, 'not other owner');
do $$ begin
  begin
    insert into vault_notes (owner_id, path, sha) values (auth.uid(), 'x.md', 'z');
    raise exception 'insert should fail';
  exception when insufficient_privilege then null;
  end;
end $$;
select pg_temp.check(true, 'client cannot write');
reset role;
delete from vault_notes where sha in ('a1', 'a2', 'a3', 'b1');
