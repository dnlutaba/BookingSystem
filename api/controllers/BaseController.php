<?php
require_once __DIR__ . '/../../includes/InputSanitizer.php';

abstract class BaseController {
    protected $db;

    public function __construct() {
        $this->db = Database::getInstance();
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
    
}
