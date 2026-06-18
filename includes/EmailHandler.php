<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php'; // Make sure to install PHPMailer via composer

class EmailHandler {
    private $mailer;

    public function __construct() {
        $this->mailer = new PHPMailer(true);
        
        // Configure your email settings
        $this->mailer->isSMTP();
        $this->mailer->Host = 'smtp.example.com';
        $this->mailer->SMTPAuth = true;
        $this->mailer->Username = 'your-email@example.com';
        $this->mailer->Password = 'your-password';
        $this->mailer->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $this->mailer->Port = 587;
    }

    public function sendBookingConfirmation($booking) {
        try {
            $this->mailer->setFrom('noreply@yourhotel.com', 'Your Hotel Name');
            $this->mailer->addAddress($booking['email'], $booking['guest_name']);
            $this->mailer->isHTML(true);
            
            $this->mailer->Subject = 'Booking Confirmation - #' . $booking['id'];
            $this->mailer->Body = $this->getBookingConfirmationTemplate($booking);
            
            $this->mailer->send();
            return true;
        } catch (Exception $e) {
            error_log("Email sending failed: " . $e->getMessage());
            return false;
        }
    }

    private function getBookingConfirmationTemplate($booking) {
        // Load your HTML email template
        $template = file_get_contents('../templates/booking-confirmation.html');
        
        // Replace placeholders with actual data
        $replacements = [
            '{{booking_id}}' => $booking['id'],
            '{{guest_name}}' => $booking['guest_name'],
            '{{check_in}}' => $booking['check_in'],
            '{{check_out}}' => $booking['check_out'],
            '{{total_price}}' => number_format($booking['total_price'], 2)
        ];
        
        return str_replace(array_keys($replacements), array_values($replacements), $template);
    }
}
?> 