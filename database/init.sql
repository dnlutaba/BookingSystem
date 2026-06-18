-- Create database if not exists
DROP DATABASE IF EXISTS bookingsystempro;
CREATE DATABASE bookingsystempro;
USE bookingsystempro;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_type VARCHAR(50) NOT NULL,
    room_name VARCHAR(100) NOT NULL,
    description TEXT,
    base_price DECIMAL(10,2) NOT NULL,
    capacity INT NOT NULL,
    size_sqm INT,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Room amenities table
CREATE TABLE IF NOT EXISTS room_amenities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_id INT NOT NULL,
    amenity_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seasonal prices table
CREATE TABLE IF NOT EXISTS seasonal_prices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_id INT NOT NULL,
    season_name VARCHAR(50) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    price_multiplier DECIMAL(3,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    room_id INT,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    num_guests INT NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
    special_requests TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Contact messages table
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    subject VARCHAR(200),
    message TEXT NOT NULL,
    status ENUM('new', 'read', 'replied') DEFAULT 'new',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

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
