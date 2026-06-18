<?php
class JWTHandler {
    private static $algorithm = 'HS256';
    private static $issuer = 'Mountain Lodge API';

    private static function secretKey() {
        if (!defined('JWT_SECRET_KEY')) {
            require_once __DIR__ . '/../config.php';
        }
        return JWT_SECRET_KEY;
    }

    public static function generateToken($user_id, $email, $is_admin = false) {
        $header = json_encode([
            'typ' => 'JWT',
            'alg' => self::$algorithm
        ]);

        $payload = json_encode([
            'iss' => self::$issuer,
            'iat' => time(),
            'exp' => time() + JWT_EXPIRY,
            'user_id' => $user_id,
            'email' => $email,
            'is_admin' => $is_admin
        ]);

        $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
        $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));

        $signature = hash_hmac('sha256',
            $base64UrlHeader . "." . $base64UrlPayload,
            self::secretKey(),
            true
        );
        
        $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
        
        return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
    }
    
    public static function validateToken($token) {
        try {
            $tokenParts = explode('.', $token);
            if (count($tokenParts) != 3) {
                return false;
            }
            
            $header = base64_decode(str_replace(['-', '_'], ['+', '/'], $tokenParts[0]));
            $payload = base64_decode(str_replace(['-', '_'], ['+', '/'], $tokenParts[1]));
            $signatureProvided = $tokenParts[2];
            
            // Check signature
            $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
            $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
            $signature = hash_hmac('sha256',
                $base64UrlHeader . "." . $base64UrlPayload,
                self::secretKey(),
                true
            );
            $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

            if (!hash_equals($base64UrlSignature, $signatureProvided)) {
                return false;
            }
            
            $payload = json_decode($payload, true);
            
            // Check if token has expired
            if (isset($payload['exp']) && $payload['exp'] < time()) {
                return false;
            }
            
            return $payload;
            
        } catch (Exception $e) {
            return false;
        }
    }
}
