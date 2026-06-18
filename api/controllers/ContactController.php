<?php
require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class ContactController extends BaseController {
    private $validation_rules = [
        'name' => ['required' => true, 'type' => 'string', 'max' => 100,
                  'pattern' => '/^[a-zA-Z\s\-\']+$/',
                  'pattern_message' => 'Name can only contain letters, spaces, hyphens and apostrophes'],
        'email' => ['required' => true, 'type' => 'email', 'max' => 100],
        'subject' => ['required' => true, 'type' => 'string', 'max' => 200,
                     'pattern' => '/^[a-zA-Z0-9\s\-\'\",.!?]+$/',
                     'pattern_message' => 'Subject contains invalid characters'],
        'message' => ['required' => true, 'type' => 'string', 'max' => 5000]
    ];
    
    private $allowed_query_params = [
        'status' => 'string',
        'search' => 'string',
        'start_date' => 'date',
        'end_date' => 'date',
        'sort' => 'string'
    ];
    
    public function list(array $params = []) {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        // Sanitize query parameters
        $params = $this->sanitizeQueryParams($params, $this->allowed_query_params);
        
        $sql = "SELECT * FROM contact_messages WHERE 1=1";
        
        $where_conditions = [];
        $query_params = [];
        
        // Filter by status
        if (!empty($params['status'])) {
            $where_conditions[] = "status = ?";
            $query_params[] = $params['status'];
        }
        
        // Filter by date range
        if (!empty($params['start_date'])) {
            $where_conditions[] = "created_at >= ?";
            $query_params[] = $params['start_date'];
        }
        if (!empty($params['end_date'])) {
            $where_conditions[] = "created_at <= ?";
            $query_params[] = $params['end_date'];
        }
        
        // Search in name, email, subject, or message
        if (!empty($params['search'])) {
            $search = "%{$params['search']}%";
            $where_conditions[] = "(name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)";
            array_push($query_params, $search, $search, $search, $search);
        }
        
        if (!empty($where_conditions)) {
            $sql .= " AND " . implode(" AND ", $where_conditions);
        }
        
        $sql .= " ORDER BY " . (!empty($params['sort']) ? $params['sort'] : 'created_at DESC');
        
        $stmt = $this->db->query($sql, $query_params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function get(int $id) {
        AuthMiddleware::requireAdmin();
        
        $sql = "SELECT * FROM contact_messages WHERE id = ?";
        $stmt = $this->db->query($sql, [$id]);
        $message = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$message) {
            throw new Exception("Message not found", 404);
        }
        
        // Mark message as read if it's new
        if ($message['status'] === 'new') {
            $this->db->update('contact_messages', 
                ['status' => 'read'], 
                'id = ?', 
                [$id]
            );
            $message['status'] = 'read';
        }
        
        return $message;
    }
    
    public function create(array $data) {
        $this->validate($data, $this->validation_rules);
        
        $message_data = [
            'name' => $data['name'],
            'email' => $data['email'],
            'subject' => $data['subject'],
            'message' => $data['message'],
            'status' => 'new'
        ];
        
        $stmt = $this->db->insert('contact_messages', $message_data);
        $message_id = $this->db->getConnection()->lastInsertId();
        
        // Send email notification to admin
        $this->sendAdminNotification($message_data);
        
        return [
            'message' => 'Thank you for your message. We will get back to you soon.',
            'id' => $message_id
        ];
    }
    
    public function update(int $id, array $data) {
        AuthMiddleware::requireAdmin();
        
        if (!isset($data['status'])) {
            throw new Exception("Status is required", 400);
        }
        
        if (!in_array($data['status'], ['new', 'read', 'replied'])) {
            throw new Exception("Invalid status", 400);
        }
        
        $this->db->update('contact_messages', 
            ['status' => $data['status']], 
            'id = ?', 
            [$id]
        );
        
        return $this->get($id);
    }
    
    public function delete(int $id) {
        AuthMiddleware::requireAdmin();
        
        // Check if message exists
        $this->get($id);
        
        $this->db->delete('contact_messages', 'id = ?', [$id]);
        return ['message' => 'Message deleted successfully'];
    }
    
    private function sendAdminNotification($message_data) {
        // Implementation depends on your email service
        // This is just a placeholder
        $to = 'admin@mountainlodge.com';
        $subject = 'New Contact Form Submission: ' . $message_data['subject'];
        $body = "Name: {$message_data['name']}\n";
        $body .= "Email: {$message_data['email']}\n\n";
        $body .= "Message:\n{$message_data['message']}";
        
        // Send email using your preferred method
        // mail($to, $subject, $body);
    }
    
    private function sanitizeQueryParams(array $params, array $allowed_params) {
        $sanitized_params = [];
        
        foreach ($allowed_params as $param => $type) {
            if (isset($params[$param])) {
                switch ($type) {
                    case 'string':
                        $sanitized_params[$param] = filter_var($params[$param], FILTER_SANITIZE_STRING);
                        break;
                    case 'date':
                        $sanitized_params[$param] = filter_var($params[$param], FILTER_SANITIZE_STRING);
                        break;
                }
            }
        }
        
        return $sanitized_params;
    }
}
