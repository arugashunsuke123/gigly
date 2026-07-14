-- 運営ダッシュボード用クエリ集（読み取り専用）
-- 使い方: Supabase ダッシュボード → SQL Editor に見たいクエリを貼って実行。
-- よく使うものは SQL Editor の「Save」でスニペット保存しておくと次回ワンクリック。

-- ① 登録ユーザー数（累計）
select count(*) as total_users from auth.users;

-- ② 型を登録済みのユーザー数（＝実際に使い始めた人。①との差が離脱）
select count(*) as activated_users from public.formats;

-- ③ 今日の利用状況（日本時間。使った人数と回数）
select
  action,
  count(distinct user_id) as users,
  sum(count) as total_count
from public.usage_counts
where usage_date = (now() at time zone 'Asia/Tokyo')::date
group by action;

-- ④ 直近14日の日別利用（アクティブユーザー数・読み取り回数・生成回数）
select
  usage_date,
  count(distinct user_id) as active_users,
  sum(count) filter (where action = 'extract') as extracts,
  sum(count) filter (where action = 'generate') as generates
from public.usage_counts
where usage_date > (now() at time zone 'Asia/Tokyo')::date - 14
group by usage_date
order by usage_date desc;

-- ⑤ 最近の問い合わせ・要望（直近20件）
select created_at, category, message
from public.feedbacks
order by created_at desc
limit 20;

-- ⑥ 最近登録したユーザー（直近10人・メールドメインだけ見る）
select
  split_part(email, '@', 2) as email_domain,
  created_at
from auth.users
order by created_at desc
limit 10;
