<?php
class Database {
    private static $instance = null;
    private $connection;

    private function __construct() {
        if (!defined('DB_HOST') || !defined('DB_PORT') || !defined('DB_USER') || !defined('DB_PASS') || !defined('DB_NAME')) {
            require_once __DIR__ . '/../config.php';
        }

        $dsn = sprintf('pgsql:host=%s;port=%s;dbname=%s;sslmode=require', DB_HOST, DB_PORT, DB_NAME);

        try {
            $this->connection = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
        } catch (PDOException $e) {
            error_log('Database connection failed: ' . $e->getMessage());
            throw new Exception('Database connection failed');
        }
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection() {
        return $this->connection;
    }

    public function query($sql, $params = []) {
        try {
            $stmt = $this->connection->prepare($sql);
            $stmt->execute(array_map(function ($value) {
                return is_bool($value) ? ($value ? 'true' : 'false') : $value;
            }, $params));
            return $stmt;
        } catch (PDOException $e) {
            error_log('Query failed: ' . $e->getMessage());
            throw new Exception('Database query failed: ' . $e->getMessage());
        }
    }

    public function insert($table, $data) {
        $fields = implode(',', array_keys($data));
        $placeholders = implode(',', array_fill(0, count($data), '?'));
        $sql = "INSERT INTO $table ($fields) VALUES ($placeholders) RETURNING id";

        $stmt = $this->query($sql, array_values($data));
        return (int) $stmt->fetchColumn();
    }

    public function update($table, $data, $where, $whereParams = []) {
        $set = implode('=?,', array_keys($data)) . '=?, updated_at=now()';
        $sql = "UPDATE $table SET $set WHERE $where";

        $params = array_merge(array_values($data), $whereParams);
        $stmt = $this->query($sql, $params);
        return $stmt->rowCount();
    }

    public function delete($table, $where, $params = []) {
        $sql = "DELETE FROM $table WHERE $where";
        $stmt = $this->query($sql, $params);
        return $stmt->rowCount();
    }
}
