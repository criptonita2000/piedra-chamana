// Mapa con Leaflet y OpenStreetMap.
// Leaflet se descarga solo cuando el mapa está por aparecer en pantalla,
// así la página abre más rápido con mala señal.

const LEAFLET = "https://unpkg.com/leaflet@1.9.4/dist/leaflet";

// "integrity" hace que el navegador rechace el archivo si alguien lo modificó.
function cargarLeaflet() {
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = `${LEAFLET}.css`;
  css.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
  css.crossOrigin = "";

  const js = document.createElement("script");
  js.src = `${LEAFLET}.js`;
  js.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
  js.crossOrigin = "";

  const cargas = [css, js].map(
    (elemento) =>
      new Promise((listo, fallo) => {
        elemento.onload = listo;
        elemento.onerror = () => fallo(new Error("No se pudo descargar Leaflet"));
      })
  );
  document.head.append(css, js);
  return Promise.all(cargas);
}

async function dibujarMapa(caja) {
  try {
    const [sitio] = await Promise.all([cargarJSON("data/sitio.json"), cargarLeaflet()]);
    if (!sitio) throw new Error("Faltan los lugares del mapa");

    caja.replaceChildren();
    const mapa = L.map(caja, {
      scrollWheelZoom: false, // para no atrapar la rueda al bajar por la página
      dragging: !L.Browser.mobile, // ni el dedo, en el celular
      zoomControl: false, // se agrega abajo, con los textos en español
    });
    L.control.zoom({ zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(mapa);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 17,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa);

    for (const lugar of sitio.mapa) {
      L.marker([lugar.lat, lugar.lng], {
        icon: L.divIcon({ className: `punto punto-${lugar.id}`, iconSize: [18, 18] }),
        alt: lugar.nombre,
        keyboard: false, // el nombre siempre se ve, no hace falta abrir nada
        interactive: false,
      })
        .bindTooltip(lugar.nombre, {
          permanent: true,
          // El bosque y el pueblo están muy cerca: cada etiqueta va a un lado distinto.
          direction: lugar.id === "bosque" ? "bottom" : "right",
          offset: lugar.id === "bosque" ? [0, 10] : [10, 0],
        })
        .addTo(mapa);
    }

    mapa.fitBounds(sitio.mapa.map((lugar) => [lugar.lat, lugar.lng]), { padding: [50, 50] });
  } catch (error) {
    console.warn("Mapa no disponible:", error);
    caja.textContent = "No se pudo cargar el mapa. Guíate por la ruta escrita en esta página.";
  }
}

const cajaMapa = document.querySelector("#mapa");
if (cajaMapa) {
  const observador = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return;
      observador.disconnect();
      dibujarMapa(cajaMapa);
    },
    { rootMargin: "300px" }
  );
  observador.observe(cajaMapa);
}
