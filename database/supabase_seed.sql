-- Sample data for Supabase Postgres. Run after supabase_schema.sql.
-- Seasonal price windows are dated relative to 2026 so "today" (2026-06-18) and
-- near-future test bookings actually exercise the seasonal-multiplier code path.

insert into rooms (room_type, room_name, description, base_price, capacity, size_sqm) values
('suite', 'Presidential Suite', 'Luxurious suite with panoramic mountain views', 15000.00, 4, 120),
('deluxe', 'Mountain View Deluxe', 'Spacious room with stunning views', 5500.00, 2, 45),
('standard', 'Comfort Room', 'Cozy and comfortable accommodation', 2800.00, 2, 30);

insert into room_amenities (room_id, amenity_name) values
(1, 'King Size Bed'),
(1, 'Private Balcony'),
(1, 'Jacuzzi'),
(1, 'Mini Bar'),
(1, 'Smart TV'),
(2, 'Queen Size Bed'),
(2, 'Mountain View'),
(2, 'Mini Fridge'),
(3, 'Double Bed'),
(3, 'Work Desk');

insert into seasonal_prices (room_id, season_name, start_date, end_date, price_multiplier) values
(1, 'Off-Peak Season', '2026-06-01', '2026-08-31', 0.80),
(1, 'Regular Season', '2026-09-01', '2026-12-14', 1.00),
(1, 'Peak Season', '2026-12-15', '2027-01-15', 1.50),
(1, 'Regular Season', '2027-01-16', '2027-05-31', 1.00),
(2, 'Off-Peak Season', '2026-06-01', '2026-08-31', 0.85),
(2, 'Regular Season', '2026-09-01', '2026-12-14', 1.00),
(2, 'Peak Season', '2026-12-15', '2027-01-15', 1.40),
(2, 'Regular Season', '2027-01-16', '2027-05-31', 1.00),
(3, 'Off-Peak Season', '2026-06-01', '2026-08-31', 0.90),
(3, 'Regular Season', '2026-09-01', '2026-12-14', 1.00),
(3, 'Peak Season', '2026-12-15', '2027-01-15', 1.30),
(3, 'Regular Season', '2027-01-16', '2027-05-31', 1.00);
