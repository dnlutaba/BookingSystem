<?php
// Load environment variables
$envFile = __DIR__ . '/.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos($line, '=') !== false && strpos($line, '#') !== 0) {
            list($key, $value) = explode('=', $line, 2);
            $_ENV[trim($key)] = trim($value);
            putenv(sprintf('%s=%s', trim($key), trim($value)));
        }
    }
}

// Database configuration
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'bookingsystempro');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');

// Email configuration
define('SMTP_HOST', getenv('SMTP_HOST') ?: 'smtp.gmail.com');
define('SMTP_PORT', getenv('SMTP_PORT') ?: 587);
define('SMTP_USER', getenv('SMTP_USER') ?: '');
define('SMTP_PASS', getenv('SMTP_PASS') ?: '');

// Application settings
define('APP_NAME', getenv('APP_NAME') ?: 'Mountain Lodge');
define('APP_URL', getenv('APP_URL') ?: 'http://localhost/BookingSystem');
define('APP_DEBUG', getenv('APP_DEBUG') ?: true);

// Session configuration
define('SESSION_LIFETIME', getenv('SESSION_LIFETIME') ?: 120);
define('SESSION_SECURE', getenv('SESSION_SECURE') ?: false);

// JWT configuration
define('JWT_SECRET_KEY', getenv('JWT_SECRET_KEY') ?: 'your-256-bit-secret');
define('JWT_EXPIRY', getenv('JWT_EXPIRY') ?: 7 * 24 * 60 * 60); // 7 days in seconds

// Error reporting
if (APP_DEBUG) {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
} else {
    error_reporting(0);
    ini_set('display_errors', 0);
}

// Set default timezone
date_default_timezone_set('Africa/Lusaka');

// Start session with secure settings
ini_set('session.cookie_httponly', 1);
ini_set('session.use_only_cookies', 1);
ini_set('session.cookie_secure', SESSION_SECURE);
session_start();

// Create database connection
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Check connection
if ($conn->connect_error) {
    if (APP_DEBUG) {
        throw new Exception("Connection failed: " . $conn->connect_error);
    } else {
        throw new Exception("Database connection failed");
    }
}
