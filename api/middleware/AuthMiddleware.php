<?php
require_once __DIR__ . '/../../includes/JWTHandler.php';

class AuthMiddleware {
    public static function authenticate() {
        $headers = apache_request_headers();
        
        if (!isset($headers['Authorization'])) {
            throw new Exception('No authentication token provided', 401);
        }
        
        $auth_header = $headers['Authorization'];
        if (strpos($auth_header, 'Bearer ') !== 0) {
            throw new Exception('Invalid authentication format', 401);
        }
        
        $token = substr($auth_header, 7);
        $payload = JWTHandler::validateToken($token);
        
        if (!$payload) {
            throw new Exception('Invalid or expired token', 401);
        }
        
        return $payload;
    }
    
    public static function requireAdmin() {
        $payload = self::authenticate();
        
        if (!isset($payload['is_admin']) || !$payload['is_admin']) {
            throw new Exception('Admin access required', 403);
        }
        
        return $payload;
    }
}
