<?php
header('Content-Type: application/json');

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

$stmt = $pdo->prepare("SELECT time_ms, created_at FROM solves WHERE user_id=? AND mode=? ORDER BY created_at DESC LIMIT 50");
$stmt->bind_param("is", $user_id, $mode);
$stmt->execute();
$result = $stmt->get_result();

$solves = [];
while ($row = $result->fetch_assoc()) {
    // convert ms → sec before sending
    $solves[] = [
        "time" => round($row['time_ms'] / 1000, 2),
        "created_at" => $row['created_at']
    ];
}

echo json_encode(["ok" => true, "solves" => $solves]);
?>
