<?php
// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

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
    // Only allow GET requests
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        throw new Exception('Method not allowed', 405);
    }

    // Get Authorization header
    $headers = apache_request_headers();
    if (!isset($headers['Authorization'])) {
        throw new Exception('No token provided', 401);
    }

    // Extract token from Bearer string
    $auth = $headers['Authorization'];
    if (!preg_match('/Bearer\s+(.*)$/i', $auth, $matches)) {
        throw new Exception('Invalid token format', 401);
    }

    $token = $matches[1];
    if (!$token) {
        throw new Exception('No token provided', 401);
    }

    // Split token into parts
    $tokenParts = explode('.', $token);
    if (count($tokenParts) !== 3) {
        throw new Exception('Invalid token format', 401);
    }

    // Decode header and payload
    $header = json_decode(base64_decode(strtr($tokenParts[0], '-_', '+/')), true);
    $payload = json_decode(base64_decode(strtr($tokenParts[1], '-_', '+/')), true);

    // Verify token hasn't expired
    if (!isset($payload['exp']) || $payload['exp'] < time()) {
        throw new Exception('Token has expired', 401);
    }

    // Verify signature
    $signature = hash_hmac('sha256', 
        $tokenParts[0] . "." . $tokenParts[1], 
        JWT_SECRET_KEY, 
        true
    );
    $signatureFromToken = base64_decode(strtr($tokenParts[2], '-_', '+/'));

    if (!hash_equals($signature, $signatureFromToken)) {
        throw new Exception('Invalid token signature', 401);
    }

    // Get database instance
    $db = Database::getInstance();
    $conn = $db->getConnection();

    // Get user data
    $stmt = $conn->prepare('SELECT id, first_name, last_name, email FROM users WHERE id = ? AND status = "active"');
    if (!$stmt) {
        throw new Exception('Database error: ' . $conn->error, 500);
    }

    $stmt->bind_param('i', $payload['user_id']);
    if (!$stmt->execute()) {
        throw new Exception('Database error: ' . $stmt->error, 500);
    }

    $result = $stmt->get_result();
    if ($result->num_rows === 0) {
        throw new Exception('User not found', 401);
    }

    $user = $result->fetch_assoc();

    // Return user data
    echo json_encode([
        'success' => true,
        'user' => [
            'id' => $user['id'],
            'email' => $user['email'],
            'name' => $user['first_name'] . ' ' . $user['last_name']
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
