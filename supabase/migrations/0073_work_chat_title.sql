alter table public.projects add column if not exists work_chat_title text check (char_length(work_chat_title) between 1 and 80);
