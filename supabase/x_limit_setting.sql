-- X用告知文の文字数制限（自動短縮）のON/OFF設定をユーザーごとに保存する列。
-- 使い方: Supabase ダッシュボード → SQL Editor でこのファイル全体を実行する（再実行しても安全）。

alter table public.formats
  add column if not exists x_limit_enabled boolean not null default true;
