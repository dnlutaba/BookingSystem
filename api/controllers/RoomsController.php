<?php
require_once __DIR__ . '/BaseController.php';

class RoomsController extends BaseController {
    private $validation_rules = [
        'room_type' => ['required' => true, 'type' => 'string', 'max' => 50, 
                       'pattern' => '/^[a-zA-Z0-9\s\-]+$/',
                       'pattern_message' => 'Room type can only contain letters, numbers, spaces and hyphens'],
        'room_name' => ['required' => true, 'type' => 'string', 'max' => 100],
        'description' => ['required' => true, 'type' => 'string'],
        'base_price' => ['required' => true, 'type' => 'float'],
        'capacity' => ['required' => true, 'type' => 'int'],
        'size_sqm' => ['type' => 'int'],
        'image_url' => ['type' => 'string', 'max' => 255, 
                       'pattern' => '/^[a-zA-Z0-9\/_\-\.]+$/',
                       'pattern_message' => 'Invalid image URL format']
    ];
    
    private $allowed_query_params = [
        'type' => 'string',
        'capacity' => 'int',
        'min_price' => 'float',
        'max_price' => 'float',
        'sort' => 'string'
    ];
    
    public function list(array $params = []) {
        // Sanitize query parameters
        $params = $this->sanitizeQueryParams($params, $this->allowed_query_params);
        
        $sql = "SELECT r.*, 
                GROUP_CONCAT(DISTINCT ra.amenity_name) as amenities,
                GROUP_CONCAT(DISTINCT CONCAT(sp.season_name, ':', sp.price_multiplier)) as seasonal_prices
                FROM rooms r
                LEFT JOIN room_amenities ra ON r.id = ra.room_id
                LEFT JOIN seasonal_prices sp ON r.id = sp.room_id
                WHERE r.is_active = 1";
        
        $where_conditions = [];
        $query_params = [];
        
        // Filter by room type
        if (!empty($params['type'])) {
            $where_conditions[] = "r.room_type = ?";
            $query_params[] = $params['type'];
        }
        
        // Filter by capacity
        if (!empty($params['capacity'])) {
            $where_conditions[] = "r.capacity >= ?";
            $query_params[] = $params['capacity'];
        }
        
        // Filter by price range
        if (!empty($params['min_price'])) {
            $where_conditions[] = "r.base_price >= ?";
            $query_params[] = $params['min_price'];
        }
        if (!empty($params['max_price'])) {
            $where_conditions[] = "r.base_price <= ?";
            $query_params[] = $params['max_price'];
        }
        
        if (!empty($where_conditions)) {
            $sql .= " AND " . implode(" AND ", $where_conditions);
        }
        
        $sql .= " GROUP BY r.id";
        
        // Add sorting
        $sql .= " ORDER BY " . (!empty($params['sort']) ? $params['sort'] : 'r.base_price ASC');
        
        $stmt = $this->db->query($sql, $query_params);
        $rooms = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Process the results
        foreach ($rooms as &$room) {
            $room['amenities'] = $room['amenities'] ? explode(',', $room['amenities']) : [];
            
            // Process seasonal prices
            $seasonal_prices = [];
            if ($room['seasonal_prices']) {
                foreach (explode(',', $room['seasonal_prices']) as $sp) {
                    list($season, $multiplier) = explode(':', $sp);
                    $seasonal_prices[$season] = floatval($multiplier);
                }
            }
            $room['seasonal_prices'] = $seasonal_prices;
        }
        
        return $rooms;
    }
    
    public function get(int $id) {
        $sql = "SELECT r.*, 
                GROUP_CONCAT(DISTINCT ra.amenity_name) as amenities,
                GROUP_CONCAT(DISTINCT CONCAT(sp.season_name, ':', sp.price_multiplier)) as seasonal_prices
                FROM rooms r
                LEFT JOIN room_amenities ra ON r.id = ra.room_id
                LEFT JOIN seasonal_prices sp ON r.id = sp.room_id
                WHERE r.id = ? AND r.is_active = 1
                GROUP BY r.id";
                
        $stmt = $this->db->query($sql, [$id]);
        $room = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$room) {
            throw new Exception("Room not found", 404);
        }
        
