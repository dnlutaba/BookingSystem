<?php
require_once __DIR__ . '/BaseController.php';

class BookingsController extends BaseController {
    private $validation_rules = [
        'user_id' => ['type' => 'int'],
        'guest_name' => ['type' => 'string', 'max' => 100],
        'guest_email' => ['type' => 'email', 'max' => 100],
        'guest_phone' => ['type' => 'phone', 'max' => 30],
        'room_id' => ['required' => true, 'type' => 'int'],
        'check_in_date' => ['required' => true, 'type' => 'date'],
        'check_out_date' => ['required' => true, 'type' => 'date'],
        'num_guests' => ['required' => true, 'type' => 'int',
                        'pattern' => '/^[1-9][0-9]*$/',
                        'pattern_message' => 'Number of guests must be a positive number'],
        'special_requests' => ['type' => 'string', 'max' => 1000]
    ];

    private $allowed_query_params = [
        'status' => 'string',
        'start_date' => 'date',
        'end_date' => 'date',
        'user_id' => 'int',
        'sort' => 'string'
    ];

    private $sort_options = [
        'date_asc' => 'b.check_in_date ASC',
        'date_desc' => 'b.check_in_date DESC',
        'price_asc' => 'b.total_price ASC',
        'price_desc' => 'b.total_price DESC',
        'status' => 'b.status ASC',
    ];

