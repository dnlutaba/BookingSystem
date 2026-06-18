<?php
class RateLimiter {
    private $db;
    private $redis; // Optional: For better performance
    
    // Rate limit configurations
    private $limits = [
        'login' => ['requests' => 5, 'window' => 300], // 5 requests per 5 minutes
        'register' => ['requests' => 3, 'window' => 3600], // 3 requests per hour
        'contact' => ['requests' => 10, 'window' => 3600], // 10 requests per hour
        'booking' => ['requests' => 20, 'window' => 3600], // 20 requests per hour
        'default' => ['requests' => 60, 'window' => 60] // 60 requests per minute
    ];
    
    public function __construct() {
        $this->db = Database::getInstance();
        
        // Optional: Initialize Redis for better performance
        // if (class_exists('Redis')) {
        //     $this->redis = new Redis();
        //     $this->redis->connect('127.0.0.1', 6379);
        // }
    }
    
    public function checkLimit($identifier, $action = 'default') {
        $limit = $this->limits[$action] ?? $this->limits['default'];
        $key = $this->generateKey($identifier, $action);
        
        if ($this->redis) {
            return $this->checkLimitRedis($key, $limit);
        }
        
        return $this->checkLimitDatabase($key, $limit);
    }
    
    private function checkLimitDatabase($key, $limit) {
        $window_start = time() - $limit['window'];
        
        // Clean up old records
        $this->db->query(
            "DELETE FROM rate_limits WHERE timestamp < ?",
            [$window_start]
        );
        
        // Count requests in current window
        $stmt = $this->db->query(
            "SELECT COUNT(*) as count FROM rate_limits WHERE rate_key = ? AND timestamp > ?",
            [$key, $window_start]
        );
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($result['count'] >= $limit['requests']) {
            return [
                'allowed' => false,
                'remaining' => 0,
                'reset' => $window_start + $limit['window']
            ];
        }
        
        // Log new request
        $this->db->insert('rate_limits', [
            'rate_key' => $key,
            'timestamp' => time()
        ]);
        
        return [
            'allowed' => true,
            'remaining' => $limit['requests'] - $result['count'] - 1,
            'reset' => $window_start + $limit['window']
        ];
    }
    
    private function checkLimitRedis($key, $limit) {
        $current = time();
        $window_start = $current - $limit['window'];
        
        $this->redis->zRemRangeByScore($key, 0, $window_start);
        $current_count = $this->redis->zCard($key);
        
        if ($current_count >= $limit['requests']) {
            return [
                'allowed' => false,
                'remaining' => 0,
                'reset' => $window_start + $limit['window']
            ];
        }
        
        $this->redis->zAdd($key, $current, $current . '-' . uniqid());
        $this->redis->expire($key, $limit['window']);
        
        return [
            'allowed' => true,
            'remaining' => $limit['requests'] - $current_count - 1,
            'reset' => $window_start + $limit['window']
        ];
    }
    
    private function generateKey($identifier, $action) {
        return "rate_limit:{$action}:{$identifier}";
    }
}
