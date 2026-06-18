<?php
// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Log request details
error_log("Register API called with method: " . $_SERVER['REQUEST_METHOD']);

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
require_once __DIR__ . '/../../includes/ErrorHandler.php';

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
    error_log("Received data: " . $json);

    if (!$json) {
        throw new Exception('No data provided', 400);
    }

    $data = json_decode($json, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Invalid JSON data: ' . json_last_error_msg(), 400);
    }

    error_log("Decoded data: " . print_r($data, true));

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

    // Get database instance
    $db = Database::getInstance();
    $conn = $db->getConnection();

    // Check if email already exists
    $stmt = $conn->prepare('SELECT id FROM users WHERE email = ?');
    if (!$stmt) {
        throw new Exception('Database error: ' . $conn->error, 500);
    }

    $stmt->bind_param('s', $data['email']);
    if (!$stmt->execute()) {
        throw new Exception('Database error: ' . $stmt->error, 500);
    }

    $result = $stmt->get_result();
    if ($result->num_rows > 0) {
        throw new Exception('Email already registered', 409);
    }

    // Hash password
    $password_hash = password_hash($data['password'], PASSWORD_DEFAULT);

    // Insert user
    $stmt = $conn->prepare('INSERT INTO users (first_name, last_name, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, ?, NOW())');
    if (!$stmt) {
        throw new Exception('Database error: ' . $conn->error, 500);
    }

    $phone = isset($data['phone']) ? $data['phone'] : '';
    $stmt->bind_param('sssss', 
        $data['first_name'],
        $data['last_name'],
        $data['email'],
        $phone,
        $password_hash
    );

    if (!$stmt->execute()) {
        throw new Exception('Failed to create account: ' . $stmt->error, 500);
    }

    $user_id = $stmt->insert_id;

    // Generate JWT token
    $token_payload = [
        'user_id' => $user_id,
        'email' => $data['email'],
        'name' => $data['first_name'] . ' ' . $data['last_name'],
        'exp' => time() + JWT_EXPIRY
    ];

    $jwt = generateJWT($token_payload);

    // Return success response
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful',
        'token' => $jwt,
        'user' => [
            'id' => $user_id,
            'email' => $data['email'],
            'name' => $data['first_name'] . ' ' . $data['last_name']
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

function generateJWT($payload) {
    $header = [
        'typ' => 'JWT',
        'alg' => 'HS256'
    ];

    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($header)));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($payload)));

    $signature = hash_hmac('sha256', 
        $base64UrlHeader . "." . $base64UrlPayload, 
        JWT_SECRET_KEY, 
        true
    );
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}
