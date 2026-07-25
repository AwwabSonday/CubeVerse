<?php
// delete_logs.php
// Deletes all solves for a given user+mode and returns JSON.
// Place this file in the same folder as db.php

// Prevent PHP warnings appearing before JSON
ini_set('display_errors', 0);
error_reporting(E_ALL & ~E_NOTICE & ~E_WARNING);

header('Content-Type: application/json');

require_once __DIR__ . '/db.php';

// Read input
$input = json_decode(file_get_contents('php://input'), true);
$user_id = isset($input['user_id']) ? intval($input['user_id']) : 0;
$mode = isset($input['mode']) ? $input['mode'] : '';

if (!$user_id || !$mode) {
    echo json_encode(['ok' => false, 'error' => 'Missing parameters']);
    exit;
}

try {
    // If db.php provided mysqli connection named $conn
    if (isset($conn) && $conn instanceof mysqli) {
        $stmt = $conn->prepare("DELETE FROM solves WHERE user_id = ? AND mode = ?");
        if (!$stmt) throw new Exception("MySQL prepare failed: " . $conn->error);
        $stmt->bind_param("is", $user_id, $mode);
        $stmt->execute();
        if ($stmt->error) throw new Exception("MySQL execute failed: " . $stmt->error);
        $stmt->close();
        echo json_encode(['ok' => true]);
        exit;
    }

    // If db.php provided PDO connection named $pdo
    if (isset($pdo)) {
        $stmt = $pdo->prepare("DELETE FROM solves WHERE user_id = ? AND mode = ?");
        $stmt->execute([$user_id, $mode]);
        echo json_encode(['ok' => true]);
        exit;
    }

    // No known DB connection found
    throw new Exception('No DB connection found. Ensure db.php defines $conn (mysqli) or $pdo (PDO).');
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
    exit;
}
