<?php

ini_set('display_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json');

// ALWAYS use absolute include path
require __DIR__ . '/db.php';

try {
    // --- Step 1: Read JSON from JS fetch() ---
    $raw = file_get_contents("php://input");
    $data = json_decode($raw, true);

    if (!$data || !isset($data["user_id"], $data["mode"], $data["time_ms"])) {
        echo json_encode(["ok" => false, "error" => "Missing required fields"]);
        exit;
    }

    $user_id = intval($data["user_id"]);
    $mode = trim($data["mode"]);
    $time_ms = intval($data["time_ms"]);
    $penalty = $data["penalty"] ?? "OK";

    // --- Step 2: Save solve record ---
    $stmt = $pdo->prepare("
        INSERT INTO solves (user_id, mode, time_ms, penalty, created_at)
        VALUES (?, ?, ?, ?, NOW())
    ");
    $stmt->execute([$user_id, $mode, $time_ms, $penalty]);

    // --- Step 3: Update user stats ---
    $statsStmt = $pdo->prepare("
        SELECT 
            COUNT(*) AS solves,
            MIN(time_ms) AS best,
            ROUND(AVG(time_ms)) AS avg
        FROM solves
        WHERE user_id = ? AND mode = ?
    ");
    $statsStmt->execute([$user_id, $mode]);
    $stats = $statsStmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        "ok" => true,
        "mode" => $mode,
        "stats" => $stats
    ]);
} catch (Exception $e) {
    echo json_encode([
        "ok" => false,
        "error" => $e->getMessage()
    ]);
}
