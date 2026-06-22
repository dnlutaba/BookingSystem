-- Canonical schema for Supabase Postgres.
-- Run this in the Supabase SQL editor (Project -> SQL Editor -> New query).
-- Replaces database/schema.sql, database/init.sql, and the legacy mysqli files' implicit schema.
-- Auth/users are handled by Supabase Auth (auth.users) + a profiles table, not a custom users table.

create extension if not exists citext;

-- ---------------------------------------------------------------------------
-- Rooms (public read-only catalog, no admin UI in this app)
-- ---------------------------------------------------------------------------

create table rooms (
    id bigint generated always as identity primary key,
    room_type text not null,
    room_name text not null,
    description text,
    base_price numeric(10,2) not null,
    capacity integer not null,
    size_sqm integer,
    image_url text,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table room_amenities (
    id bigint generated always as identity primary key,
    room_id bigint not null references rooms(id) on delete cascade,
    amenity_name text not null,
    created_at timestamptz not null default now()
);

create table seasonal_prices (
    id bigint generated always as identity primary key,
    room_id bigint not null references rooms(id) on delete cascade,
    season_name text not null,
    start_date date not null,
    end_date date not null,
    price_multiplier numeric(3,2) not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index idx_room_amenities_room_id on room_amenities (room_id);
create index idx_seasonal_prices_room_id on seasonal_prices (room_id);

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users, auto-populated on signup)
-- ---------------------------------------------------------------------------

create table profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    first_name text not null,
    last_name text not null,
    phone text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
    insert into public.profiles (id, first_name, last_name, phone)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'first_name', ''),
        coalesce(new.raw_user_meta_data ->> 'last_name', ''),
        new.raw_user_meta_data ->> 'phone'
    );
    return new;
end;
$$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function handle_new_user();

-- ---------------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------------

create table bookings (
    id bigint generated always as identity primary key,
    user_id uuid references auth.users(id) on delete set null,
    room_id bigint references rooms(id) on delete set null,
    guest_name text,
    guest_email text,
    guest_phone text,
    check_in_date date not null,
    check_out_date date not null,
    total_price numeric(10,2) not null,
    num_guests integer not null,
    status text not null default 'pending'
        check (status in ('pending', 'confirmed', 'cancelled', 'completed', 'checked_in', 'checked_out')),
    special_requests text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint bookings_has_contact check (
        user_id is not null or (guest_name is not null and guest_email is not null)
    )
);

create index idx_bookings_room_dates on bookings (room_id, check_in_date, check_out_date);
create index idx_bookings_user_id on bookings (user_id);
create index idx_bookings_status on bookings (status);

-- ---------------------------------------------------------------------------
-- Contact messages (store-only, no email send in this app)
-- ---------------------------------------------------------------------------

