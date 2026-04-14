<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");

// Conexión a la base de datos
$conexion = new mysqli("localhost", "root", "", "agenda_studios");

if ($conexion->connect_error) {
    echo json_encode(["error" => "Error de conexión"]);
    exit;
}

// Obtener datos enviados en JSON
$data = json_decode(file_get_contents("php://input"), true);

$nombre     = $data["nombre"] ?? "";
$studio     = $data["studio"] ?? "";
$fecha_res  = $data["fecha"] ?? "";
$email      = $data["correo"] ?? "";
$telefono   = $data["telefono"] ?? "";
$hora_ini   = $data["hora_inicio"] ?? "";
$hora_fin   = $data["hora_fin"] ?? "";
$comentario = $data["comentario"] ?? "";


// Validación básica
if (!$nombre || !$studio || !$fecha_res || !$email || !$telefono || !$hora_ini || !$hora_fin) {
    echo json_encode(["error" => "Faltan datos obligatorios"]);
    exit;
}

// Evitar reservas duplicadas en el mismo estudio y horario
$check = $conexion->prepare("
    SELECT * FROM reservas 
    WHERE studio = ? 
    AND fecha_res = ? 
    AND (
        (hora_ini <= ? AND hora_fin > ?) OR
        (hora_ini < ? AND hora_fin >= ?)
    )
");

$check->bind_param("isssss", $studio, $fecha_res, $hora_ini, $hora_ini, $hora_fin, $hora_fin);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    echo json_encode(["error" => "El horario ya está ocupado para este estudio"]);
    exit;
}

// Insertar reserva
$stmt = $conexion->prepare("
        INSERT INTO reservas (nombre, studio, fecha_res, email, telefono, hora_ini, hora_fin, comentario)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");

    $stmt->bind_param("sissssss", $nombre, $studio, $fecha_res, $email, $telefono, $hora_ini, $hora_fin, $comentario);

if ($stmt->execute()) {
    echo json_encode(["mensaje" => "✅ Reserva guardada correctamente"]);
} else {
    echo json_encode(["error" => "Error al guardar la reserva"]);
}

$stmt->close();
$conexion->close();
?>
