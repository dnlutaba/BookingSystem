<?php
class SystemBackup {
    private $db;
    private static $instance = null;
    private $backup_dir;
    private $max_backups = 5;
    
    private function __construct() {
        $this->db = Database::getInstance();
        $this->backup_dir = dirname(__DIR__) . '/backups';
        
        if (!file_exists($this->backup_dir)) {
            mkdir($this->backup_dir, 0755, true);
        }
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    /**
     * Create a full system backup
     */
    public function createFullBackup() {
        try {
            // Create backup directory with timestamp
            $timestamp = date('Y-m-d_His');
            $backup_path = $this->backup_dir . '/backup_' . $timestamp;
            mkdir($backup_path, 0755, true);
            
            // Backup database
            $this->backupDatabase($backup_path);
            
            // Backup files
            $this->backupFiles($backup_path);
            
            // Create backup info file
            $this->createBackupInfo($backup_path, $timestamp);
            
            // Create zip archive
            $this->createZipArchive($backup_path, $timestamp);
            
            // Clean old backups
            $this->cleanOldBackups();
            
            return [
                'success' => true,
                'message' => 'Backup created successfully',
                'backup_file' => 'backup_' . $timestamp . '.zip'
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Backup failed: ' . $e->getMessage()
            ];
        }
    }
    
    /**
     * Backup database
     */
    private function backupDatabase($backup_path) {
        $config = require dirname(__DIR__) . '/config/database.php';
        
        $tables = $this->db->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
        
        $output = "-- Mountain Lodge Booking System Database Backup\n";
        $output .= "-- Generated: " . date('Y-m-d H:i:s') . "\n\n";
        
        foreach ($tables as $table) {
            // Get create table statement
            $stmt = $this->db->query("SHOW CREATE TABLE `$table`");
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $output .= "\n\n" . $row['Create Table'] . ";\n\n";
            
            // Get table data
            $rows = $this->db->query("SELECT * FROM `$table`")->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($rows as $row) {
                $fields = array_map(function($value) {
                    if ($value === null) return 'NULL';
                    return $this->db->quote($value);
                }, $row);
                
                $output .= "INSERT INTO `$table` VALUES (" . implode(", ", $fields) . ");\n";
            }
        }
        
        file_put_contents($backup_path . '/database.sql', $output);
    }
    
    /**
     * Backup files
     */
    private function backupFiles($backup_path) {
        $source = dirname(__DIR__);
        $dest = $backup_path . '/files';
        
        $this->recursiveCopy($source, $dest, [
            'backups',
            'vendor',
            'node_modules',
            '.git'
        ]);
    }
    
    /**
     * Create backup info file
     */
    private function createBackupInfo($backup_path, $timestamp) {
        $info = [
            'timestamp' => $timestamp,
            'date' => date('Y-m-d H:i:s'),
            'php_version' => PHP_VERSION,
            'system' => php_uname(),
            'database_size' => $this->getDatabaseSize(),
            'files_size' => $this->getDirectorySize(dirname(__DIR__)),
            'tables' => $this->getTableStats()
        ];
        
        file_put_contents(
            $backup_path . '/backup_info.json',
            json_encode($info, JSON_PRETTY_PRINT)
        );
    }
    
    /**
     * Create zip archive of backup
     */
    private function createZipArchive($backup_path, $timestamp) {
        $zip = new ZipArchive();
        $zip_file = $this->backup_dir . '/backup_' . $timestamp . '.zip';
        
        if ($zip->open($zip_file, ZipArchive::CREATE | ZipArchive::OVERWRITE) === true) {
            $this->addFolderToZip($zip, $backup_path, basename($backup_path));
            $zip->close();
            
            // Remove the temporary backup directory
            $this->removeDirectory($backup_path);
        }
    }
    
    /**
     * Clean old backups
     */
    private function cleanOldBackups() {
        $backups = glob($this->backup_dir . '/backup_*.zip');
        
        if (count($backups) > $this->max_backups) {
            // Sort by creation time
            usort($backups, function($a, $b) {
                return filemtime($b) - filemtime($a);
            });
            
            // Remove old backups
            for ($i = $this->max_backups; $i < count($backups); $i++) {
                unlink($backups[$i]);
            }
        }
    }
    
    /**
     * Restore system from backup
     */
    public function restoreFromBackup($backup_file) {
        try {
            $temp_dir = $this->backup_dir . '/temp_restore_' . time();
            mkdir($temp_dir, 0755, true);
            
            // Extract backup
            $zip = new ZipArchive();
            if ($zip->open($this->backup_dir . '/' . $backup_file) === true) {
                $zip->extractTo($temp_dir);
                $zip->close();
            } else {
                throw new Exception('Failed to extract backup file');
            }
            
            // Restore database
            $this->restoreDatabase($temp_dir . '/database.sql');
            
            // Restore files
            $this->restoreFiles($temp_dir . '/files');
            
            // Clean up
            $this->removeDirectory($temp_dir);
            
            return [
                'success' => true,
                'message' => 'System restored successfully'
            ];
            
        } catch (Exception $e) {
            return [
                'success' => false,
                'message' => 'Restore failed: ' . $e->getMessage()
            ];
        }
    }
    
    /**
     * Restore database from SQL file
     */
    private function restoreDatabase($sql_file) {
        if (!file_exists($sql_file)) {
            throw new Exception('Database backup file not found');
        }
        
        $sql = file_get_contents($sql_file);
        $queries = explode(';', $sql);
        
        foreach ($queries as $query) {
            $query = trim($query);
            if (!empty($query)) {
                $this->db->query($query);
            }
        }
    }
    
    /**
     * Restore files from backup
     */
    private function restoreFiles($source) {
        $dest = dirname(__DIR__);
        $this->recursiveCopy($source, $dest, [
            'backups',
            'vendor',
            'node_modules',
            '.git'
        ]);
    }
    
    /**
     * Get list of available backups
     */
    public function getBackupsList() {
        $backups = [];
        $files = glob($this->backup_dir . '/backup_*.zip');
        
        foreach ($files as $file) {
            $backups[] = [
                'filename' => basename($file),
                'size' => filesize($file),
                'created_at' => filemtime($file)
            ];
        }
        
        // Sort by creation time (newest first)
        usort($backups, function($a, $b) {
            return $b['created_at'] - $a['created_at'];
        });
        
        return $backups;
    }
    
    /**
     * Get database size
     */
    private function getDatabaseSize() {
        $size = 0;
        $tables = $this->db->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
        
        foreach ($tables as $table) {
            $row = $this->db->query("SHOW TABLE STATUS LIKE '$table'")->fetch(PDO::FETCH_ASSOC);
            $size += $row['Data_length'] + $row['Index_length'];
        }
        
        return $size;
    }
    
    /**
     * Get table statistics
     */
    private function getTableStats() {
        $stats = [];
        $tables = $this->db->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
        
        foreach ($tables as $table) {
            $row = $this->db->query("SHOW TABLE STATUS LIKE '$table'")->fetch(PDO::FETCH_ASSOC);
            $stats[$table] = [
                'rows' => $row['Rows'],
                'size' => $row['Data_length'] + $row['Index_length']
            ];
        }
        
        return $stats;
    }
    
    /**
     * Get directory size
     */
    private function getDirectorySize($path) {
        $size = 0;
        $files = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($path, RecursiveDirectoryIterator::SKIP_DOTS)
        );
        
        foreach ($files as $file) {
            $size += $file->getSize();
        }
        
        return $size;
    }
    
