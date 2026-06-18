<?php
require_once __DIR__ . '/BaseController.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class UsersController extends BaseController {
    private $validation_rules = [
        'first_name' => ['required' => true, 'type' => 'string', 'max' => 50,
                        'pattern' => '/^[a-zA-Z\s\-\']+$/',
                        'pattern_message' => 'First name can only contain letters, spaces, hyphens and apostrophes'],
        'last_name' => ['required' => true, 'type' => 'string', 'max' => 50,
                       'pattern' => '/^[a-zA-Z\s\-\']+$/',
                       'pattern_message' => 'Last name can only contain letters, spaces, hyphens and apostrophes'],
        'email' => ['required' => true, 'type' => 'email', 'max' => 100],
        'password' => ['required' => true, 'type' => 'string', 'min' => 8,
                      'pattern' => '/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/',
                      'pattern_message' => 'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character'],
        'phone' => ['type' => 'phone', 'max' => 20]
    ];
    
    private $allowed_query_params = [
        'search' => 'string',
        'sort' => 'string'
    ];

    private $sort_options = [
        'name_asc' => 'first_name ASC, last_name ASC',
        'name_desc' => 'first_name DESC, last_name DESC',
        'email_asc' => 'email ASC',
        'email_desc' => 'email DESC',
        'created_asc' => 'created_at ASC',
        'created_desc' => 'created_at DESC',
    ];

    public function list(array $params = []) {
        // Require admin access
        AuthMiddleware::requireAdmin();
        
        // Sanitize query parameters
        $params = $this->sanitizeQueryParams($params, $this->allowed_query_params);
        
        $sql = "SELECT id, first_name, last_name, email, phone, created_at 
                FROM users WHERE 1=1";
        
        $where_conditions = [];
        $query_params = [];
        
        if (!empty($params['search'])) {
            $search = "%{$params['search']}%";
            $where_conditions[] = "(first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)";
            array_push($query_params, $search, $search, $search);
        }
        
        if (!empty($where_conditions)) {
            $sql .= " AND " . implode(" AND ", $where_conditions);
        }
        
        $sql .= " ORDER BY " . ($this->sort_options[$params['sort'] ?? ''] ?? 'created_at DESC');
        
        $stmt = $this->db->query($sql, $query_params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function get(int $id) {
        $auth = AuthMiddleware::authenticate();
        
        // Users can only view their own profile unless they're admin
        if (!$auth['is_admin'] && $auth['user_id'] !== $id) {
            throw new Exception("Access denied", 403);
        }
        
        $sql = "SELECT id, first_name, last_name, email, phone, created_at 
                FROM users WHERE id = ?";
                
        $stmt = $this->db->query($sql, [$id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$user) {
            throw new Exception("User not found", 404);
        }
        
        return $user;
    }
    
    public function create(array $data) {
        $this->validate($data, $this->validation_rules);
        
        // Check if email already exists
        $stmt = $this->db->query("SELECT id FROM users WHERE email = ?", [$data['email']]);
        if ($stmt->fetch()) {
            throw new Exception("Email already registered", 400);
        }
        
        // Hash password
        $data['password_hash'] = password_hash($data['password'], PASSWORD_DEFAULT);
        unset($data['password']);
        
        $user_id = $this->db->insert('users', $data);

        return $this->get($user_id);
    }
    
    public function update(int $id, array $data) {
        $auth = AuthMiddleware::authenticate();
        
        // Users can only update their own profile unless they're admin
        if (!$auth['is_admin'] && $auth['user_id'] !== $id) {
            throw new Exception("Access denied", 403);
        }
        
        // Remove password from validation rules if not updating
        if (!isset($data['password'])) {
            unset($this->validation_rules['password']);
        }
        
        $this->validate($data, array_map(function($rule) {
            $rule['required'] = false;
            return $rule;
        }, $this->validation_rules));
        
        // Check if email is being changed and already exists
        if (isset($data['email'])) {
            $stmt = $this->db->query(
                "SELECT id FROM users WHERE email = ? AND id != ?",
                [$data['email'], $id]
            );
            if ($stmt->fetch()) {
                throw new Exception("Email already registered", 400);
            }
        }
        
        // Hash new password if provided
        if (isset($data['password'])) {
            $data['password_hash'] = password_hash($data['password'], PASSWORD_DEFAULT);
            unset($data['password']);
        }
        
        $this->db->update('users', $data, 'id = ?', [$id]);
        return $this->get($id);
    }
    
    public function delete(int $id) {
        AuthMiddleware::requireAdmin();
        
        // Check if user exists
        $this->get($id);
        
        // Delete user
        $this->db->delete('users', 'id = ?', [$id]);
        return ['message' => 'User deleted successfully'];
    }
    
}