create table contact_messages (
    id bigint generated always as identity primary key,
    name text not null,
    email citext not null,
    phone text,
    subject text,
    message text not null,
    created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Newsletter subscribers (store-only, no email send in this app)
-- ---------------------------------------------------------------------------

create table newsletter_subscribers (
    id bigint generated always as identity primary key,
    email citext not null unique,
    created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table rooms enable row level security;
alter table room_amenities enable row level security;
alter table seasonal_prices enable row level security;
alter table profiles enable row level security;
alter table bookings enable row level security;
alter table contact_messages enable row level security;
alter table newsletter_subscribers enable row level security;

create policy "Active rooms are publicly readable"
    on rooms for select
    using (is_active);

create policy "Amenities of active rooms are publicly readable"
    on room_amenities for select
    using (exists (
        select 1 from rooms where rooms.id = room_amenities.room_id and rooms.is_active
    ));

create policy "Seasonal prices of active rooms are publicly readable"
    on seasonal_prices for select
    using (exists (
        select 1 from rooms where rooms.id = seasonal_prices.room_id and rooms.is_active
    ));

create policy "Users can view their own profile"
    on profiles for select
    using (auth.uid() = id);

create policy "Users can update their own profile"
    on profiles for update
    using (auth.uid() = id);

create policy "Users can view their own bookings"
    on bookings for select
    using (auth.uid() = user_id);

-- No insert policy on bookings: all writes go through create_booking() below.

create policy "Anyone can submit a contact message"
    on contact_messages for insert
    with check (true);

-- No select policy on contact_messages: messages are write-only via the public API.

create policy "Anyone can subscribe to the newsletter"
    on newsletter_subscribers for insert
    with check (true);

-- No select policy on newsletter_subscribers: write-only via the public API.

-- ---------------------------------------------------------------------------
-- create_booking RPC
-- Replaces BookingsController::create(). Fixes a TOCTOU race present in the
-- old PHP code (availability check and insert were separate round-trips) by
-- holding a per-room advisory lock for the duration of the transaction.
-- security definer because there is no insert policy on bookings; this
-- function is the only sanctioned write path and fully validates its input.
-- ---------------------------------------------------------------------------

create function create_booking(
    p_room_id bigint,
    p_check_in_date date,
    p_check_out_date date,
    p_num_guests integer,
    p_guest_name text default null,
    p_guest_email text default null,
    p_guest_phone text default null,
    p_special_requests text default null
)
returns bookings
language plpgsql
security definer set search_path = public
as $$
declare
    v_user_id uuid := auth.uid();
    v_base_price numeric(10,2);
    v_multiplier numeric(3,2);
    v_nights integer;
    v_total_price numeric(10,2);
    v_overlap_count integer;
    v_booking bookings;
begin
    if p_check_out_date <= p_check_in_date then
        raise exception 'Check-out date must be after check-in date';
    end if;

    if v_user_id is null and (p_guest_name is null or p_guest_email is null) then
        raise exception 'Guest bookings require a name and email';
    end if;

    perform pg_advisory_xact_lock(p_room_id);

    select base_price into v_base_price
    from rooms
    where id = p_room_id and is_active
    for update;

    if v_base_price is null then
        raise exception 'Room not found or unavailable';
    end if;

    select count(*) into v_overlap_count
    from bookings
    where room_id = p_room_id
      and status not in ('cancelled')
      and check_in_date < p_check_out_date
      and check_out_date > p_check_in_date;

    if v_overlap_count > 0 then
        raise exception 'Room is not available for the selected dates';
    end if;

    select price_multiplier into v_multiplier
    from seasonal_prices
    where room_id = p_room_id
      and p_check_in_date between start_date and end_date
    order by price_multiplier desc
    limit 1;

    v_multiplier := coalesce(v_multiplier, 1.00);
    v_nights := p_check_out_date - p_check_in_date;
    v_total_price := v_base_price * v_nights * v_multiplier;

    insert into bookings (
        user_id, room_id, guest_name, guest_email, guest_phone,
        check_in_date, check_out_date, total_price, num_guests, special_requests
    ) values (
        v_user_id, p_room_id, p_guest_name, p_guest_email, p_guest_phone,
        p_check_in_date, p_check_out_date, v_total_price, p_num_guests, p_special_requests
    )
    returning * into v_booking;

    return v_booking;
end;
$$;

grant execute on function create_booking to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Auth rate limiting (brute-force / credential-stuffing protection)
-- Tracks login and registration attempts by IP + email so automated guessing
-- can be throttled without an external cache. Reachable only through the
-- security-definer functions below — never selected/inserted directly.
-- ---------------------------------------------------------------------------

create table auth_rate_limits (
    id bigint generated always as identity primary key,
    action text not null check (action in ('login', 'register')),
    ip_address text not null,
    email citext not null,
    created_at timestamptz not null default now()
);

create index idx_auth_rate_limits_lookup on auth_rate_limits (action, ip_address, email, created_at);

alter table auth_rate_limits enable row level security;

-- Records one attempt and opportunistically prunes attempts older than the
-- lockout window so the table never grows unbounded.
create function record_auth_attempt(p_action text, p_ip text, p_email text)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
    insert into auth_rate_limits (action, ip_address, email) values (p_action, p_ip, p_email);
    delete from auth_rate_limits where created_at < now() - interval '1 hour';
end;
$$;

-- Blocked once either: 5+ attempts for this exact ip+email pair in 15 minutes
-- (stops guessing one account's password), or 20+ attempts from this ip
-- across any email in 15 minutes (stops credential stuffing across accounts).
create function auth_rate_limit_exceeded(p_action text, p_ip text, p_email text)
returns boolean
language sql
security definer set search_path = public
as $$
    select
        (select count(*) from auth_rate_limits
            where action = p_action and ip_address = p_ip and email = p_email
              and created_at > now() - interval '15 minutes') >= 5
        or
        (select count(*) from auth_rate_limits
            where action = p_action and ip_address = p_ip
              and created_at > now() - interval '15 minutes') >= 20;
$$;

create function clear_auth_attempts(p_action text, p_ip text, p_email text)
returns void
language sql
security definer set search_path = public
as $$
    delete from auth_rate_limits where action = p_action and ip_address = p_ip and email = p_email;
$$;

grant execute on function record_auth_attempt to anon, authenticated;
grant execute on function auth_rate_limit_exceeded to anon, authenticated;
grant execute on function clear_auth_attempts to anon, authenticated;