    /**
     * Recursively copy files
     */
    private function recursiveCopy($source, $dest, $exclude = []) {
        if (!file_exists($dest)) {
            mkdir($dest, 0755, true);
        }
        
        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($source, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::SELF_FIRST
        );
        
        foreach ($iterator as $item) {
            // Skip excluded directories
            if (in_array(basename($item), $exclude)) {
                continue;
            }
            
            if ($item->isDir()) {
                $dir = $dest . '/' . $iterator->getSubPathName();
                if (!file_exists($dir)) {
                    mkdir($dir, 0755, true);
                }
            } else {
                copy($item, $dest . '/' . $iterator->getSubPathName());
            }
        }
    }
    
    /**
     * Add folder to zip archive
     */
    private function addFolderToZip($zip, $folder, $prefix = '') {
        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($folder, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::SELF_FIRST
        );
        
        foreach ($iterator as $item) {
            $target = $prefix . '/' . $iterator->getSubPathName();
            
            if ($item->isDir()) {
                $zip->addEmptyDir($target);
            } else {
                $zip->addFile($item, $target);
            }
        }
    }
    
    /**
     * Remove directory and its contents
     */
    private function removeDirectory($dir) {
        if (!file_exists($dir)) {
            return;
        }
        
        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::CHILD_FIRST
        );
        
        foreach ($iterator as $item) {
            if ($item->isDir()) {
                rmdir($item);
            } else {
                unlink($item);
            }
        }
        
        rmdir($dir);
    }
}
