-- v0.8.51 바꿀 것 없음으로 끝내기: 바뀐 것이 없는 결과는 B(no_change) → C를 PR 없이 승인할 수 있다.
\set ON_ERROR_STOP on
\o /dev/null

create function pg_temp.expect_fail(q text, needle text) returns void language plpgsql as $$
begin
  begin
    execute q;
  exception when others then
    if position(needle in sqlerrm) = 0 then
      raise exception 'expected error containing "%", got "%" for: %', needle, sqlerrm, q;
    end if;
    return;
  end;
  raise exception 'expected failure "%" but succeeded: %', needle, q;
end $$;

create function pg_temp.check(ok boolean, label text) returns void language plpgsql as $$
begin
  if not ok then raise exception 'check failed: %', label; end if;
  raise notice 'ok: %', label;
end $$;

select set_config('request.jwt.claims', json_build_object('sub', '11111111-1111-4111-8111-111111111111', 'role', 'authenticated', 'email', 'owner@example.invalid')::text, false);
set role authenticated;

-- 1) 바뀐 것이 있는 결과: no_change B는 거절, 보통 B 뒤에도 PR 없이 C는 거절
insert into tasks (id, project_id, title, type, assignee) values ('c0c0c0c0-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', '바뀐 결과', 'dev', 'claude');
insert into task_specs (task_id, revision, intent, user_original_text, final_prompt) values ('c0c0c0c0-0000-4000-8000-000000000001', 1, 'change_request', '원문', '프롬프트');
insert into approvals (task_id, gate, decision, approved_revision) values ('c0c0c0c0-0000-4000-8000-000000000001', 'A', 'approved', 1);
insert into result_packages (task_id, revision, source, summary, diff) values ('c0c0c0c0-0000-4000-8000-000000000001', 1, 'manual', '결과', 'diff --git a/x b/x');
select pg_temp.expect_fail($q$insert into approvals (task_id, gate, decision, approved_revision, scope) values ('c0c0c0c0-0000-4000-8000-000000000001', 'B', 'approved', 1, '{"no_change":true}')$q$, 'no_change is only');
insert into approvals (task_id, gate, decision, approved_revision) values ('c0c0c0c0-0000-4000-8000-000000000001', 'B', 'approved', 1);
select pg_temp.expect_fail($q$insert into approvals (task_id, gate, decision, approved_revision, scope) values ('c0c0c0c0-0000-4000-8000-000000000001', 'C', 'approved', 1, '{"no_change":true}')$q$, 'passing CI');

-- 2) 바뀐 것이 없는 결과라도 보통 B(no_change 없음)면 PR 없이 C는 거절
insert into tasks (id, project_id, title, type, assignee) values ('c0c0c0c0-0000-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000001', '빈 결과 보통 승인', 'dev', 'claude');
insert into task_specs (task_id, revision, intent, user_original_text, final_prompt) values ('c0c0c0c0-0000-4000-8000-000000000002', 1, 'change_request', '원문', '프롬프트');
insert into approvals (task_id, gate, decision, approved_revision) values ('c0c0c0c0-0000-4000-8000-000000000002', 'A', 'approved', 1);
insert into result_packages (task_id, revision, source, summary, diff) values ('c0c0c0c0-0000-4000-8000-000000000002', 1, 'manual', '점검만', '');
insert into approvals (task_id, gate, decision, approved_revision) values ('c0c0c0c0-0000-4000-8000-000000000002', 'B', 'approved', 1);
select pg_temp.expect_fail($q$insert into approvals (task_id, gate, decision, approved_revision) values ('c0c0c0c0-0000-4000-8000-000000000002', 'C', 'approved', 1)$q$, 'passing CI');

-- 3) 바뀐 것이 없는 결과 + B(no_change) → C 가능(PR 없이)
insert into tasks (id, project_id, title, type, assignee) values ('c0c0c0c0-0000-4000-8000-000000000003', 'aaaaaaaa-0000-4000-8000-000000000001', '점검만', 'dev', 'claude');
insert into task_specs (task_id, revision, intent, user_original_text, final_prompt) values ('c0c0c0c0-0000-4000-8000-000000000003', 1, 'change_request', '원문', '프롬프트');
insert into approvals (task_id, gate, decision, approved_revision) values ('c0c0c0c0-0000-4000-8000-000000000003', 'A', 'approved', 1);
insert into result_packages (task_id, revision, source, summary, diff) values ('c0c0c0c0-0000-4000-8000-000000000003', 1, 'manual', '점검만, 고칠 것 없음', '  ');
insert into approvals (task_id, gate, decision, approved_revision, scope) values ('c0c0c0c0-0000-4000-8000-000000000003', 'B', 'approved', 1, '{"no_change":true}');
insert into approvals (task_id, gate, decision, approved_revision, scope) values ('c0c0c0c0-0000-4000-8000-000000000003', 'C', 'approved', 1, '{"no_change":true}');
select pg_temp.check((select count(*) from approvals where task_id = 'c0c0c0c0-0000-4000-8000-000000000003' and gate = 'C') = 1, '바꿀 것 없음 B 뒤 PR 없이 C 승인');

reset role;
\echo 바꿀 것 없음으로 끝내기 테스트 완료