        // Process amenities and seasonal prices
        $room['amenities'] = $room['amenities'] ? explode(',', $room['amenities']) : [];
        
        $seasonal_prices = [];
        if ($room['seasonal_prices']) {
            foreach (explode(',', $room['seasonal_prices']) as $sp) {
                list($season, $multiplier) = explode(':', $sp);
                $seasonal_prices[$season] = floatval($multiplier);
            }
        }
        $room['seasonal_prices'] = $seasonal_prices;
        
        return $room;
    }
    
    public function create(array $data) {
        $this->validate($data, $this->validation_rules);
        
        try {
            $this->db->getConnection()->beginTransaction();
            
            // Insert room
            $room_data = array_intersect_key($data, array_flip([
                'room_type', 'room_name', 'description', 'base_price',
                'capacity', 'size_sqm', 'image_url'
            ]));
            
            $stmt = $this->db->insert('rooms', $room_data);
            $room_id = $this->db->getConnection()->lastInsertId();
            
            // Insert amenities
            if (!empty($data['amenities'])) {
                foreach ($data['amenities'] as $amenity) {
                    $this->db->insert('room_amenities', [
                        'room_id' => $room_id,
                        'amenity_name' => $amenity
                    ]);
                }
            }
            
            // Insert seasonal prices
            if (!empty($data['seasonal_prices'])) {
                foreach ($data['seasonal_prices'] as $season) {
                    $this->db->insert('seasonal_prices', [
                        'room_id' => $room_id,
                        'season_name' => $season['name'],
                        'start_date' => $season['start_date'],
                        'end_date' => $season['end_date'],
                        'price_multiplier' => $season['multiplier']
                    ]);
                }
            }
            
            $this->db->getConnection()->commit();
            return $this->get($room_id);
            
        } catch (Exception $e) {
            $this->db->getConnection()->rollBack();
            throw $e;
        }
    }
    
    public function update(int $id, array $data) {
        // Validate room exists
        $this->get($id);
        
        $this->validate($data, array_map(function($rule) {
            $rule['required'] = false;
            return $rule;
        }, $this->validation_rules));
        
        try {
            $this->db->getConnection()->beginTransaction();
            
            // Update room
            $room_data = array_intersect_key($data, array_flip([
                'room_type', 'room_name', 'description', 'base_price',
                'capacity', 'size_sqm', 'image_url'
            ]));
            
            if (!empty($room_data)) {
                $this->db->update('rooms', $room_data, 'id = ?', [$id]);
            }
            
            // Update amenities
            if (isset($data['amenities'])) {
                $this->db->delete('room_amenities', 'room_id = ?', [$id]);
                foreach ($data['amenities'] as $amenity) {
                    $this->db->insert('room_amenities', [
                        'room_id' => $id,
                        'amenity_name' => $amenity
                    ]);
                }
            }
            
            // Update seasonal prices
            if (isset($data['seasonal_prices'])) {
                $this->db->delete('seasonal_prices', 'room_id = ?', [$id]);
                foreach ($data['seasonal_prices'] as $season) {
                    $this->db->insert('seasonal_prices', [
                        'room_id' => $id,
                        'season_name' => $season['name'],
                        'start_date' => $season['start_date'],
                        'end_date' => $season['end_date'],
                        'price_multiplier' => $season['multiplier']
                    ]);
                }
            }
            
            $this->db->getConnection()->commit();
            return $this->get($id);
            
        } catch (Exception $e) {
            $this->db->getConnection()->rollBack();
            throw $e;
        }
    }
    
    public function delete(int $id) {
        // Soft delete - just mark as inactive
        $this->db->update('rooms', ['is_active' => 0], 'id = ?', [$id]);
        return ['message' => 'Room deleted successfully'];
    }
    
    private function sanitizeQueryParams(array $params, array $allowed_params) {
        $sanitized_params = [];
        
        foreach ($allowed_params as $param => $type) {
            if (isset($params[$param])) {
                switch ($type) {
                    case 'int':
                        $sanitized_params[$param] = intval($params[$param]);
                        break;
                    case 'float':
                        $sanitized_params[$param] = floatval($params[$param]);
                        break;
                    case 'string':
                        $sanitized_params[$param] = trim($params[$param]);
                        break;
                }
            }
        }
        
        return $sanitized_params;
    }
}
