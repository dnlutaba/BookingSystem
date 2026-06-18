<?php
class RequestLogger {
    private $db;
    private $log_file;
    private static $instance = null;
    
    private function __construct() {
        $this->db = Database::getInstance();
        $this->log_file = __DIR__ . '/../logs/api_requests.log';
        
        // Create logs directory if it doesn't exist
        $log_dir = dirname($this->log_file);
        if (!file_exists($log_dir)) {
            mkdir($log_dir, 0755, true);
        }
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    public function logRequest($request_data = []) {
        $default_data = [
            'method' => $_SERVER['REQUEST_METHOD'] ?? 'UNKNOWN',
            'path' => $_SERVER['REQUEST_URI'] ?? 'UNKNOWN',
            'ip' => $this->getClientIP(),
            'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'UNKNOWN',
            'user_id' => null,
            'status_code' => http_response_code(),
            'request_time' => microtime(true),
            'request_body' => null,
            'response_body' => null,
            'error' => null
        ];
        
        $log_data = array_merge($default_data, $request_data);
        
        // Mask sensitive data
        $log_data = $this->maskSensitiveData($log_data);
        
        // Log to database
        $this->logToDatabase($log_data);
        
        // Log to file
        $this->logToFile($log_data);
        
        return true;
    }
    
    private function logToDatabase($data) {
        try {
            $this->db->insert('request_logs', [
                'method' => $data['method'],
                'path' => $data['path'],
                'ip_address' => $data['ip'],
                'user_agent' => $data['user_agent'],
                'user_id' => $data['user_id'],
                'status_code' => $data['status_code'],
                'request_time' => date('Y-m-d H:i:s', $data['request_time']),
                'request_body' => $data['request_body'] ? json_encode($data['request_body']) : null,
                'response_body' => $data['response_body'] ? json_encode($data['response_body']) : null,
                'error' => $data['error']
            ]);
        } catch (Exception $e) {
            // If database logging fails, ensure we still log to file
            $data['db_log_error'] = $e->getMessage();
            $this->logToFile($data);
        }
    }
    
    private function logToFile($data) {
        $log_entry = sprintf(
            "[%s] %s %s - IP: %s, User: %s, Status: %d, UA: %s%s\n",
            date('Y-m-d H:i:s', $data['request_time']),
            $data['method'],
            $data['path'],
            $data['ip'],
            $data['user_id'] ?? 'anonymous',
            $data['status_code'],
            $data['user_agent'],
            isset($data['error']) ? ", Error: {$data['error']}" : ""
        );
        
        file_put_contents($this->log_file, $log_entry, FILE_APPEND);
    }
    
    private function maskSensitiveData($data) {
        if (isset($data['request_body'])) {
            $sensitive_fields = ['password', 'token', 'credit_card', 'card_number'];
            foreach ($sensitive_fields as $field) {
                if (isset($data['request_body'][$field])) {
                    $data['request_body'][$field] = '***MASKED***';
                }
            }
        }
        return $data;
    }
    
    private function getClientIP() {
        $headers = [
            'HTTP_CLIENT_IP',
            'HTTP_X_FORWARDED_FOR',
            'HTTP_X_FORWARDED',
            'HTTP_X_CLUSTER_CLIENT_IP',
            'HTTP_FORWARDED_FOR',
            'HTTP_FORWARDED',
            'REMOTE_ADDR'
        ];
        
        foreach ($headers as $header) {
            if (isset($_SERVER[$header])) {
                $ip = trim(explode(',', $_SERVER[$header])[0]);
                if (filter_var($ip, FILTER_VALIDATE_IP)) {
                    return $ip;
                }
            }
        }
        
        return 'UNKNOWN';
    }
    
    public function getRequestLogs($filters = [], $limit = 100, $offset = 0) {
        $sql = "SELECT * FROM request_logs WHERE 1=1";
        $params = [];
        
        if (isset($filters['user_id'])) {
            $sql .= " AND user_id = ?";
            $params[] = $filters['user_id'];
        }
        
        if (isset($filters['status_code'])) {
            $sql .= " AND status_code = ?";
            $params[] = $filters['status_code'];
        }
        
        if (isset($filters['method'])) {
            $sql .= " AND method = ?";
            $params[] = $filters['method'];
        }
        
        if (isset($filters['path'])) {
            $sql .= " AND path LIKE ?";
            $params[] = "%{$filters['path']}%";
        }
        
        if (isset($filters['start_date'])) {
            $sql .= " AND request_time >= ?";
            $params[] = $filters['start_date'];
        }
        
        if (isset($filters['end_date'])) {
            $sql .= " AND request_time <= ?";
            $params[] = $filters['end_date'];
        }
        
        $sql .= " ORDER BY request_time DESC LIMIT ? OFFSET ?";
        $params[] = $limit;
        $params[] = $offset;
        
        $stmt = $this->db->query($sql, $params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
