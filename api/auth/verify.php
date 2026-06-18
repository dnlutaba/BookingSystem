<?php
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

    $payload = JWTHandler::validateToken($token);
    if ($payload === false) {
        throw new Exception('Invalid or expired token', 401);
    }

    $db = Database::getInstance();
    $stmt = $db->query(
        "SELECT id, first_name, last_name, email, is_admin FROM users WHERE id = ? AND status = 'active'",
        [$payload['user_id']]
    );
    $user = $stmt->fetch();

    if (!$user) {
        throw new Exception('User not found', 401);
    }

    // Return user data
    echo json_encode([
        'success' => true,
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

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
    exit();
}
