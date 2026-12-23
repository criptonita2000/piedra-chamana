// Muestra el estado de la carretera a partir de data/estado-via.json.
// El HTML ya trae el aviso "Sin información reciente": si algo falla aquí, ese texto se queda.

const HORAS_DE_VIGENCIA = 48;

// Cada estado tiene texto e icono propios, para no depender solo del color.
const ESTADOS_VIA = {
  verde: { titulo: "Vía libre", icono: "M6 12.5l4 4 8-9" },
  amarillo: { titulo: "Pasar con cuidado", icono: "M12 5v9M12 18v.5" },
  rojo: { titulo: "Vía cortada", icono: "M6 6l12 12M18 6L6 18" },
};

// Decide qué mostrar. Recibe la fecha actual para poder probarla con cualquier día.
// Devuelve null si no hay un reporte vigente.
function estadoVigente(datos, ahora) {
  if (!datos || !Object.hasOwn(ESTADOS_VIA, datos.estado) || !datos.actualizado) return null;

  const horas = (ahora - new Date(datos.actualizado)) / 3600000;
  // Una fecha mal escrita da NaN y una futura da negativo: ninguna pasa esta condición.
  return horas >= 0 && horas <= HORAS_DE_VIGENCIA ? ESTADOS_VIA[datos.estado] : null;
}

// Temporada de lluvias: de diciembre a abril, según la hora de Perú.
function esTemporadaDeLluvias(ahora) {
  const mes = Number(ahora.toLocaleString("en-US", { month: "numeric", timeZone: "America/Lima" }));
  return mes === 12 || mes <= 4;
}

async function mostrarEstadoVia() {
  const aviso = document.querySelector("#estado-via");
  if (!aviso) return;

  const ahora = new Date();
  aviso.querySelector(".via-lluvias").hidden = !esTemporadaDeLluvias(ahora);

  const datos = await cargarJSON("data/estado-via.json");
  const estado = estadoVigente(datos, ahora);

  if (estado) {
    aviso.dataset.estado = datos.estado;
    aviso.querySelector(".via-titulo").textContent = estado.titulo;
    aviso.querySelector(".via-mensaje").textContent = datos.mensaje;
    aviso.querySelector(".via-icono path").setAttribute("d", estado.icono);
  }

  const fecha = new Date(datos?.actualizado ?? NaN);
  if (!Number.isNaN(fecha.getTime())) {
    const texto = fecha.toLocaleString("es-PE", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "America/Lima",
    });
    aviso.querySelector(".via-fecha").textContent = `Último reporte: ${texto}`;
  }
}

mostrarEstadoVia();
