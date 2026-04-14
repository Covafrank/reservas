<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$conexion = new mysqli("localhost", "root", "", "agenda_studios");

if ($conexion->connect_error) {
    echo json_encode(["error" => "Error de conexión"]);
    exit;
}

$sql = "SELECT * FROM reservas ORDER BY fecha_res, hora_ini";
$result = $conexion->query($sql);

$reservas = [];

while ($row = $result->fetch_assoc()) {
    $reservas[] = $row;
}

echo json_encode($reservas);

$conexion->close();
?>
