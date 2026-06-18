<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

require_once '../includes/Database.php';
require_once '../includes/ErrorHandler.php';
require_once '../config.php';

// Register error handler
ErrorHandler::register();

// Parse the request
$request = [
    'method' => $_SERVER['REQUEST_METHOD'],
    'path' => trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/'),
    'params' => $_GET,
    'body' => json_decode(file_get_contents('php://input'), true)
];

// Route the request
try {
    $path_parts = explode('/', $request['path']);
    
    // Remove 'BookingSystem' and 'api' from path if present
    $path_parts = array_values(array_filter($path_parts, function($part) {
        return !in_array($part, ['BookingSystem', 'api']);
    }));
    
    if (empty($path_parts)) {
        throw new Exception('No endpoint specified');
    }
    
    $endpoint = $path_parts[0];
    $id = isset($path_parts[1]) ? $path_parts[1] : null;
    
    // Load and execute the appropriate controller
    $controller_file = __DIR__ . "/controllers/{$endpoint}Controller.php";
    if (!file_exists($controller_file)) {
        throw new Exception('Endpoint not found', 404);
    }
    
    require_once $controller_file;
    $controller_class = ucfirst($endpoint) . 'Controller';
    $controller = new $controller_class();
    
    switch ($request['method']) {
        case 'GET':
            if ($id) {
                $response = $controller->get($id);
            } else {
                $response = $controller->list($request['params']);
            }
            break;
            
        case 'POST':
            $response = $controller->create($request['body']);
            break;
            
        case 'PUT':
            if (!$id) {
                throw new Exception('ID required for PUT request', 400);
            }
            $response = $controller->update($id, $request['body']);
            break;
            
        case 'DELETE':
            if (!$id) {
                throw new Exception('ID required for DELETE request', 400);
            }
            $response = $controller->delete($id);
            break;
            
        case 'OPTIONS':
            // Handle preflight requests
            http_response_code(200);
            exit;
            
        default:
            throw new Exception('Method not allowed', 405);
    }
    
    echo json_encode([
        'status' => 'success',
        'data' => $response
    ]);
    
} catch (Exception $e) {
    $status_code = $e->getCode() ?: 500;
    http_response_code($status_code);
    
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage()
    ]);
}
