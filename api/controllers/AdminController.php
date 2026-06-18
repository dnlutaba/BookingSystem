<?php
require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../includes/DataExporter.php';
require_once __DIR__ . '/../../includes/SystemBackup.php';

class AdminController extends BaseController {
    private $exporter;
    private $backup;
    
    public function __construct() {
        parent::__construct();
        $this->exporter = DataExporter::getInstance();
        $this->backup = SystemBackup::getInstance();
    }
    
    public function getLogs(array $params = []) {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        // Validate and sanitize parameters
        $allowed_params = [
            'user_id' => 'int',
            'status_code' => 'int',
            'method' => 'string',
            'path' => 'string',
            'start_date' => 'date',
            'end_date' => 'date',
            'limit' => 'int',
            'offset' => 'int'
        ];
        
        $params = $this->sanitizeQueryParams($params, $allowed_params);
        
        // Set defaults
        $limit = isset($params['limit']) ? min(100, (int)$params['limit']) : 50;
        $offset = isset($params['offset']) ? (int)$params['offset'] : 0;
        
        // Get logs
        $logs = $this->logger->getRequestLogs($params, $limit, $offset);
        
        // Get total count for pagination
        $total = $this->db->query(
            "SELECT COUNT(*) as count FROM request_logs WHERE 1=1"
        )->fetch(PDO::FETCH_ASSOC)['count'];
        
        return [
            'data' => $logs,
            'pagination' => [
                'total' => (int)$total,
                'limit' => $limit,
                'offset' => $offset
            ]
        ];
    }
    
    public function getErrorLogs(array $params = []) {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        // Add error filter to params
        $params['status_code'] = 500;
        
        return $this->getLogs($params);
    }
    
    public function getRateLimits(array $params = []) {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        $sql = "SELECT rate_key, COUNT(*) as request_count, 
                MIN(timestamp) as first_request,
                MAX(timestamp) as last_request
                FROM rate_limits
                WHERE timestamp > ?
                GROUP BY rate_key
                HAVING request_count > ?
                ORDER BY request_count DESC
                LIMIT 100";
        
        $window = isset($params['window']) ? (int)$params['window'] : 3600; // Default 1 hour
        $min_requests = isset($params['min_requests']) ? (int)$params['min_requests'] : 10;
        
        $stmt = $this->db->query($sql, [
            time() - $window,
            $min_requests
        ]);
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function getSystemStats() {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        // Get request statistics
        $stats = [
            'total_requests' => $this->db->query(
                "SELECT COUNT(*) as count FROM request_logs"
            )->fetch(PDO::FETCH_ASSOC)['count'],
            
            'errors_today' => $this->db->query(
                "SELECT COUNT(*) as count FROM request_logs 
                WHERE status_code >= 500 
                AND request_time >= CURDATE()"
            )->fetch(PDO::FETCH_ASSOC)['count'],
            
            'unique_users_today' => $this->db->query(
                "SELECT COUNT(DISTINCT user_id) as count FROM request_logs 
                WHERE user_id IS NOT NULL 
                AND request_time >= CURDATE()"
            )->fetch(PDO::FETCH_ASSOC)['count'],
            
            'rate_limits_today' => $this->db->query(
                "SELECT COUNT(*) as count FROM request_logs 
                WHERE status_code = 429 
                AND request_time >= CURDATE()"
            )->fetch(PDO::FETCH_ASSOC)['count'],
            
            'average_response_time' => $this->db->query(
                "SELECT AVG(TIMESTAMPDIFF(MICROSECOND, request_time, created_at)) as avg_time 
                FROM request_logs 
                WHERE request_time >= DATE_SUB(NOW(), INTERVAL 1 HOUR)"
            )->fetch(PDO::FETCH_ASSOC)['avg_time'],
            
            'requests_per_endpoint' => $this->db->query(
                "SELECT path, COUNT(*) as count 
                FROM request_logs 
                WHERE request_time >= CURDATE() 
                GROUP BY path 
                ORDER BY count DESC 
                LIMIT 10"
            )->fetchAll(PDO::FETCH_ASSOC),
            
            'disk_usage' => [
                'total' => disk_total_space('/'),
                'free' => disk_free_space('/'),
                'used_percent' => round((1 - disk_free_space('/') / disk_total_space('/')) * 100, 2)
            ],
            
            'database_size' => $this->db->query(
                "SELECT SUM(data_length + index_length) as size 
                FROM information_schema.tables 
                WHERE table_schema = DATABASE()"
            )->fetch(PDO::FETCH_ASSOC)['size']
        ];
        
        return $stats;
    }

    public function exportData(array $params) {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        // Validate parameters
        $type = $params['type'] ?? 'logs';
        $format = $params['format'] ?? 'csv';
        
        // Validate export type
        if (!in_array($type, ['logs', 'users', 'bookings'])) {
            throw new Exception('Invalid export type');
        }
        
        // Validate export format
        if (!in_array($format, ['csv', 'excel', 'pdf'])) {
            throw new Exception('Invalid export format');
        }
        
        // Export data based on type
        switch ($type) {
            case 'logs':
                $this->exporter->exportLogs($format, $params);
                break;
            case 'users':
                $this->exporter->exportUsers($format, $params);
                break;
            case 'bookings':
                $this->exporter->exportBookings($format, $params);
                break;
        }
    }
    
    public function createBackup() {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        return $this->backup->createFullBackup();
    }
    
    public function restoreBackup(array $params) {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        if (!isset($params['backup_file'])) {
            throw new Exception('Backup file not specified');
        }
        
        return $this->backup->restoreFromBackup($params['backup_file']);
    }
    
    public function getBackups() {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        return $this->backup->getBackupsList();
    }
    
    public function deleteBackup(array $params) {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        if (!isset($params['backup_file'])) {
            throw new Exception('Backup file not specified');
        }
        
        $backup_file = $params['backup_file'];
        $backup_path = dirname(dirname(__DIR__)) . '/backups/' . $backup_file;
        
        if (!file_exists($backup_path)) {
            throw new Exception('Backup file not found');
        }
        
        unlink($backup_path);
        
        return [
            'success' => true,
            'message' => 'Backup deleted successfully'
        ];
    }
}
