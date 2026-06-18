-- Canonical schema for Supabase Postgres.
-- Run this in the Supabase SQL editor (Project -> SQL Editor -> New query).
-- Replaces database/schema.sql, database/init.sql, and the legacy mysqli files' implicit schema.
-- Out of scope / intentionally NOT created here: contact_messages, rate_limits, request_logs, system_alerts.

create extension if not exists citext;

create table users (
    id bigint generated always as identity primary key,
    first_name text not null,
    last_name text not null,
    email citext not null unique,
    phone text,
    password_hash text not null,
    is_admin boolean not null default false,
    status text not null default 'active' check (status in ('active', 'inactive', 'suspended')),
    last_login timestamptz,
    failed_login_attempts integer not null default 0,
    locked_until timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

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

create table bookings (
    id bigint generated always as identity primary key,
    user_id bigint references users(id) on delete set null,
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
create index idx_room_amenities_room_id on room_amenities (room_id);
create index idx_seasonal_prices_room_id on seasonal_prices (room_id);
