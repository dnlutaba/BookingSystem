<?php
class DataExporter {
    private $db;
    private static $instance = null;
    
    private function __construct() {
        $this->db = Database::getInstance();
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    /**
     * Export data to CSV format
     */
    public function exportToCsv($data, $filename) {
        header('Content-Type: text/csv');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        
        $output = fopen('php://output', 'w');
        
        // Add UTF-8 BOM for proper Excel encoding
        fputs($output, "\xEF\xBB\xBF");
        
        // Write headers
        if (!empty($data)) {
            fputcsv($output, array_keys($data[0]));
        }
        
        // Write data rows
        foreach ($data as $row) {
            fputcsv($output, $row);
        }
        
        fclose($output);
    }
    
    /**
     * Export data to Excel format
     */
    public function exportToExcel($data, $filename) {
        require_once 'vendor/autoload.php';
        
        $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Write headers
        if (!empty($data)) {
            $column = 1;
            foreach (array_keys($data[0]) as $header) {
                $sheet->setCellValueByColumnAndRow($column++, 1, $header);
            }
        }
        
        // Write data rows
        $row = 2;
        foreach ($data as $rowData) {
            $column = 1;
            foreach ($rowData as $value) {
                $sheet->setCellValueByColumnAndRow($column++, $row, $value);
            }
            $row++;
        }
        
        // Auto-size columns
        foreach (range('A', $sheet->getHighestColumn()) as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
        
        // Create Excel file
        $writer = \PhpOffice\PhpSpreadsheet\IOFactory::createWriter($spreadsheet, 'Xlsx');
        
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        $writer->save('php://output');
    }
    
    /**
     * Export data to PDF format
     */
    public function exportToPdf($data, $filename, $title = '') {
        require_once 'vendor/autoload.php';
        
        $pdf = new \TCPDF(PDF_PAGE_ORIENTATION, PDF_UNIT, PDF_PAGE_FORMAT, true, 'UTF-8', false);
        
        // Set document information
        $pdf->SetCreator(PDF_CREATOR);
        $pdf->SetAuthor('Mountain Lodge Booking System');
        $pdf->SetTitle($title);
        
        // Set margins
        $pdf->SetMargins(PDF_MARGIN_LEFT, PDF_MARGIN_TOP, PDF_MARGIN_RIGHT);
        $pdf->SetHeaderMargin(PDF_MARGIN_HEADER);
        $pdf->SetFooterMargin(PDF_MARGIN_FOOTER);
        
        // Add a page
        $pdf->AddPage();
        
        // Set font
        $pdf->SetFont('helvetica', '', 10);
        
        // Create table
        $html = '<table border="1" cellpadding="4">';
        
        // Add headers
        if (!empty($data)) {
            $html .= '<tr>';
            foreach (array_keys($data[0]) as $header) {
                $html .= '<th style="font-weight: bold; background-color: #f5f5f5;">' . 
                        htmlspecialchars($header) . '</th>';
            }
            $html .= '</tr>';
        }
        
        // Add data rows
        foreach ($data as $row) {
            $html .= '<tr>';
            foreach ($row as $value) {
                $html .= '<td>' . htmlspecialchars($value) . '</td>';
            }
            $html .= '</tr>';
        }
        
        $html .= '</table>';
        
        // Write HTML table to PDF
        $pdf->writeHTML($html, true, false, true, false, '');
        
        // Output PDF
        $pdf->Output($filename, 'D');
    }
    
    /**
     * Export logs data
     */
    public function exportLogs($format = 'csv', $filters = []) {
        $sql = "SELECT 
                    request_time,
                    method,
                    path,
                    status_code,
                    ip_address,
                    user_id,
                    response_time,
                    user_agent
                FROM request_logs
                WHERE 1=1";
        
        $params = [];
        
        if (!empty($filters['start_date'])) {
            $sql .= " AND request_time >= ?";
            $params[] = $filters['start_date'];
        }
        
        if (!empty($filters['end_date'])) {
            $sql .= " AND request_time <= ?";
            $params[] = $filters['end_date'];
        }
        
        if (!empty($filters['status_code'])) {
            $sql .= " AND status_code = ?";
            $params[] = $filters['status_code'];
        }
        
        $sql .= " ORDER BY request_time DESC";
        
        $stmt = $this->db->query($sql, $params);
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $filename = 'request_logs_' . date('Y-m-d_His');
        
        switch ($format) {
            case 'excel':
                $this->exportToExcel($data, $filename . '.xlsx');
                break;
            case 'pdf':
                $this->exportToPdf($data, $filename . '.pdf', 'Request Logs Report');
                break;
            default:
                $this->exportToCsv($data, $filename . '.csv');
        }
    }
    
    /**
     * Export users data
     */
    public function exportUsers($format = 'csv', $filters = []) {
        $sql = "SELECT 
                    id,
                    first_name,
                    last_name,
                    email,
                    phone,
                    created_at,
                    last_login,
                    is_active,
                    is_admin
                FROM users
                WHERE 1=1";
        
        $params = [];
        
        if (isset($filters['is_active'])) {
            $sql .= " AND is_active = ?";
            $params[] = $filters['is_active'];
        }
        
        if (isset($filters['is_admin'])) {
            $sql .= " AND is_admin = ?";
            $params[] = $filters['is_admin'];
        }
        
        $sql .= " ORDER BY created_at DESC";
        
        $stmt = $this->db->query($sql, $params);
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $filename = 'users_' . date('Y-m-d_His');
        
        switch ($format) {
            case 'excel':
                $this->exportToExcel($data, $filename . '.xlsx');
                break;
            case 'pdf':
                $this->exportToPdf($data, $filename . '.pdf', 'Users Report');
                break;
            default:
                $this->exportToCsv($data, $filename . '.csv');
        }
    }
    
    /**
     * Export bookings data
     */
    public function exportBookings($format = 'csv', $filters = []) {
        $sql = "SELECT 
                    b.id,
                    b.user_id,
                    CONCAT(u.first_name, ' ', u.last_name) as guest_name,
                    r.room_number,
                    r.room_type,
                    b.check_in_date,
                    b.check_out_date,
                    b.total_price,
                    b.status,
                    b.created_at
                FROM bookings b
                JOIN users u ON b.user_id = u.id
                JOIN rooms r ON b.room_id = r.id
                WHERE 1=1";
        
        $params = [];
        
        if (!empty($filters['start_date'])) {
            $sql .= " AND b.check_in_date >= ?";
            $params[] = $filters['start_date'];
        }
        
        if (!empty($filters['end_date'])) {
            $sql .= " AND b.check_out_date <= ?";
            $params[] = $filters['end_date'];
        }
        
        if (!empty($filters['status'])) {
            $sql .= " AND b.status = ?";
            $params[] = $filters['status'];
        }
        
        $sql .= " ORDER BY b.created_at DESC";
        
        $stmt = $this->db->query($sql, $params);
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $filename = 'bookings_' . date('Y-m-d_His');
        
        switch ($format) {
            case 'excel':
                $this->exportToExcel($data, $filename . '.xlsx');
                break;
            case 'pdf':
                $this->exportToPdf($data, $filename . '.pdf', 'Bookings Report');
                break;
            default:
                $this->exportToCsv($data, $filename . '.csv');
        }
    }
}
