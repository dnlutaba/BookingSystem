-- One-time cleanup: drops any tables/functions left over from earlier schema
-- versions before running the current supabase_schema.sql.
-- Safe to run even if some of these don't exist.

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists handle_new_user();
drop function if exists create_booking(bigint, date, date, integer, text, text, text, text);

drop table if exists bookings cascade;
drop table if exists contact_messages cascade;
drop table if exists profiles cascade;
drop table if exists seasonal_prices cascade;
drop table if exists room_amenities cascade;
drop table if exists rooms cascade;
drop table if exists users cascade;
