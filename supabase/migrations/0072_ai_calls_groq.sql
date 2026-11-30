-- 예비 AI 기록(v0.8.24): Gemini가 막혀 Groq(무료)로 답했을 때 사용 기록에 provider 'groq'로 남긴다.
alter table public.ai_calls drop constraint if exists ai_calls_provider_check;
alter table public.ai_calls add constraint ai_calls_provider_check check (provider in ('gemini', 'tavily', 'firecrawl', 'groq'));
