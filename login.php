<?php

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "cubeverse";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
  die(json_encode(["ok" => false, "error" => "Database connection failed."]));
}

header('Content-Type: application/json');

$user_input = $_POST['username'] ?? '';
$pass_input = $_POST['password'] ?? '';

$sql = "SELECT * FROM users WHERE username=? OR email=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ss", $user_input, $user_input);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
  $row = $result->fetch_assoc();
  if (password_verify($pass_input, $row['password'])) {
    echo json_encode([
      "ok" => true,
      "user_id" => $row['id'],
      "username" => $row['username']
    ]);
  } else {
    echo json_encode(["ok" => false, "error" => "Invalid password."]);
  }
} else {
  echo json_encode(["ok" => false, "error" => "No user found."]);
}

$stmt->close();
$conn->close();
?>
