<?php
header("Content-Type: application/json");
require_once "conexion.php";

$fecha = $_GET["fecha"] ?? "";
$estudio = $_GET["estudio"] ?? "";

$sql = "SELECT hora_ini, hora_fin FROM reservas 
        WHERE fecha_res = ? AND studio = ?";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ss", $fecha, $estudio);
$stmt->execute();
$result = $stmt->get_result();

$horas = [];
while ($row = $result->fetch_assoc()) {
    $horas[] = $row;
}

echo json_encode($horas);
