/* reservas.js*/
/* reservas.js */

// VARIABLES GLOBALES
let paginaActual = 1;
const filasPorPagina = 8;
let datosOriginales = [];
let datosFiltrados = [];

// =========================
// CARGAR RESERVAS
// =========================
fetch("http://localhost/Proyecto_Nuevo/Api/listar_reservas.php")
    .then(res => res.json())
    .then(data => {

        // Ordenar de > a <
        data.sort((a, b) => new Date(b.fecha_res) - new Date(a.fecha_res));

        // Guardar datos originales y filtrados
        datosOriginales = data;
        datosFiltrados = [...datosOriginales];

        // Mostrar primera página
        mostrarPagina();
    })
    .catch(err => console.error("Error cargando reservas:", err));


// =========================
// MOSTRAR SOLO 8 FILAS
// =========================
function mostrarPagina() {
    const tbody = document.querySelector("#tablaReservas tbody");
    tbody.innerHTML = "";

    const inicio = (paginaActual - 1) * filasPorPagina;
    const fin = inicio + filasPorPagina;

    const paginaDatos = datosFiltrados.slice(inicio, fin);

    paginaDatos.forEach(r => {
        const fila = document.createElement("tr");

        const partes = r.fecha_res.split("-");
        const fechaFormateada = `${partes[2]}/${partes[1]}/${partes[0]}`;

        fila.innerHTML = `
            <td>${r.nombre}</td>
            <td>${r.studio}</td>
            <td>${fechaFormateada}</td>
            <td>${r.hora_ini}</td>
            <td>${r.hora_fin}</td>
            <td>${r.telefono}</td>
            <td>${r.email}</td>
            <td>${r.comentario || ""}</td>
        `;

        tbody.appendChild(fila);
    });

    actualizarBotones();
}


// =========================
// BOTONES DE PAGINACIÓN
// =========================
document.getElementById("btnAnterior").addEventListener("click", () => {
    if (paginaActual > 1) {
        paginaActual--;
        mostrarPagina();
    }
});

document.getElementById("btnSiguiente").addEventListener("click", () => {
    const totalPaginas = Math.ceil(datosFiltrados.length / filasPorPagina);
    if (paginaActual < totalPaginas) {
        paginaActual++;
        mostrarPagina();
    }
});

function actualizarBotones() {
    const totalPaginas = Math.ceil(datosFiltrados.length / filasPorPagina);
    document.getElementById("numPagina").textContent =
        `Página ${paginaActual} de ${totalPaginas}`;
}


// =========================
// FILTROS
// =========================
const filtroEstudio = document.getElementById("filtroEstudio");
const filtroFecha = document.getElementById("filtroFecha");

function aplicarFiltros() {
    const estudio = filtroEstudio.value;
    const fechaSeleccionada = filtroFecha.value;

    datosFiltrados = datosOriginales.filter(r => {
        const partes = r.fecha_res.split("-");
        const fechaFormateada = `${partes[0]}-${partes[1]}-${partes[2]}`;

        const coincideEstudio = estudio === "" || r.studio === estudio;
        const coincideFecha = fechaSeleccionada === "" || fechaSeleccionada === fechaFormateada;

        return coincideEstudio && coincideFecha;
    });

    paginaActual = 1;
    mostrarPagina();
}

filtroEstudio.addEventListener("change", aplicarFiltros);
filtroFecha.addEventListener("change", aplicarFiltros);


// =========================
// EXPORTAR A EXCEL
// =========================
document.getElementById("btnExportarExcel").addEventListener("click", function () {
    const filas = document.querySelectorAll("#tablaReservas tbody tr");
    const datos = [];

    filas.forEach(fila => {
        if (fila.style.display !== "none") {
            const celdas = fila.querySelectorAll("td");

            datos.push({
                Nombre: celdas[0].innerText,
                Estudio: celdas[1].innerText,
                Fecha: celdas[2].innerText,
                Inicio: celdas[3].innerText,
                Fin: celdas[4].innerText,
                Telefono: celdas[5].innerText,
                Email: celdas[6].innerText,
                Comentario: celdas[7].innerText
            });
        }
    });

    const ws = XLSX.utils.json_to_sheet(datos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Reservas Filtradas");

    XLSX.writeFile(wb, "reservas_filtradas.xlsx");
});
