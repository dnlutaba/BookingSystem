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

try {
    require_once __DIR__ . '/../../config.php';
    require_once __DIR__ . '/../../includes/Database.php';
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

    // Get database instance
    $db = Database::getInstance();
    $conn = $db->getConnection();

    // Get user by email
    $stmt = $conn->prepare('SELECT id, first_name, last_name, email, password_hash FROM users WHERE email = ? AND status = "active"');
    if (!$stmt) {
        throw new Exception('Database error', 500);
    }

    $stmt->bind_param('s', $data['email']);
    if (!$stmt->execute()) {
        throw new Exception('Database error', 500);
    }

    $result = $stmt->get_result();
    if ($result->num_rows === 0) {
        throw new Exception('Invalid email or password', 401);
    }

    $user = $result->fetch_assoc();

    // Verify password
    if (!password_verify($data['password'], $user['password_hash'])) {
        throw new Exception('Invalid email or password', 401);
    }

    // Update last login
    $stmt = $conn->prepare('UPDATE users SET last_login = NOW() WHERE id = ?');
    if ($stmt) {
        $stmt->bind_param('i', $user['id']);
        $stmt->execute();
    }

    // Generate JWT token
    $token_payload = [
        'user_id' => $user['id'],
        'email' => $user['email'],
        'name' => $user['first_name'] . ' ' . $user['last_name'],
        'exp' => time() + JWT_EXPIRY
    ];

    $header = [
        'typ' => 'JWT',
        'alg' => 'HS256'
    ];

    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($header)));
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($token_payload)));

    $signature = hash_hmac('sha256', 
        $base64UrlHeader . "." . $base64UrlPayload, 
        JWT_SECRET_KEY, 
        true
    );
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

    $jwt = $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;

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
            'name' => $user['first_name'] . ' ' . $user['last_name']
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
