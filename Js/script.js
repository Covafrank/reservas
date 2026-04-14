//script.js
// Cambiar comportamiento según tipo de reserva
document.getElementById("tipo_reserva").addEventListener("change", () => {
    const tipo = document.getElementById("tipo_reserva").value;

    if (tipo === "dia") {
        // Rellenar automáticamente
        document.getElementById("hora_inicio").value = "10:00";
        document.getElementById("hora_fin").value = "21:00";

        // Bloquear inputs
        document.getElementById("hora_inicio").disabled = true;
        document.getElementById("hora_fin").disabled = true;

    } else {
        // Habilitar inputs
        document.getElementById("hora_inicio").disabled = false;
        document.getElementById("hora_fin").disabled = false;

        // Limpiar valores
        document.getElementById("hora_inicio").value = "";
        document.getElementById("hora_fin").value = "";
    }
});

//////////////////////////////////////////////////////////////////////

async function haySolapamiento(estudio, fecha, inicio, fin) {
    const res = await fetch("http://localhost/Proyecto_Nuevo/Api/listar_reservas.php");
    const data = await res.json();

    const reservasDia = data.filter(r =>
        r.studio == estudio && r.fecha_res === fecha
    );

    return reservasDia.some(r =>
        !(fin <= r.hora_ini || inicio >= r.hora_fin)
    );
}

// =========================
// VALIDACIÓN DE HORARIOS
// =========================

function validarHorarios() {
    const tipo = document.getElementById("tipo_reserva").value;
    const inicio = document.getElementById("hora_inicio").value;
    const fin = document.getElementById("hora_fin").value;

    // Si es todo el día, no validar rangos
    if (tipo === "dia") return true;

    // Validación de rangos
    if (!inicio || !fin) {
        alert("❌ Debes seleccionar hora de inicio y fin.");
        return false;
    }

    if (inicio < "10:00" || inicio > "20:00") {
        alert("❌ La hora de inicio debe estar entre 10:00 y 20:00");
        return false;
    }

    if (fin < "11:00" || fin > "21:00") {
        alert("❌ La hora de fin debe estar entre 11:00 y 21:00");
        return false;
    }

    if (fin <= inicio) {
        alert("❌ La hora de fin debe ser mayor que la hora de inicio");
        return false;
    }

    return true;
}

// =========================
// HORARIOS DISPONIBLES (MODAL)
// =========================

document.getElementById("btnDisponibles")?.addEventListener("click", async () => {
    const estudio = document.getElementById("studio").value;
    const fecha = document.getElementById("fecha").value;

    if (!estudio || !fecha) {
        alert("Selecciona estudio y fecha primero");
        return;
    }

    const res = await fetch("http://localhost/Proyecto_Nuevo/Api/listar_reservas.php");
    const data = await res.json();

    const reservasDia = data.filter(r =>
        r.studio == estudio && r.fecha_res === fecha
    );

    const ocupadas = reservasDia.map(r => ({
        inicio: r.hora_ini,
        fin: r.hora_fin
    }));

    const disponibles = [];
    let hora = 10;

    while (hora < 21) {
        const hIni = `${hora.toString().padStart(2, "0")}:00`;
        const hFin = `${(hora + 1).toString().padStart(2, "0")}:00`;

        const solapa = ocupadas.some(r =>
            (hIni >= r.inicio && hIni < r.fin) ||
            (hFin > r.inicio && hFin <= r.fin)
        );

        if (!solapa) {
            disponibles.push(`${hIni} - ${hFin}`);
        }

        hora++;
    }

    // Mostrar en modal
    const lista = document.getElementById("listaHorarios");
    lista.innerHTML = "";

    if (disponibles.length === 0) {
        lista.innerHTML = "<li>❌ No hay horarios disponibles</li>";
    } else {

        disponibles.forEach(h => {
    const li = document.createElement("li");
    li.textContent = h;

    // Al hacer clic, rellenar horas automáticamente
    li.addEventListener("click", () => {
        const [inicio, fin] = h.split(" - ");

        document.getElementById("hora_inicio").value = inicio;
        document.getElementById("hora_fin").value = fin;

        // Cerrar modal
        document.getElementById("modalHorarios").style.display = "none";
    });

    lista.appendChild(li);
});

      
    }

    document.getElementById("modalHorarios").style.display = "block";
});

// Cerrar modal
document.getElementById("cerrarModal").addEventListener("click", () => {
    document.getElementById("modalHorarios").style.display = "none";
});

window.addEventListener("click", (e) => {
    if (e.target.id === "modalHorarios") {
        document.getElementById("modalHorarios").style.display = "none";
    }
});

// =========================
// GUARDAR RESERVA
// =========================

document.getElementById("formReserva").addEventListener("submit", async function(e) {
    e.preventDefault();

    if (!validarHorarios()) return;

    const estudio = document.getElementById("studio").value;
    const fecha = document.getElementById("fecha").value;
    const inicio = document.getElementById("hora_inicio").value;
    const fin = document.getElementById("hora_fin").value;

    if (await haySolapamiento(estudio, fecha, inicio, fin)) {
        alert("❌ El horario seleccionado se solapa con otra reserva.");
        return;
    }

    // Validar horarios antes de enviar
    if (!validarHorarios()) return;

    const datos = {
        nombre: document.getElementById("nombre").value,
        studio: document.getElementById("studio").value,
        fecha: document.getElementById("fecha").value,
        correo: document.getElementById("correo").value,
        telefono: document.getElementById("telefono").value,
        hora_inicio: document.getElementById("hora_inicio").value,
        hora_fin: document.getElementById("hora_fin").value,
        comentario: document.getElementById("comentario").value
    };

    fetch("http://localhost/Proyecto_Nuevo/Api/guardar_reserva.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
    })
    .then(res => res.json())
    .then(data => alert(data.mensaje || data.error))
    .catch(err => console.error(err));

    // Limpiar formulario
    document.getElementById("formReserva").reset();
});

