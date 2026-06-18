<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../../includes/Database.php';
require_once __DIR__ . '/../../includes/JWTHandler.php';
require_once __DIR__ . '/../../includes/ErrorHandler.php';

if (APP_DEBUG) {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
}

// Set error handler
set_error_handler('ErrorHandler::handleError');
set_exception_handler('ErrorHandler::handleException');

try {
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
    $required_fields = ['first_name', 'last_name', 'email', 'password'];
    foreach ($required_fields as $field) {
        if (empty($data[$field])) {
            throw new Exception("$field is required", 400);
        }
    }

    // Validate email format
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email format', 400);
    }

    // Validate password strength
    if (strlen($data['password']) < 8) {
        throw new Exception('Password must be at least 8 characters long', 400);
    }

    $db = Database::getInstance();

    // Pre-check for a friendly error message (best-effort, not the source of truth)
    $stmt = $db->query('SELECT id FROM users WHERE email = ?', [$data['email']]);
    if ($stmt->fetch()) {
        throw new Exception('Email already registered', 409);
    }

    $password_hash = password_hash($data['password'], PASSWORD_DEFAULT);

    // The users.email column has a unique constraint, which is the real
    // defense against a duplicate signup race between the check above and
    // this insert (e.g. two concurrent requests for the same email).
    try {
        $user_id = $db->insert('users', [
            'first_name' => $data['first_name'],
            'last_name' => $data['last_name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password_hash' => $password_hash
        ]);
    } catch (Exception $e) {
        if (stripos($e->getMessage(), 'duplicate key value violates unique constraint') !== false) {
            throw new Exception('Email already registered', 409);
        }
        throw new Exception('Failed to create account', 500);
    }

    $jwt = JWTHandler::generateToken($user_id, $data['email'], false);

    // Return success response
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful',
        'token' => $jwt,
        'user' => [
            'id' => $user_id,
            'email' => $data['email'],
            'name' => $data['first_name'] . ' ' . $data['last_name'],
            'is_admin' => false
        ]
    ]);

} catch (Exception $e) {
    $code = $e->getCode();
    http_response_code($code >= 400 && $code < 600 ? $code : 400);

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
    exit();
}
