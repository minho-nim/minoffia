-- 2026-12-11 운영 DB에 바로 적용된 것을 저장소에도 남긴다(2026-12-22 점검에서 찾음: DB 기록 20261211150100 '0075_vault_rls_initplan', 저장소 파일 없음).
-- 보관함 노트 표의 읽기 규칙에서 auth.uid()를 (select auth.uid())로 감싸 행마다 다시 부르지 않게 한다(0054와 같은 성능 정리). 허용 범위는 그대로(본인 것만).
alter policy vault_notes_read_own on public.vault_notes using (owner_id = (select auth.uid()));
alter policy vault_state_read_own on public.vault_state using (owner_id = (select auth.uid()));
