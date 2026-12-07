-- 판세예보 DB 스키마 (Supabase / Postgres)
-- 원칙: 예보 포인트는 무료 지급만. 충전·환전·양도 테이블과 기능을 두지 않습니다.
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  nick text not null, points int not null default 1000 check (points >= 0),
  grade text not null default '새내기 예보관', is_admin boolean not null default false,
  last_attend date, created_at timestamptz not null default now());
create table if not exists markets (
  id text primary key default 'm' || substr(md5(random()::text), 1, 8),
  category text not null, title text not null, description text default '', rule text not null, source text not null,
  closes date not null, election_date date, seed numeric not null default 0.5,
  q_yes numeric not null default 0, q_no numeric not null default 0,
  volume int not null default 0, people int not null default 0,
  result text check (result in ('yes','no','void')), created_at timestamptz not null default now());
create table if not exists trades (
  id bigint generated always as identity primary key, user_id uuid not null references profiles,
  market text not null references markets, side text not null check (side in ('yes','no')),
  points int not null check (points between 10 and 500), shares numeric not null,
  settled boolean not null default false, payout int, created_at timestamptz not null default now());
create table if not exists proposals (
  id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references profiles, nick text,
  category text not null, title text not null, rule text not null, source text not null, closes date not null,
  status text not null default '검토 중', created_at timestamptz not null default now());
create table if not exists notes (
  id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references profiles, nick text,
  market text not null references markets, body text not null check (length(body) between 1 and 1000), created_at timestamptz not null default now());
create table if not exists posts (
  id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references profiles, nick text,
  title text not null, body text not null, created_at timestamptz not null default now());

-- 가입 시 프로필 생성(1,000P)
create or replace function on_signup() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles (id, nick) values (new.id, coalesce(new.raw_user_meta_data->>'nick', split_part(new.email, '@', 1))); return new; end $$;
drop trigger if exists trg_signup on auth.users;
create trigger trg_signup after insert on auth.users for each row execute function on_signup();

-- 글쓴이 별명 자동 기록
create or replace function set_nick() returns trigger language plpgsql security definer set search_path = public as $$
begin select nick into new.nick from profiles where id = new.user_id; return new; end $$;
do $$ declare t text; begin foreach t in array array['proposals','notes','posts'] loop
  execute format('drop trigger if exists trg_nick on %I; create trigger trg_nick before insert on %I for each row execute function set_nick()', t, t); end loop; end $$;

-- 시작 확률을 q_yes로 반영
create or replace function seed_market() returns trigger language plpgsql as $$
begin if new.q_yes = 0 and new.q_no = 0 then new.q_yes := 1500 * ln(new.seed / (1 - new.seed)); end if; return new; end $$;
drop trigger if exists trg_seed on markets;
create trigger trg_seed before insert on markets for each row execute function seed_market();

-- 예보 참여: LMSR(b=1500). 선거일 전 6일~당일은 선거 질문 참여 차단.
create or replace function place_prediction(p_market text, p_side text, p_points int) returns numeric
language plpgsql security definer set search_path = public as $$
declare m markets; b constant numeric := 1500; c numeric; mine numeric; other numeric; s numeric; first boolean;
begin
  if auth.uid() is null then raise exception '로그인이 필요합니다.'; end if;
  if p_points < 10 or p_points > 500 then raise exception '10~500포인트만 쓸 수 있습니다.'; end if;
  select * into m from markets where id = p_market for update;
  if not found or m.result is not null or m.closes < current_date then raise exception '참여가 마감된 질문입니다.'; end if;
  if m.election_date is not null and current_date between m.election_date - 6 and m.election_date then raise exception '선거일 전 6일 동안은 참여할 수 없습니다.'; end if;
  update profiles set points = points - p_points where id = auth.uid() and points >= p_points;
  if not found then raise exception '예보 포인트가 부족합니다.'; end if;
  c := b * ln(exp(m.q_yes / b) + exp(m.q_no / b)) + p_points;
  if p_side = 'yes' then mine := m.q_yes; other := m.q_no; else mine := m.q_no; other := m.q_yes; end if;
  s := round(b * ln(exp(c / b) - exp(other / b)) - mine, 2);
  select not exists (select 1 from trades where market = p_market and user_id = auth.uid()) into first;
  insert into trades (user_id, market, side, points, shares) values (auth.uid(), p_market, p_side, p_points, s);
  update markets set q_yes = q_yes + case when p_side = 'yes' then s else 0 end, q_no = q_no + case when p_side = 'no' then s else 0 end,
    volume = volume + p_points, people = people + case when first then 1 else 0 end where id = p_market;
  return s;
end $$;

-- 결과 판정·정산(관리자). 'void'면 쓴 포인트를 돌려줍니다.
create or replace function resolve_market(p_market text, p_result text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then raise exception '관리자만 판정할 수 있습니다.'; end if;
  update markets set result = p_result where id = p_market and result is null;
  if not found then raise exception '이미 판정된 질문입니다.'; end if;
  update trades set settled = true, payout = case when p_result = 'void' then points when side = p_result then round(shares)::int else 0 end where market = p_market and not settled;
  update profiles p set points = p.points + t.pay from (select user_id, sum(payout) pay from trades where market = p_market group by user_id) t where p.id = t.user_id;
end $$;

create or replace function approve_proposal(p_id bigint) returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then raise exception '관리자만 등록할 수 있습니다.'; end if;
  insert into markets (category, title, rule, source, closes) select category, title, rule, source, closes from proposals where id = p_id and status = '검토 중';
  update proposals set status = '등록됨' where id = p_id;
end $$;

-- 출석 100P (하루 한 번)
create or replace function attend() returns void language plpgsql security definer set search_path = public as $$
begin update profiles set points = points + 100, last_attend = current_date where id = auth.uid() and (last_attend is null or last_attend < current_date);
  if not found then raise exception '오늘은 이미 출석했습니다.'; end if; end $$;

-- 접근 규칙
alter table profiles enable row level security; alter table markets enable row level security; alter table trades enable row level security;
alter table proposals enable row level security; alter table notes enable row level security; alter table posts enable row level security;
create policy "프로필 읽기" on profiles for select using (true);
create policy "별명 수정" on profiles for update using (id = auth.uid());
create policy "질문 읽기" on markets for select using (true);
create policy "참여 내역 읽기" on trades for select using (user_id = auth.uid());
create policy "제안 읽기" on proposals for select using (user_id = auth.uid() or exists (select 1 from profiles where id = auth.uid() and is_admin));
create policy "제안 쓰기" on proposals for insert with check (user_id = auth.uid());
create policy "제안 처리" on proposals for update using (exists (select 1 from profiles where id = auth.uid() and is_admin));
create policy "근거 읽기" on notes for select using (true);
create policy "근거 쓰기" on notes for insert with check (user_id = auth.uid());
create policy "글 읽기" on posts for select using (true);
create policy "글 쓰기" on posts for insert with check (user_id = auth.uid());
-- 포인트·등급·관리자 여부는 본인이 직접 못 바꾸게 열 권한을 제한
revoke update on profiles from authenticated; grant update (nick) on profiles to authenticated;
