begin;
create table public.cv_config(id int primary key check(id=1),price int not null check(price>0), bank text default '',qr text default '', vouchers jsonb default '{}');
insert into public.cv_config(id,price) values(1,29000);
create table public.cv_docs(id uuid primary key default gen_random_uuid(), owner uuid not null references auth.users, slug text unique, data jsonb not null, status text default 'draft' not null check(status in ('draft','pending','paid','rejected')), proof text unique,amount int check(amount>0),voucher text,created timestamptz default now(),paid_at timestamptz);
create index on public.cv_docs(owner,created desc);
create table public.cv_replies(id uuid primary key default gen_random_uuid(),doc uuid references public.cv_docs on delete cascade not null, name text not null, coming boolean not null,message text not null,created timestamptz default now());
create index on public.cv_replies(doc,created desc);
create table public.cv_hits(k text primary key, expires timestamptz not null, n int not null);
create index on public.cv_hits(expires);
alter table public.cv_docs enable row level security;
alter table public.cv_replies enable row level security;
alter table public.cv_config enable row level security;
alter table public.cv_hits enable row level security;
revoke all on public.cv_docs, public.cv_config, public.cv_replies, public.cv_hits from anon,authenticated;
grant select on public.cv_docs,public.cv_replies to authenticated;
grant all on public.cv_docs,public.cv_replies,public.cv_config,public.cv_hits to service_role;
create policy mine on public.cv_docs for select to authenticated using(owner=(select auth.uid()));
create policy guests on public.cv_replies for select to authenticated using(exists(select 1 from public.cv_docs where cv_docs.id=doc and owner=(select auth.uid())));
create function public.cv_allow_request(bucket text, cap int, seconds int) returns boolean language plpgsql set search_path='' as $$
declare count_now int;
begin
delete from public.cv_hits where expires<now();
insert into public.cv_hits as h values(bucket,now()+make_interval(secs=>seconds),1)
on conflict(k) do update set n=h.n+1 returning n into count_now;
return count_now<=cap;
end $$;
create function public.cv_sales() returns jsonb language sql set search_path='' as $$
select jsonb_build_object('total',coalesce(sum(amount),0),'count',count(*)) from public.cv_docs where status='paid'
$$;
revoke execute on function public.cv_allow_request(text,int,int), public.cv_sales() from public, anon, authenticated;
grant execute on function public.cv_allow_request(text,int,int), public.cv_sales() to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('cv_proofs','cv_proofs',false,3500000,array['image/jpeg','image/png','image/webp']),
('cv_media','cv_media',true,3500000,array['image/jpeg','image/png','image/webp','audio/mpeg']);
commit;
