<?php
class ErrorHandler {
    public static function handleException($exception) {
        // Log the error
        error_log($exception->getMessage());
        
        // If in debug mode, show detailed error
        if (APP_DEBUG) {
            echo json_encode([
                'error' => true,
                'message' => $exception->getMessage(),
                'file' => $exception->getFile(),
                'line' => $exception->getLine(),
                'trace' => $exception->getTraceAsString()
            ]);
        } else {
            // Show generic error in production
            echo json_encode([
                'error' => true,
                'message' => 'An unexpected error occurred. Please try again later.'
            ]);
        }
        
        exit(1);
    }
    
    public static function handleError($errno, $errstr, $errfile, $errline) {
        if (!(error_reporting() & $errno)) {
            // This error code is not included in error_reporting
            return false;
        }
        
        throw new ErrorException($errstr, 0, $errno, $errfile, $errline);
    }
    
    public static function register() {
        set_exception_handler([self::class, 'handleException']);
        set_error_handler([self::class, 'handleError']);
        
        register_shutdown_function(function() {
            $error = error_get_last();
            if ($error !== null && $error['type'] === E_ERROR) {
                self::handleException(new ErrorException(
                    $error['message'],
                    0,
                    $error['type'],
                    $error['file'],
                    $error['line']
                ));
            }
        });
    }
}
