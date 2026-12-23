// Calendario de fiestas y faenas del campo, con filtro por mes.
// El HTML ya trae la lista completa: si el JSON falla, se queda esa lista sin filtro.

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

// [7, 8] -> "Julio y agosto"; [1, 2, 3] -> "Enero a marzo"
function nombrarMeses(meses) {
  const primero = MESES[meses[0] - 1];
  if (meses.length === 1) return primero;
  const ultimo = MESES[meses.at(-1) - 1].toLowerCase();
  return `${primero} ${meses.length === 2 ? "y" : "a"} ${ultimo}`;
}

function fechaDeFiesta(fiesta) {
  const mes = MESES[fiesta.mes - 1];
  if (!fiesta.confirmado || !fiesta.dia_inicio) return `${mes}. Fecha por confirmar`;

  const { dia_inicio: inicio, dia_fin: fin } = fiesta;
  const dias = fin && fin !== inicio ? `${inicio} ${fin === inicio + 1 ? "y" : "al"} ${fin}` : inicio;
  return `${dias} de ${mes.toLowerCase()}`;
}

// Junta fiestas y faenas en una sola lista ordenada por mes.
// Quedan fuera las fiestas con "mostrar": false y las que no tienen mes.
function armarCalendario({ fiestas, actividades }) {
  return [
    ...fiestas
      .filter((fiesta) => fiesta.mostrar && fiesta.mes)
      .map((fiesta) => ({ ...fiesta, meses: [fiesta.mes], cuando: fechaDeFiesta(fiesta) })),
    ...actividades.map((faena) => ({ ...faena, cuando: nombrarMeses(faena.meses) })),
  ].sort((a, b) => a.meses[0] - b.meses[0]);
}

function crearEvento(evento) {
  const li = document.createElement("li");
  for (const [etiqueta, contenido] of [["p", evento.cuando], ["h3", evento.nombre], ["p", evento.texto]]) {
    if (!contenido) continue;
    const elemento = document.createElement(etiqueta);
    elemento.textContent = contenido;
    li.append(elemento);
  }
  return li;
}

async function iniciarCalendario() {
  const datos = await cargarJSON("data/fiestas.json");
  if (!datos) return;

  const eventos = armarCalendario(datos);
  const lista = document.querySelector("#eventos");
  const aviso = document.querySelector("#calendario-aviso");
  const filtro = document.querySelector("#filtro-mes");

  function mostrarMes(mes) {
    const delMes = mes ? eventos.filter((evento) => evento.meses.includes(mes)) : eventos;
    lista.replaceChildren(...delMes.map(crearEvento));

    const lugar = mes ? `en ${MESES[mes - 1].toLowerCase()}` : "en todo el año";
    aviso.textContent = delMes.length
      ? `${delMes.length} ${delMes.length === 1 ? "actividad" : "actividades"} ${lugar}`
      : `Todavía no tenemos actividades ${lugar}. Prueba con otro mes.`;

    // aria-pressed dice cuál botón está elegido; el CSS lo usa para pintarlo.
    for (const boton of filtro.children) {
      boton.setAttribute("aria-pressed", String(Number(boton.value) === mes));
    }
  }

  ["Todo el año", ...MESES].forEach((nombre, mes) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.value = mes; // 0 es "Todo el año"
    boton.textContent = nombre;
    boton.addEventListener("click", () => mostrarMes(mes));
    filtro.append(boton);
  });

  filtro.hidden = false;
  mostrarMes(0);
}

iniciarCalendario();
