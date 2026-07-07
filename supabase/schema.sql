-- Supabase schema for blog stats (likes + views)
-- Run in Supabase SQL editor after creating a project.

create table if not exists public.article_stats (
  slug text primary key,
  views bigint not null default 0,
  likes bigint not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.article_likes (
  id bigint generated always as identity primary key,
  slug text not null references public.article_stats(slug) on delete cascade,
  visitor_hash text not null,
  created_at timestamptz not null default now(),
  unique (slug, visitor_hash)
);

create table if not exists public.article_view_events (
  id bigint generated always as identity primary key,
  slug text not null references public.article_stats(slug) on delete cascade,
  visitor_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_article_view_events_slug_created
  on public.article_view_events (slug, created_at desc);

alter table public.article_stats enable row level security;
alter table public.article_likes enable row level security;
alter table public.article_view_events enable row level security;

create or replace function public.ensure_article_stats(p_slug text)
returns void
language plpgsql
security definer
as $$
begin
  insert into public.article_stats (slug)
  values (p_slug)
  on conflict (slug) do nothing;
end;
$$;

create or replace function public.get_article_stats(p_slug text, p_visitor_hash text)
returns table(views bigint, likes bigint, liked_by_visitor boolean)
language plpgsql
security definer
as $$
begin
  perform public.ensure_article_stats(p_slug);

  return query
  select
    s.views,
    s.likes,
    exists(
      select 1 from public.article_likes l
      where l.slug = p_slug and l.visitor_hash = p_visitor_hash
    ) as liked_by_visitor
  from public.article_stats s
  where s.slug = p_slug;
end;
$$;

create or replace function public.increment_article_view(p_slug text, p_visitor_hash text)
returns table(views bigint, likes bigint, liked_by_visitor boolean)
language plpgsql
security definer
as $$
declare
  recent_views integer;
begin
  perform public.ensure_article_stats(p_slug);

  select count(*)::integer into recent_views
  from public.article_view_events e
  where e.slug = p_slug
    and e.visitor_hash = p_visitor_hash
    and e.created_at > now() - interval '30 minutes';

  if recent_views = 0 then
    insert into public.article_view_events (slug, visitor_hash)
    values (p_slug, p_visitor_hash);

    update public.article_stats
    set views = views + 1, updated_at = now()
    where slug = p_slug;
  end if;

  return query select * from public.get_article_stats(p_slug, p_visitor_hash);
end;
$$;

create or replace function public.toggle_article_like(p_slug text, p_visitor_hash text)
returns table(views bigint, likes bigint, liked_by_visitor boolean)
language plpgsql
security definer
as $$
begin
  perform public.ensure_article_stats(p_slug);

  if exists(
    select 1 from public.article_likes
    where slug = p_slug and visitor_hash = p_visitor_hash
  ) then
    delete from public.article_likes
    where slug = p_slug and visitor_hash = p_visitor_hash;

    update public.article_stats
    set likes = greatest(likes - 1, 0), updated_at = now()
    where slug = p_slug;
  else
    insert into public.article_likes (slug, visitor_hash)
    values (p_slug, p_visitor_hash);

    update public.article_stats
    set likes = likes + 1, updated_at = now()
    where slug = p_slug;
  end if;

  return query select * from public.get_article_stats(p_slug, p_visitor_hash);
end;
$$;

grant usage on schema public to anon, authenticated;
grant select on public.article_stats to anon, authenticated;
grant execute on function public.get_article_stats(text, text) to anon, authenticated;
grant execute on function public.increment_article_view(text, text) to anon, authenticated;
grant execute on function public.toggle_article_like(text, text) to anon, authenticated;
