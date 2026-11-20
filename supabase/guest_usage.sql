-- ログインなしの「お試し」の利用回数制限（コスト防護）
--
-- 使い方: Supabase ダッシュボード → SQL Editor でこのファイル全体を実行する（再実行しても安全）。
-- このSQLを実行するまでは、お試しは「準備中」と表示されて動かない（コード側が安全側に倒れる）。
--
-- 保存するのは「符号・日付・回数」だけ。イベント情報もIPアドレスそのものも保存しない。
-- 符号（guest_key）は、サーバーがIPアドレスと日付から作る、元に戻せない文字列（日ごとに変わる）。
-- '__all__' は、その日のお試し全体の回数（全体の上限用）。

create table if not exists public.guest_usage_counts (
  guest_key text not null,
  usage_date date not null,
  action text not null check (action in ('extract', 'generate')),
  count integer not null default 0,
  primary key (guest_key, usage_date, action)
);

-- RLS を有効化し、ポリシーは作らない（＝クライアントからの直接読み書きを全て拒否）。
alter table public.guest_usage_counts enable row level security;

-- 1人分と全体分のカウントを1ずつ増やし、どちらも上限以内なら true を返す。
-- 「1日」は日本時間基準。7日より前の行はここで消す。
create or replace function public.increment_guest_usage(
  p_key text,
  p_action text,
  p_limit integer,
  p_global_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  today date := (now() at time zone 'Asia/Tokyo')::date;
  own_count integer;
  all_count integer;
begin
  if p_action not in ('extract', 'generate') then
    raise exception 'unknown action';
  end if;
  if p_key is null or length(p_key) <> 64 or p_key = '__all__' then
    raise exception 'bad key';
  end if;

  delete from public.guest_usage_counts where usage_date < today - 7;

  insert into public.guest_usage_counts (guest_key, usage_date, action, count)
  values ('__all__', today, p_action, 1)
  on conflict (guest_key, usage_date, action)
  do update set count = guest_usage_counts.count + 1
  returning count into all_count;

  insert into public.guest_usage_counts (guest_key, usage_date, action, count)
  values (p_key, today, p_action, 1)
  on conflict (guest_key, usage_date, action)
  do update set count = guest_usage_counts.count + 1
  returning count into own_count;

  return own_count <= p_limit and all_count <= p_global_limit;
end;
$$;

-- ログインしていない人（anon）の通信から、サーバー（API Route）が呼ぶ。
-- 注意: anon キーを知っていれば外から直接呼べる。その場合に起きるのは
-- 「その日のお試しの全体上限が早く埋まる」ことだけで、Gemini は呼ばれず、費用は増えない。
revoke execute on function public.increment_guest_usage(text, text, integer, integer) from public;
grant execute on function public.increment_guest_usage(text, text, integer, integer) to anon;
grant execute on function public.increment_guest_usage(text, text, integer, integer) to authenticated;
