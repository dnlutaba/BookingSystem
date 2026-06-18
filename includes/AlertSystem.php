<?php
class AlertSystem {
    private $db;
    private static $instance = null;
    private $email_handler;
    
    private $alert_thresholds = [
        'error_rate' => 10, // Alert if more than 10 errors in 5 minutes
        'rate_limit' => 20, // Alert if more than 20 rate limit violations in 5 minutes
        'response_time' => 2000, // Alert if average response time exceeds 2000ms
        'failed_logins' => 5, // Alert if 5 failed login attempts from same IP
        'disk_usage' => 90, // Alert if disk usage exceeds 90%
    ];
    
    private function __construct() {
        $this->db = Database::getInstance();
        // Initialize email handler (assuming it exists)
        // $this->email_handler = EmailHandler::getInstance();
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    public function checkAlerts() {
        $alerts = [];
        
        // Check error rate
        $errors = $this->checkErrorRate();
        if ($errors) $alerts[] = $errors;
        
        // Check rate limit violations
        $rate_limits = $this->checkRateLimitViolations();
        if ($rate_limits) $alerts[] = $rate_limits;
        
        // Check response time
        $response_time = $this->checkResponseTime();
        if ($response_time) $alerts[] = $response_time;
        
        // Check failed logins
        $failed_logins = $this->checkFailedLogins();
        if ($failed_logins) $alerts[] = $failed_logins;
        
        // Check disk usage
        $disk_usage = $this->checkDiskUsage();
        if ($disk_usage) $alerts[] = $disk_usage;
        
        // Log and notify if there are any alerts
        if (!empty($alerts)) {
            $this->logAlerts($alerts);
            $this->notifyAdmins($alerts);
        }
        
        return $alerts;
    }
    
    private function checkErrorRate() {
        $sql = "SELECT COUNT(*) as error_count 
                FROM request_logs 
                WHERE status_code >= 500 
                AND request_time >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)";
        
        $result = $this->db->query($sql)->fetch(PDO::FETCH_ASSOC);
        
        if ($result['error_count'] > $this->alert_thresholds['error_rate']) {
            return [
                'type' => 'error_rate',
                'severity' => 'high',
                'message' => "High error rate detected: {$result['error_count']} errors in last 5 minutes",
                'timestamp' => time()
            ];
        }
        
        return null;
    }
    
    private function checkRateLimitViolations() {
        $sql = "SELECT COUNT(*) as violation_count 
                FROM request_logs 
                WHERE status_code = 429 
                AND request_time >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)";
        
        $result = $this->db->query($sql)->fetch(PDO::FETCH_ASSOC);
        
        if ($result['violation_count'] > $this->alert_thresholds['rate_limit']) {
            return [
                'type' => 'rate_limit',
                'severity' => 'medium',
                'message' => "High rate of API limit violations: {$result['violation_count']} in last 5 minutes",
                'timestamp' => time()
            ];
        }
        
        return null;
    }
    
    private function checkResponseTime() {
        $sql = "SELECT AVG(TIMESTAMPDIFF(MICROSECOND, request_time, created_at)) as avg_time 
                FROM request_logs 
                WHERE request_time >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)";
        
        $result = $this->db->query($sql)->fetch(PDO::FETCH_ASSOC);
        $avg_time_ms = $result['avg_time'] / 1000; // Convert to milliseconds
        
        if ($avg_time_ms > $this->alert_thresholds['response_time']) {
            return [
                'type' => 'response_time',
                'severity' => 'medium',
                'message' => "Slow average response time: {$avg_time_ms}ms",
                'timestamp' => time()
            ];
        }
        
        return null;
    }
    
    private function checkFailedLogins() {
        $sql = "SELECT ip_address, COUNT(*) as attempt_count 
                FROM request_logs 
                WHERE path LIKE '%/login%' 
                AND status_code = 401
                AND request_time >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)
                GROUP BY ip_address
                HAVING attempt_count > ?";
        
        $stmt = $this->db->query($sql, [$this->alert_thresholds['failed_logins']]);
        $suspicious_ips = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        if (!empty($suspicious_ips)) {
            return [
                'type' => 'failed_logins',
                'severity' => 'high',
                'message' => "Multiple failed login attempts detected from " . 
                            count($suspicious_ips) . " IP(s)",
                'details' => $suspicious_ips,
                'timestamp' => time()
            ];
        }
        
        return null;
    }
    
    private function checkDiskUsage() {
        $total_space = disk_total_space(__DIR__);
        $free_space = disk_free_space(__DIR__);
        $used_percentage = round(($total_space - $free_space) / $total_space * 100, 2);
        
        if ($used_percentage > $this->alert_thresholds['disk_usage']) {
            return [
                'type' => 'disk_usage',
                'severity' => 'high',
                'message' => "High disk usage: {$used_percentage}% used",
                'timestamp' => time()
            ];
        }
        
        return null;
    }
    
    private function logAlerts($alerts) {
        foreach ($alerts as $alert) {
            $this->db->insert('system_alerts', [
                'type' => $alert['type'],
                'severity' => $alert['severity'],
                'message' => $alert['message'],
                'details' => isset($alert['details']) ? json_encode($alert['details']) : null,
                'created_at' => date('Y-m-d H:i:s', $alert['timestamp'])
            ]);
        }
    }
    
    private function notifyAdmins($alerts) {
        // Get admin email addresses
        $sql = "SELECT email FROM users WHERE is_admin = 1";
        $stmt = $this->db->query($sql);
        $admin_emails = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        if (empty($admin_emails)) return;
        
        // Prepare alert message
        $message = "System Alerts:\n\n";
        foreach ($alerts as $alert) {
            $message .= "Type: {$alert['type']}\n";
            $message .= "Severity: {$alert['severity']}\n";
            $message .= "Message: {$alert['message']}\n";
            if (isset($alert['details'])) {
                $message .= "Details: " . json_encode($alert['details']) . "\n";
            }
            $message .= "Time: " . date('Y-m-d H:i:s', $alert['timestamp']) . "\n\n";
        }
        
        // Send email to each admin
        foreach ($admin_emails as $email) {
            // Use your email handler to send the message
            // $this->email_handler->send($email, 'System Alerts', $message);
        }
    }
}
