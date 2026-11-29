-- 옵시디언 LLM 위키(v0.8.22, 소유자 "옵시디언은 내 llm 위키", "1~3 다 해도 되겠네"):
-- 노트 보관함(minoffia-notes)의 .md를 검색용으로 담아 둔다. 채팅이 질문과 비슷한 노트를 찾아 참고 자료로 붙인다(글자 조각 유사도, 모델 0).
-- 쓰기는 서버 함수(notes-push, 소유자만, service role)만. 화면·채팅은 자기 것만 읽는다.
create table if not exists public.vault_notes (
  owner_id uuid not null references auth.users(id) on delete cascade,
  path text not null check (char_length(path) between 1 and 300),
  sha text not null check (char_length(sha) <= 64),
  title text not null default '' check (char_length(title) <= 200),
  body text not null default '' check (char_length(body) <= 12000),
  links text[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (owner_id, path)
);
alter table public.vault_notes enable row level security;
drop policy if exists vault_notes_read_own on public.vault_notes;
create policy vault_notes_read_own on public.vault_notes for select to authenticated using (owner_id = auth.uid());
revoke insert, update, delete on public.vault_notes from anon, authenticated;

-- 정리(자료 → 지식)를 언제 했고 어떤 자료를 이미 정리했는지
create table if not exists public.vault_state (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  indexed_at timestamptz,
  digested_at timestamptz,
  digested text[] not null default '{}'
);
alter table public.vault_state enable row level security;
drop policy if exists vault_state_read_own on public.vault_state;
create policy vault_state_read_own on public.vault_state for select to authenticated using (owner_id = auth.uid());
revoke insert, update, delete on public.vault_state from anon, authenticated;

-- 질문과 비슷한 노트(제목·본문 앞부분, 단어 조각 유사도). 표·그림판·데일리 같은 기록 묶음은 뺀다
create or replace function public.vault_search(p_query text, p_limit integer default 3)
returns table (path text, title text, body text, score real)
language sql stable security invoker set search_path = public, extensions as $$
  with q as (select left(coalesce(p_query, ''), 300) as t)
  select v.path, v.title, v.body,
         greatest(extensions.word_similarity(q.t, v.title), extensions.word_similarity(q.t, left(v.body, 3000))) as score
  from public.vault_notes v, q
  where v.owner_id = auth.uid()
    and char_length(q.t) >= 2
    and v.path not like '90 대시보드/%'
    and v.path not like '50 기록/데일리/%'
  order by score desc, v.updated_at desc
  limit greatest(1, least(coalesce(p_limit, 3), 8));
$$;
revoke all on function public.vault_search(text, integer) from public, anon;
grant execute on function public.vault_search(text, integer) to authenticated, service_role;
