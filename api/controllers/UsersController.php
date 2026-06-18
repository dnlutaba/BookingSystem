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
        
        $sql .= " ORDER BY " . (!empty($params['sort']) ? $params['sort'] : 'created_at DESC');
        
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
        
        $stmt = $this->db->insert('users', $data);
        $user_id = $this->db->getConnection()->lastInsertId();
        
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
    
    public function login(array $data) {
        if (!isset($data['email']) || !isset($data['password'])) {
            throw new Exception("Email and password required", 400);
        }
        
        $sql = "SELECT id, email, password_hash, first_name, last_name 
                FROM users WHERE email = ?";
        
        $stmt = $this->db->query($sql, [$data['email']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$user || !password_verify($data['password'], $user['password_hash'])) {
            throw new Exception("Invalid email or password", 401);
        }
        
        // Generate JWT token
        $token = JWTHandler::generateToken(
            $user['id'],
            $user['email'],
            false // Set is_admin based on your requirements
        );
        
        return [
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'email' => $user['email'],
                'first_name' => $user['first_name'],
                'last_name' => $user['last_name']
            ]
        ];
    }
    
    private function sanitizeQueryParams(array $params, array $allowed_params) {
        $sanitized_params = [];
        
        foreach ($allowed_params as $param => $type) {
            if (isset($params[$param])) {
                switch ($type) {
                    case 'string':
                        $sanitized_params[$param] = filter_var($params[$param], FILTER_SANITIZE_STRING);
                        break;
                    case 'int':
                        $sanitized_params[$param] = filter_var($params[$param], FILTER_SANITIZE_NUMBER_INT);
                        break;
                    default:
                        throw new Exception("Unsupported parameter type: $type", 500);
                }
            }
        }
        
        return $sanitized_params;
    }
}
