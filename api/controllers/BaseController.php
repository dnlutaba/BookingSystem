<?php
require_once __DIR__ . '/../../includes/InputSanitizer.php';
require_once __DIR__ . '/../../includes/RateLimiter.php';
require_once __DIR__ . '/../../includes/RequestLogger.php';

abstract class BaseController {
    protected $db;
    protected $rate_limiter;
    protected $logger;
    
    public function __construct() {
        $this->db = Database::getInstance();
        $this->rate_limiter = new RateLimiter();
        $this->logger = RequestLogger::getInstance();
    }
    
    abstract public function list(array $params = []);
    abstract public function get(int $id);
    abstract public function create(array $data);
    abstract public function update(int $id, array $data);
    abstract public function delete(int $id);
    
    protected function validate($data, $rules) {
        // First sanitize the input
        $data = InputSanitizer::sanitizeArray($data, $rules);
        
        $errors = [];
        
        foreach ($rules as $field => $rule) {
            if (isset($rule['required']) && $rule['required'] && !isset($data[$field])) {
                $errors[$field] = "Field is required";
                continue;
            }
            
            if (!isset($data[$field])) {
                continue;
            }
            
            if (isset($rule['type'])) {
                switch ($rule['type']) {
                    case 'int':
                        if (!is_numeric($data[$field])) {
                            $errors[$field] = "Must be a number";
                        }
                        break;
                    case 'email':
                        if (!filter_var($data[$field], FILTER_VALIDATE_EMAIL)) {
                            $errors[$field] = "Must be a valid email";
                        }
                        break;
                    case 'date':
                        if (!strtotime($data[$field])) {
                            $errors[$field] = "Must be a valid date";
                        }
                        break;
                    case 'phone':
                        if (!preg_match('/^[0-9+\-\s()]+$/', $data[$field])) {
                            $errors[$field] = "Must be a valid phone number";
                        }
                        break;
                }
            }
            
            if (isset($rule['min']) && strlen($data[$field]) < $rule['min']) {
                $errors[$field] = "Must be at least {$rule['min']} characters";
            }
            
            if (isset($rule['max']) && strlen($data[$field]) > $rule['max']) {
                $errors[$field] = "Must be no more than {$rule['max']} characters";
            }
            
            if (isset($rule['pattern']) && !preg_match($rule['pattern'], $data[$field])) {
                $errors[$field] = $rule['pattern_message'] ?? "Invalid format";
            }
        }
        
        if (!empty($errors)) {
            throw new Exception(json_encode($errors), 400);
        }
        
        return $data;
    }
    
    protected function sanitizeQueryParams($params, $allowed_fields) {
        $sanitized = [];
        foreach ($allowed_fields as $field => $type) {
            if (isset($params[$field])) {
                switch ($type) {
                    case 'string':
                        $sanitized[$field] = InputSanitizer::sanitizeString($params[$field]);
                        break;
                    case 'int':
                        $sanitized[$field] = InputSanitizer::sanitizeInt($params[$field]);
                        break;
                    case 'float':
                        $sanitized[$field] = InputSanitizer::sanitizeFloat($params[$field]);
                        break;
                    case 'date':
                        $sanitized[$field] = InputSanitizer::sanitizeDate($params[$field]);
                        break;
                }
            }
        }
        return $sanitized;
    }
    
    protected function checkRateLimit($action = 'default') {
        $identifier = $this->getClientIdentifier();
        $result = $this->rate_limiter->checkLimit($identifier, $action);
        
        if (!$result['allowed']) {
            $reset_time = date('Y-m-d H:i:s', $result['reset']);
            throw new Exception("Rate limit exceeded. Try again after $reset_time", 429);
        }
        
        // Set rate limit headers
        header('X-RateLimit-Remaining: ' . $result['remaining']);
        header('X-RateLimit-Reset: ' . $result['reset']);
    }
    
    protected function logRequest($additional_data = []) {
        // Get authenticated user if available
        $user_id = null;
        if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            try {
                $token = substr($_SERVER['HTTP_AUTHORIZATION'], 7);
                $payload = JWTHandler::validateToken($token);
                if ($payload && isset($payload['user_id'])) {
                    $user_id = $payload['user_id'];
                }
            } catch (Exception $e) {
                // Token validation failed, continue without user_id
            }
        }
        
        $request_data = [
            'user_id' => $user_id,
            'request_body' => $_POST ?: json_decode(file_get_contents('php://input'), true),
        ];
        
        $this->logger->logRequest(array_merge($request_data, $additional_data));
    }
    
    private function getClientIdentifier() {
        // Combine IP and User Agent for better rate limiting
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $ua = $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
        return hash('sha256', $ip . $ua);
    }
}
