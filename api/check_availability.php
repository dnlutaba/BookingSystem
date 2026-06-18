<?php
header('Content-Type: application/json');
require_once '../includes/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $room_type = $conn->real_escape_string($data['roomType']);
    $check_in = $conn->real_escape_string($data['checkIn']);
    $check_out = $conn->real_escape_string($data['checkOut']);
    
    // Check if room is available for the selected dates
    $query = "SELECT r.id FROM rooms r 
              LEFT JOIN bookings b ON r.id = b.room_id 
              WHERE r.room_type = ? 
              AND r.status = 'available'
              AND NOT EXISTS (
                  SELECT 1 FROM bookings 
                  WHERE room_id = r.id 
                  AND (
                      (check_in <= ? AND check_out >= ?) OR
                      (check_in <= ? AND check_out >= ?) OR
                      (check_in >= ? AND check_out <= ?)
                  )
                  AND booking_status = 'confirmed'
              )";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("sssssss", $room_type, $check_out, $check_in, $check_in, $check_in, $check_in, $check_out);
    $stmt->execute();
    $result = $stmt->get_result();
    
    echo json_encode([
        'available' => $result->num_rows > 0,
        'message' => $result->num_rows > 0 ? 'Room available' : 'Room not available for selected dates'
    ]);
}
?> 