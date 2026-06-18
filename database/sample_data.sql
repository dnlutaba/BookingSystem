USE bookingsystempro;

-- Insert sample room data
INSERT INTO rooms (room_type, room_name, description, base_price, capacity, size_sqm) VALUES
('suite', 'Presidential Suite', 'Luxurious suite with panoramic mountain views', 15000.00, 4, 120),
('deluxe', 'Mountain View Deluxe', 'Spacious room with stunning views', 5500.00, 2, 45),
('standard', 'Comfort Room', 'Cozy and comfortable accommodation', 2800.00, 2, 30);

-- Insert sample room amenities
INSERT INTO room_amenities (room_id, amenity_name) VALUES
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

-- Insert sample seasonal prices
INSERT INTO seasonal_prices (room_id, season_name, start_date, end_date, price_multiplier) VALUES
(1, 'Peak Season', '2024-12-15', '2025-01-15', 1.50),
(1, 'Regular Season', '2025-01-16', '2025-05-31', 1.00),
(1, 'Off-Peak Season', '2025-06-01', '2025-08-31', 0.80),
(2, 'Peak Season', '2024-12-15', '2025-01-15', 1.40),
(2, 'Regular Season', '2025-01-16', '2025-05-31', 1.00),
(2, 'Off-Peak Season', '2025-06-01', '2025-08-31', 0.85),
(3, 'Peak Season', '2024-12-15', '2025-01-15', 1.30),
(3, 'Regular Season', '2025-01-16', '2025-05-31', 1.00),
(3, 'Off-Peak Season', '2025-06-01', '2025-08-31', 0.90);
