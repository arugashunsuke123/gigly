-- 問い合わせ（要望・不具合報告など）の保存先
--
-- 使い方: Supabase ダッシュボード → SQL Editor でこのファイル全体を実行する（再実行しても安全）。
-- 送られた内容の閲覧は Supabase ダッシュボードの Table Editor から行う。

create table if not exists public.feedbacks (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  category text not null check (category in ('要望', '不具合', 'その他')),
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.feedbacks enable row level security;

-- ログイン済みユーザーが自分名義でのみ送信できる。
-- 読み取り・更新・削除のポリシーは作らない（＝アプリからは一切読めない。閲覧はダッシュボードのみ）。
drop policy if exists "feedbacks_insert_own" on public.feedbacks;
create policy "feedbacks_insert_own" on public.feedbacks
  for insert to authenticated
  with check (auth.uid() = user_id);
