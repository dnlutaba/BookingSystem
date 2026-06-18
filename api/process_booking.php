<?php
header('Content-Type: application/json');
require_once '../includes/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Start transaction
    $conn->begin_transaction();
    
    try {
        // Check availability again
        $room_id = checkAvailability($conn, $data['roomType'], $data['checkIn'], $data['checkOut']);
        
        if (!$room_id) {
            throw new Exception('Room no longer available');
        }
        
        // Calculate total price
        $total_price = calculateTotalPrice($conn, $room_id, $data['checkIn'], $data['checkOut']);
        
        // Insert booking
        $query = "INSERT INTO bookings (room_id, guest_name, email, phone, check_in, check_out, 
                  num_guests, special_requests, total_price, booking_status) 
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')";
                  
        $stmt = $conn->prepare($query);
        $stmt->bind_param("isssssiss",
            $room_id,
            $data['guestName'],
            $data['email'],
            $data['phone'],
            $data['checkIn'],
            $data['checkOut'],
            $data['numGuests'],
            $data['specialRequests'],
            $total_price
        );
        
        $stmt->execute();
        $booking_id = $conn->insert_id;
        
        // Commit transaction
        $conn->commit();
        
        // Send confirmation email
        sendConfirmationEmail($data['email'], $booking_id);
        
        echo json_encode([
            'success' => true,
            'booking_id' => $booking_id,
            'message' => 'Booking confirmed successfully'
        ]);
        
    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode([
            'success' => false,
            'message' => $e->getMessage()
        ]);
    }
}

function checkAvailability($conn, $room_type, $check_in, $check_out) {
    $query = "SELECT r.id FROM rooms r
              WHERE r.room_type = ? 
              AND r.id NOT IN (
                  SELECT room_id FROM bookings 
                  WHERE (check_in <= ? AND check_out >= ?)
                  AND booking_status = 'confirmed'
              )
              LIMIT 1";
              
    $stmt = $conn->prepare($query);
    $stmt->bind_param("sss", $room_type, $check_out, $check_in);
    $stmt->execute();
    $result = $stmt->get_result();
    
    return $result->num_rows > 0 ? $result->fetch_assoc()['id'] : false;
}

function calculateTotalPrice($conn, $room_id, $check_in, $check_out) {
    // Calculate number of nights
    $check_in_date = new DateTime($check_in);
    $check_out_date = new DateTime($check_out);
    $nights = $check_out_date->diff($check_in_date)->days;
    
    // Get room price
    $query = "SELECT price_per_night FROM rooms WHERE id = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("i", $room_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $room = $result->fetch_assoc();
    
    return $room['price_per_night'] * $nights;
}

function sendConfirmationEmail($email, $booking_id) {
    // Implementation of email sending
    // You might want to use PHPMailer or similar library
}
?> 