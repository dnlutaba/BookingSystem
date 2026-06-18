<?php
class InputSanitizer {
    /**
     * Sanitize a string input
     */
    public static function sanitizeString($input) {
        if (is_string($input)) {
            // Remove HTML and PHP tags
            $input = strip_tags($input);
            // Convert special characters to HTML entities
            $input = htmlspecialchars($input, ENT_QUOTES, 'UTF-8');
            // Remove any null bytes
            $input = str_replace(chr(0), '', $input);
            return $input;
        }
        return '';
    }
    
    /**
     * Sanitize an email address
     */
    public static function sanitizeEmail($email) {
        $email = self::sanitizeString($email);
        return filter_var($email, FILTER_SANITIZE_EMAIL);
    }
    
    /**
     * Sanitize a phone number
     */
    public static function sanitizePhone($phone) {
        // Remove everything except digits and plus sign
        return preg_replace('/[^0-9+]/', '', $phone);
    }
    
    /**
     * Sanitize an integer
     */
    public static function sanitizeInt($input) {
        return filter_var($input, FILTER_SANITIZE_NUMBER_INT);
    }
    
    /**
     * Sanitize a float/decimal number
     */
    public static function sanitizeFloat($input) {
        return filter_var($input, FILTER_SANITIZE_NUMBER_FLOAT, FILTER_FLAG_ALLOW_FRACTION);
    }
    
    /**
     * Sanitize a date string
     */
    public static function sanitizeDate($date) {
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            return $date;
        }
        return null;
    }
    
    /**
     * Sanitize an array of inputs based on their types
     */
    public static function sanitizeArray($data, $rules) {
        $sanitized = [];
        foreach ($rules as $field => $rule) {
            if (!isset($data[$field])) {
                continue;
            }
            
            switch ($rule['type']) {
                case 'string':
                    $sanitized[$field] = self::sanitizeString($data[$field]);
                    break;
                case 'email':
                    $sanitized[$field] = self::sanitizeEmail($data[$field]);
                    break;
                case 'phone':
                    $sanitized[$field] = self::sanitizePhone($data[$field]);
                    break;
                case 'int':
                    $sanitized[$field] = self::sanitizeInt($data[$field]);
                    break;
                case 'float':
                    $sanitized[$field] = self::sanitizeFloat($data[$field]);
                    break;
                case 'date':
                    $sanitized[$field] = self::sanitizeDate($data[$field]);
                    break;
                case 'array':
                    if (is_array($data[$field])) {
                        $sanitized[$field] = array_map(function($item) {
                            return self::sanitizeString($item);
                        }, $data[$field]);
                    }
                    break;
            }
        }
        return $sanitized;
    }
}