    public function list(array $params = []) {
        // Sanitize query parameters
        $params = $this->sanitizeQueryParams($params, $this->allowed_query_params);

        $sql = "SELECT b.*, r.room_name, r.room_type,
                CASE WHEN b.user_id IS NOT NULL THEN CONCAT(u.first_name, ' ', u.last_name) ELSE b.guest_name END as contact_name
                FROM bookings b
                LEFT JOIN rooms r ON b.room_id = r.id
                LEFT JOIN users u ON b.user_id = u.id
                WHERE 1=1";
        
        $where_conditions = [];
        $query_params = [];
        
        // Filter by status
        if (!empty($params['status'])) {
            $where_conditions[] = "b.status = ?";
            $query_params[] = $params['status'];
        }
        
        // Filter by date range
        if (!empty($params['start_date'])) {
            $where_conditions[] = "b.check_in_date >= ?";
            $query_params[] = $params['start_date'];
        }
        if (!empty($params['end_date'])) {
            $where_conditions[] = "b.check_out_date <= ?";
            $query_params[] = $params['end_date'];
        }
        
        // Filter by user
        if (!empty($params['user_id'])) {
            $where_conditions[] = "b.user_id = ?";
            $query_params[] = $params['user_id'];
        }
        
        if (!empty($where_conditions)) {
            $sql .= " AND " . implode(" AND ", $where_conditions);
        }
        
        // Add sorting (whitelisted - never interpolate the raw sort param into SQL)
        $sql .= " ORDER BY " . ($this->sort_options[$params['sort'] ?? ''] ?? 'b.check_in_date DESC');
        
        $stmt = $this->db->query($sql, $query_params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    public function get(int $id) {
        $sql = "SELECT b.*, r.room_name, r.room_type,
                CASE WHEN b.user_id IS NOT NULL THEN CONCAT(u.first_name, ' ', u.last_name) ELSE b.guest_name END as contact_name
                FROM bookings b
                LEFT JOIN rooms r ON b.room_id = r.id
                LEFT JOIN users u ON b.user_id = u.id
                WHERE b.id = ?";
                
        $stmt = $this->db->query($sql, [$id]);
        $booking = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$booking) {
            throw new Exception("Booking not found", 404);
        }
        
        return $booking;
    }
    
    public function create(array $data) {
        $this->validate($data, $this->validation_rules);

        // A booking must be reachable by a logged-in user or a guest contact
        if (empty($data['user_id']) && (empty($data['guest_name']) || empty($data['guest_email']))) {
            throw new Exception("Either user_id, or guest_name and guest_email, are required", 400);
        }

        // Additional validations
        if (strtotime($data['check_out_date']) <= strtotime($data['check_in_date'])) {
            throw new Exception("Check-out date must be after check-in date", 400);
        }

        // Check room availability
        if (!$this->isRoomAvailable($data['room_id'], $data['check_in_date'], $data['check_out_date'])) {
            throw new Exception("Room is not available for the selected dates", 400);
        }

        // Calculate total price
        $total_price = $this->calculateTotalPrice(
            $data['room_id'],
            $data['check_in_date'],
            $data['check_out_date']
        );

        $booking_data = [
            'user_id' => $data['user_id'] ?? null,
            'room_id' => $data['room_id'],
            'guest_name' => $data['guest_name'] ?? null,
            'guest_email' => $data['guest_email'] ?? null,
            'guest_phone' => $data['guest_phone'] ?? null,
            'check_in_date' => $data['check_in_date'],
            'check_out_date' => $data['check_out_date'],
            'total_price' => $total_price,
            'num_guests' => $data['num_guests'],
            'special_requests' => $data['special_requests'] ?? null,
            'status' => 'pending'
        ];

        $booking_id = $this->db->insert('bookings', $booking_data);

        return $this->get($booking_id);
    }
    
    public function update(int $id, array $data) {
        // Validate booking exists
        $current_booking = $this->get($id);
        
        $this->validate($data, array_map(function($rule) {
            $rule['required'] = false;
            return $rule;
        }, $this->validation_rules));
        
        // Check room availability if dates are being updated
        if (isset($data['check_in_date']) || isset($data['check_out_date'])) {
            $check_in = $data['check_in_date'] ?? $current_booking['check_in_date'];
            $check_out = $data['check_out_date'] ?? $current_booking['check_out_date'];
            
            if (!$this->isRoomAvailable($current_booking['room_id'], $check_in, $check_out, $id)) {
                throw new Exception("Room is not available for the selected dates", 400);
            }
            
            // Recalculate total price
            $total_price = $this->calculateTotalPrice(
                $current_booking['room_id'],
                $check_in,
                $check_out
            );
            $data['total_price'] = $total_price;
        }
        
        $this->db->update('bookings', $data, 'id = ?', [$id]);
        return $this->get($id);
    }
    
    public function delete(int $id) {
        // Instead of deleting, cancel the booking
        $this->db->update('bookings', ['status' => 'cancelled'], 'id = ?', [$id]);
        return ['message' => 'Booking cancelled successfully'];
    }
    
    private function isRoomAvailable($room_id, $check_in, $check_out, $exclude_booking_id = null) {
        $sql = "SELECT COUNT(*) as count FROM bookings 
                WHERE room_id = ? 
                AND status != 'cancelled'
                AND (
                    (check_in_date <= ? AND check_out_date > ?) OR
                    (check_in_date < ? AND check_out_date >= ?) OR
                    (check_in_date >= ? AND check_out_date <= ?)
                )";
        
        $params = [
            $room_id,
            $check_out, $check_in,
            $check_out, $check_out,
            $check_in, $check_out
        ];
        
        if ($exclude_booking_id) {
            $sql .= " AND id != ?";
            $params[] = $exclude_booking_id;
        }
        
        $stmt = $this->db->query($sql, $params);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        return $result['count'] == 0;
    }
    
    private function calculateTotalPrice($room_id, $check_in, $check_out) {
        // Get base price
        $sql = "SELECT base_price FROM rooms WHERE id = ?";
        $stmt = $this->db->query($sql, [$room_id]);
        $room = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$room) {
            throw new Exception("Room not found", 404);
        }
        
        $base_price = $room['base_price'];
        
        // Get applicable seasonal prices
        $sql = "SELECT * FROM seasonal_prices 
                WHERE room_id = ? 
                AND (
                    (start_date <= ? AND end_date >= ?) OR
                    (start_date <= ? AND end_date >= ?)
                )
                ORDER BY price_multiplier DESC
                LIMIT 1";
                
        $stmt = $this->db->query($sql, [
            $room_id,
            $check_in, $check_in,
            $check_out, $check_out
        ]);
        $season = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Calculate number of nights
        $nights = (strtotime($check_out) - strtotime($check_in)) / (60 * 60 * 24);
        
        // Calculate total price
        $total_price = $base_price * $nights;
        if ($season) {
            $total_price *= $season['price_multiplier'];
        }
        
        return round($total_price, 2);
    }
}
