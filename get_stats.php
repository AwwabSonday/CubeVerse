<?php
header('Content-Type: application/json');

// Database connection
$host = "localhost";
$user = "root";
$pass = "";
$db = "cubeverse";

$pdo = new mysqli($host, $user, $pass, $db);
if ($pdo->connect_error) {
    echo json_encode(["ok" => false, "error" => "Database connection failed"]);
    exit;
}

$user_id = $_GET['user_id'] ?? null;
$mode = $_GET['mode'] ?? null;

if (!$user_id || !$mode) {
    echo json_encode(["ok" => false, "error" => "Missing user_id or mode"]);
    exit;
}

// Fetch stats
$stmt = $pdo->prepare("SELECT COUNT(*) AS solves, MIN(time_ms) AS best, AVG(time_ms) AS avg FROM solves WHERE user_id=? AND mode=?");
$stmt->bind_param("is", $user_id, $mode);
$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();

if (!$row) {
    echo json_encode(["ok" => true, "stats" => ["solves" => 0, "best" => null, "avg" => null]]);
    exit;
}

// Convert from ms → sec
$best = $row['best'] ? round($row['best'] / 1000, 2) : null;
$avg = $row['avg'] ? round($row['avg'] / 1000, 2) : null;

$stats = [
    "solves" => intval($row['solves']),
    "best" => $best
];

// Only include avg for main timer
if ($mode === "timer") {
    $stats["avg"] = $avg;
}

echo json_encode(["ok" => true, "mode" => $mode, "stats" => $stats]);
?>
