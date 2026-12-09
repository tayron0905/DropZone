-- DropZone database setup: run this file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(nickname) between 1 and 30),
  message text not null check (char_length(message) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.community_comments enable row level security;
drop policy if exists "Anyone can read community comments" on public.community_comments;
create policy "Anyone can read community comments" on public.community_comments for select using (true);
drop policy if exists "Anyone can post community comments" on public.community_comments;
create policy "Anyone can post community comments" on public.community_comments for insert with check (
  char_length(trim(nickname)) between 1 and 30 and char_length(trim(message)) between 1 and 500
);

-- Contact messages are sent through the send-contact Edge Function, not directly from the browser.