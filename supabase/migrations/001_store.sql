begin;
create table public.config(id int primary key check(id=1),price int not null check(price>0), bank text default '',qr text default '', vouchers jsonb default '{}');
insert into public.config(id,price) values(1,29000);
create table public.docs(id uuid primary key default gen_random_uuid(), owner uuid not null references auth.users, slug text unique, data jsonb not null, status text default 'draft' not null check(status in ('draft','pending','paid','rejected')), proof text unique,amount int check(amount>0),voucher text,created timestamptz default now(),paid_at timestamptz);
create index on public.docs(owner,created desc);
create table public.replies(id uuid primary key default gen_random_uuid(),doc uuid references public.docs on delete cascade not null, name text not null, coming boolean not null,message text not null,created timestamptz default now());
create index on public.replies(doc,created desc);
create table public.hits(k text primary key, expires timestamptz not null, n int not null);
create index on public.hits(expires);
alter table public.docs enable row level security;
alter table public.replies enable row level security;
alter table public.config enable row level security;
alter table public.hits enable row level security;
revoke all on public.docs, public.config, public.replies, public.hits from anon,authenticated;
grant select on public.docs,public.replies to authenticated;
grant all on public.docs,public.replies,public.config,public.hits to service_role;
create policy mine on public.docs for select to authenticated using(owner=(select auth.uid()));
create policy guests on public.replies for select to authenticated using(exists(select 1 from public.docs where docs.id=doc and owner=(select auth.uid())));
create function public.allow_request(bucket text, cap int, seconds int) returns boolean language plpgsql set search_path='' as $$
declare count_now int;
begin
delete from public.hits where expires<now();
insert into public.hits as h values(bucket,now()+make_interval(secs=>seconds),1)
on conflict(k) do update set n=h.n+1 returning n into count_now;
return count_now<=cap;
end $$;
create function public.sales() returns jsonb language sql set search_path='' as $$
select jsonb_build_object('total',coalesce(sum(amount),0),'count',count(*)) from public.docs where status='paid'
$$;
revoke execute on function public.allow_request(text,int,int), public.sales() from public, anon, authenticated;
grant execute on function public.allow_request(text,int,int), public.sales() to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('proofs','proofs',false,3500000,array['image/jpeg','image/png','image/webp']),
('media','media',true,3500000,array['image/jpeg','image/png','image/webp','audio/mpeg']);
commit;
