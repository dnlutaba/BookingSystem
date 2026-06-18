<?php
// Start output buffering to prevent any unwanted output
ob_start();

// Disable error reporting for production
error_reporting(0);
ini_set('display_errors', 0);

// Set headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Clear any previous output
ob_clean();

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

try {
    require_once __DIR__ . '/../../config.php';
    require_once __DIR__ . '/../../includes/Database.php';
    require_once __DIR__ . '/../../includes/JWTHandler.php';
    require_once __DIR__ . '/../../includes/ErrorHandler.php';

    // Set error handler
    set_error_handler('ErrorHandler::handleError');
    set_exception_handler('ErrorHandler::handleException');

    // Only allow POST requests
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Method not allowed', 405);
    }

    // Get JSON input
    $json = file_get_contents('php://input');
    if (!$json) {
        throw new Exception('No data provided', 400);
    }

    $data = json_decode($json, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Invalid JSON data: ' . json_last_error_msg(), 400);
    }

    // Validate required fields
    if (empty($data['email'])) {
        throw new Exception('Email is required', 400);
    }
    if (empty($data['password'])) {
        throw new Exception('Password is required', 400);
    }

    // Validate email format
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email format', 400);
    }

    $db = Database::getInstance();

    // Get user by email
    $stmt = $db->query(
        'SELECT id, first_name, last_name, email, password_hash, is_admin, failed_login_attempts, locked_until
         FROM users WHERE email = ? AND status = \'active\'',
        [$data['email']]
    );
    $user = $stmt->fetch();

    // Use the same generic message for "no such user" and "wrong password"
    // so the endpoint never reveals which emails are registered.
    if (!$user) {
        throw new Exception('Invalid email or password', 401);
    }

    if ($user['locked_until'] !== null && strtotime($user['locked_until']) > time()) {
        throw new Exception('Account temporarily locked due to too many failed login attempts. Try again later.', 423);
    }

    if (!password_verify($data['password'], $user['password_hash'])) {
        $attempts = $user['failed_login_attempts'] + 1;

        if ($attempts >= MAX_FAILED_ATTEMPTS) {
            $db->query(
                "UPDATE users SET failed_login_attempts = ?, locked_until = now() + interval '" . LOCKOUT_MINUTES . " minutes' WHERE id = ?",
                [$attempts, $user['id']]
            );
            throw new Exception('Account temporarily locked due to too many failed login attempts. Try again later.', 423);
        }

        $db->query('UPDATE users SET failed_login_attempts = ? WHERE id = ?', [$attempts, $user['id']]);
        throw new Exception('Invalid email or password', 401);
    }

    // Successful login: reset lockout state and record last_login
    $db->query(
        'UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login = now() WHERE id = ?',
        [$user['id']]
    );

    $jwt = JWTHandler::generateToken($user['id'], $user['email'], (bool) $user['is_admin']);

    // Clear any previous output
    ob_clean();

    // Return success response
    echo json_encode([
        'success' => true,
        'message' => 'Login successful',
        'token' => $jwt,
        'user' => [
            'id' => $user['id'],
            'email' => $user['email'],
            'name' => $user['first_name'] . ' ' . $user['last_name'],
            'is_admin' => (bool) $user['is_admin']
        ]
    ]);

} catch (Exception $e) {
    $code = $e->getCode();
    http_response_code($code >= 400 && $code < 600 ? $code : 400);

    // Clear any previous output
    ob_clean();

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}

// End output buffering and send response
ob_end_flush();
