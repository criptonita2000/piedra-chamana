// Código común a todas las páginas: menú, carga de JSON, textos, contacto, fotos y próxima fiesta.

// Guarda cada lectura, para no pedir dos veces el mismo archivo en una página.
const lecturas = {};

function cargarJSON(ruta) {
  lecturas[ruta] ??= leerJSON(ruta);
  return lecturas[ruta];
}

// Lee un archivo JSON. Si falla, devuelve null en vez de romper la página:
// quien la llame decide qué hacer (normalmente, dejar el texto del HTML).
async function leerJSON(ruta) {
  try {
    const respuesta = await fetch(ruta, { cache: "no-cache" }); // pregunta siempre si hay una versión nueva
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
    return await respuesta.json();
  } catch (error) {
    console.warn(`No se pudo cargar ${ruta}:`, error);
    return null;
  }
}

// Arma el enlace de WhatsApp con el mensaje ya escrito.
// Devuelve null si no hay número, para no crear un enlace falso.
function enlaceWhatsApp(numero, mensaje) {
  const soloDigitos = String(numero || "").replace(/\D/g, "");
  if (!soloDigitos) return null;
  return `https://wa.me/${soloDigitos}?text=${encodeURIComponent(mensaje)}`;
}

function iniciarMenu() {
  const boton = document.querySelector(".menu-boton");
  const menu = document.querySelector("#menu");

  function cambiarMenu(abierto) {
    // aria-expanded informa al lector de pantalla; el CSS también lo usa para mostrar el menú.
    boton.setAttribute("aria-expanded", String(abierto));
  }

  boton.addEventListener("click", () => {
    cambiarMenu(boton.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && boton.getAttribute("aria-expanded") === "true") {
      cambiarMenu(false);
      boton.focus();
    }
  });

  // Cierra el menú cuando el foco del teclado sale de él.
  menu.addEventListener("focusout", (evento) => {
    const destino = evento.relatedTarget;
    if (destino && destino !== boton && !menu.contains(destino)) cambiarMenu(false);
  });
}

// Busca un valor por su ruta: leerRuta(sitio, "bosque.que_es.texto")
function leerRuta(objeto, ruta) {
  return ruta.split(".").reduce((valor, clave) => valor?.[clave], objeto);
}

// Los elementos con data-texto toman su contenido de sitio.json.
// El HTML guarda una copia, que se queda si el JSON falla o le falta ese texto.
function ponerTextos(sitio) {
  for (const elemento of document.querySelectorAll("[data-texto]")) {
    const texto = leerRuta(sitio, elemento.dataset.texto);
    if (typeof texto === "string" && texto) elemento.textContent = texto;
  }
}

// El HTML ya dice "Contacto próximamente". Solo se reemplaza si hay número.
// El valor de data-contacto es la clase del enlace: data-contacto="boton" lo pinta como botón.
function ponerContacto(contacto) {
  const url = enlaceWhatsApp(contacto?.whatsapp, contacto?.mensaje ?? "");
  if (!url) return;

  for (const lugar of document.querySelectorAll("[data-contacto]")) {
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.className = lugar.dataset.contacto;
    enlace.textContent = "Escribir por WhatsApp";
    lugar.replaceChildren(enlace);
  }
}

async function mostrarSitio() {
  const sitio = await cargarJSON("data/sitio.json");
  if (!sitio) return;
  ponerTextos(sitio);
  ponerContacto(sitio.contacto);
}

// Mientras una foto no exista, se ve el texto "Foto pendiente" que está debajo.
// Si solo falta la versión WebP, se intenta con la JPG.
function revisarFoto(img) {
  const caja = img.closest(".foto");

  const alCargar = () => caja.querySelector(".foto-pendiente").remove();
  const alFallar = () => {
    const webp = caja.querySelector("source");
    if (webp) webp.remove(); // el navegador vuelve a intentar con la JPG
    else img.remove();
  };

  img.addEventListener("load", alCargar, { once: true });
  img.addEventListener("error", alFallar);

  // Puede haber terminado antes de que este código empezara a escuchar.
  if (img.complete) img.naturalWidth > 0 ? alCargar() : alFallar();
}

// Busca la fiesta confirmada más cercana. Recibe la fecha de hoy para poder probarla.
function proximaFiesta(fiestas, hoy) {
  const inicioDeHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

  return fiestas
    .filter((fiesta) => fiesta.confirmado && fiesta.mes && fiesta.dia_inicio)
    .map((fiesta) => {
      const enAnio = (anio, dia) => new Date(anio, fiesta.mes - 1, dia);
      const ultimoDia = fiesta.dia_fin ?? fiesta.dia_inicio;
      let anio = hoy.getFullYear();
      if (enAnio(anio, ultimoDia) < inicioDeHoy) anio += 1; // la de este año ya pasó
      return { ...fiesta, inicio: enAnio(anio, fiesta.dia_inicio), fin: enAnio(anio, ultimoDia) };
    })
    .sort((a, b) => a.inicio - b.inicio)[0];
}

async function mostrarProximaFiesta() {
  const bloque = document.querySelector("#proxima-fiesta");
  if (!bloque) return;

  const datos = await cargarJSON("data/fiestas.json");
  const fiesta = datos && proximaFiesta(datos.fiestas, new Date());
  if (!fiesta) return; // el bloque ya está oculto en el HTML

  const formato = new Intl.DateTimeFormat("es-PE", { dateStyle: "long" });
  bloque.querySelector(".fiesta-nombre").textContent = fiesta.nombre;
  bloque.querySelector(".fiesta-fecha").textContent = formato.formatRange(fiesta.inicio, fiesta.fin);
  bloque.hidden = false;
}

iniciarMenu();
document.querySelectorAll(".foto img").forEach(revisarFoto);
mostrarSitio();
mostrarProximaFiesta();
