-- 1ユーザー1日あたりの利用回数制限（コスト防護）
--
-- 使い方: Supabase ダッシュボード → SQL Editor でこのファイル全体を実行する（再実行しても安全）。
-- 保存するのは「誰が・どの日に・何回使ったか」の数字だけ。イベント情報は一切保存しない。

create table if not exists public.usage_counts (
  user_id uuid not null references auth.users (id) on delete cascade,
  usage_date date not null,
  action text not null check (action in ('extract', 'generate')),
  count integer not null default 0,
  primary key (user_id, usage_date, action)
);

-- RLS を有効化し、ポリシーは作らない（＝クライアントからの直接読み書きを全て拒否）。
-- 更新は下の security definer 関数経由のみ。
alter table public.usage_counts enable row level security;

-- カウントを1増やし、上限以内なら true を返す（アトミックな upsert）。
-- 「1日」は日本時間基準。
create or replace function public.increment_usage(p_action text, p_limit integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if p_action not in ('extract', 'generate') then
    raise exception 'unknown action';
  end if;

  insert into public.usage_counts (user_id, usage_date, action, count)
  values (auth.uid(), (now() at time zone 'Asia/Tokyo')::date, p_action, 1)
  on conflict (user_id, usage_date, action)
  do update set count = usage_counts.count + 1
  returning count into current_count;

  return current_count <= p_limit;
end;
$$;

-- ログイン済みユーザーだけが実行できるようにする
revoke execute on function public.increment_usage(text, integer) from public;
revoke execute on function public.increment_usage(text, integer) from anon;
grant execute on function public.increment_usage(text, integer) to authenticated;
