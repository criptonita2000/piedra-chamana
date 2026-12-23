// Dibuja los productos de data/productos.json.
// El HTML trae una lista simple de nombres, que se queda si el JSON falla.

// El mensaje de WhatsApp ya va escrito y menciona el producto.
function mensajeDeProducto(producto) {
  const pedido = producto.precio ? "quiero más información" : "quiero consultar el precio";
  return `Hola, vi ${producto.en_mensaje} en la página de Sexi y ${pedido}`;
}

// Crea un elemento con su texto: crear("p", "Hola", "clase")
function crear(etiqueta, texto = "", clase = "") {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}

// Devuelve el botón de WhatsApp o, si no hay número, el texto "Contacto próximamente".
function crearContacto(numero, mensaje, nombre) {
  const url = enlaceWhatsApp(numero, mensaje);
  if (!url) return crear("p", "Contacto próximamente", "sin-contacto");

  const enlace = crear("a", "Preguntar por WhatsApp", "boton");
  enlace.href = url;
  // Con varios botones iguales, el lector de pantalla necesita saber de qué producto es cada uno.
  enlace.setAttribute("aria-label", `Preguntar por WhatsApp: ${nombre}`);
  return enlace;
}

function crearFoto(producto) {
  const caja = crear("div", "", "foto");
  caja.append(crear("p", `Foto pendiente: ${producto.nombre.toLowerCase()}`, "foto-pendiente"));
  if (!producto.foto) return caja;

  const webp = document.createElement("source");
  webp.type = "image/webp";
  webp.srcset = producto.foto.replace(/\.jpg$/, ".webp");

  const img = document.createElement("img");
  img.loading = "lazy";
  img.alt = producto.foto_alt || producto.nombre;

  const picture = document.createElement("picture");
  picture.append(webp, img);
  caja.append(picture);
  img.src = producto.foto;
  revisarFoto(img);
  return caja;
}

function crearArtesania(producto, numero) {
  const datos = crear("div");
  datos.append(crear("h3", producto.nombre));
  if (producto.descripcion) datos.append(crear("p", producto.descripcion));
  if (producto.hecho_por) datos.append(crear("p", `Quién lo hace: ${producto.hecho_por}`));
  datos.append(
    crear("p", producto.precio ? `S/ ${producto.precio}` : "Consultar precio", "precio"),
    crearContacto(numero, mensajeDeProducto(producto), producto.nombre)
  );

  const li = crear("li");
  li.append(crearFoto(producto), datos);
  return li;
}

function crearComida(producto) {
  const li = crear("li");
  li.append(crear("h3", producto.nombre));
  if (producto.descripcion) li.append(crear("p", producto.descripcion));
  if (producto.precio) li.append(crear("p", `S/ ${producto.precio}`, "precio"));
  return li;
}

async function mostrarProductos() {
  const [datos, sitio] = await Promise.all([
    cargarJSON("data/productos.json"),
    cargarJSON("data/sitio.json"),
  ]);
  const numero = sitio?.contacto?.whatsapp;

  document.querySelector("#contacto-comida").replaceChildren(
    crearContacto(
      numero,
      "Hola, vi las comidas en la página de Sexi y quiero consultar dónde probarlas y el precio",
      "comidas"
    )
  );

  if (!datos) return;
  const deCategoria = (categoria) => datos.productos.filter((p) => p.categoria === categoria);

  document
    .querySelector("#artesanias")
    .replaceChildren(...deCategoria("artesania").map((p) => crearArtesania(p, numero)));
  document.querySelector("#comidas").replaceChildren(...deCategoria("comida").map(crearComida));
}

mostrarProductos();
