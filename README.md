# Piedra Chamana · Sexi, Cajamarca

Página informativa sobre el Bosque Petrificado Piedra Chamana y el distrito de Sexi, Cajamarca, Perú.
Está hecha con HTML, CSS y JavaScript, sin framework, base de datos ni servidor propio.

## 1. Ver la página en tu computadora

Abrir `index.html` con doble clic **no funciona bien**: el navegador no deja leer los JSON desde un archivo suelto.
Necesitas un servidor local. Con Python instalado, abre una terminal en esta carpeta y ejecuta:

```powershell
python -m http.server 8000
```

Luego entra a <http://localhost:8000>. Para apagarlo, presiona `Ctrl + C` en la terminal.

Si cambias algo y no lo ves, recarga con `Ctrl + F5`.

## 2. Qué hay en cada archivo

| Archivo | Para qué sirve |
| --- | --- |
| `*.html` | Las seis páginas. El menú y el pie se repiten en todas. |
| `css/estilos.css` | Diseño. Los colores están al inicio, como variables. |
| `js/main.js` | Menú, lectura de JSON, textos, contacto, fotos y próxima fiesta. |
| `js/estado-via.js` | Aviso de la carretera. |
| `js/mapa.js` | Mapa con Leaflet y OpenStreetMap. |
| `js/calendario.js` | Calendario y filtro por mes. |
| `js/productos.js` | Productos y sus botones de WhatsApp. |
| `data/*.json` | El contenido que puedes editar. |
| `img/` y `fuentes/` | Imágenes y tipos de letra. |
| `PENDIENTES.md` | Datos que faltan confirmar. Está solo en tu computadora, no en GitHub. |

## 3. Editar el contenido

Reglas de un JSON: los textos van entre comillas dobles, cada dato se separa con una coma y **no hay coma después del último**.
Si te equivocas, la página no se rompe: muestra el texto de respaldo que está en el HTML. Para revisar un archivo, pégalo en <https://jsonlint.com>.

### Poner el número de WhatsApp

En `data/sitio.json`, con el código del país (51 para Perú) y solo números:

```json
"whatsapp": "51XXXXXXXXX"
```

Los botones aparecen solos en todo el sitio. El número será público: pide permiso a su dueño.

### Actualizar el estado de la carretera

En `data/estado-via.json`:

```json
{
  "ruta": "La Colmena - Sexi",
  "estado": "amarillo",
  "mensaje": "Hay barro en algunos tramos.",
  "actualizado": "2026-12-22T08:00:00-05:00",
  "confirmado_por": "Nombre de quien avisó"
}
```

- `estado`: `verde` (vía libre), `amarillo` (pasar con cuidado), `rojo` (vía cortada) o `sin-informacion`.
- `actualizado`: año-mes-día, la letra `T`, la hora y `-05:00`, que es la hora de Perú.
- A las 48 horas el aviso vuelve solo a "Sin información reciente".
- `confirmado_por` no se muestra en la página, pero cualquiera puede leerlo en el archivo. Escribe un nombre solo con permiso.

### Confirmar una fiesta

En `data/fiestas.json`, completa `mes`, `dia_inicio` y `dia_fin` (o `null` si dura un día) y cambia `mostrar` y `confirmado` a `true`.
Aparecerá en el calendario y podrá salir como "Próxima fiesta" en el inicio.

### Cambiar un producto

En `data/productos.json`:

- `precio`: el número sin comillas, por ejemplo `80`. Con `null` dice "Consultar precio".
- `foto`: la ruta, por ejemplo `"img/poncho.jpg"`.
- `en_mensaje`: cómo se nombra en el mensaje de WhatsApp, por ejemplo `"el poncho"`.

Para agregar uno, copia una línea completa y cambia sus datos.

### Cambiar un texto

Busca en el HTML la etiqueta `data-texto`. Por ejemplo, `data-texto="bosque.que_es.texto"` sale de `data/sitio.json`, en `bosque`, `que_es`, `texto`.
Cambia el JSON y, para que el respaldo quede igual, también el HTML.

## 4. Agregar las fotos

Guarda cada foto en `img/` con su nombre, en dos versiones: `.webp` y `.jpg`. Reemplazará sola al texto "Foto pendiente".

`portada`, `palo-tendido`, `textura-fosil`, `shuyundo`, `la-torre`, `trilla`, `sombrero-1`, `artesana`, `comida`, `pueblo`

- Menos de 250 KB cada una. Puedes convertirlas y reducirlas en <https://squoosh.app>.
- Usa solo fotos propias o con permiso, y pide permiso a cada persona que aparezca.
- Antes de subir fotos de Shuyundo o La Torre, quítales la ubicación GPS. En Windows: clic derecho, Propiedades, Detalles, "Quitar propiedades e información personal".

## 5. Publicar cambios en GitHub Pages

La página se publica desde la rama `main` del repositorio `criptonita2000/piedra-chamana`, en <https://criptonita2000.github.io/piedra-chamana/>.
Para activarla la primera vez: Settings, Pages, "Deploy from a branch", rama `main` y carpeta `/ (root)`, Save.

**Desde la web:** abre el archivo en GitHub, haz clic en el lápiz, edita y guarda con "Commit changes".

**Desde tu computadora**, en esta carpeta:

```powershell
git pull
git add .
git commit -m "Describe aquí tu cambio"
git push
```

El cambio se ve en unos minutos. Si editas en los dos lados, empieza siempre con `git pull`.

Para revisar cómo se comparte, pega la dirección en <https://developers.facebook.com/tools/debug/>.
Si algún día cambias de dirección, reemplázala también en las etiquetas `og:url` y `og:image` de los seis HTML.

## 6. Agregar inglés más adelante

Crea una carpeta `en/` con una copia de los seis HTML, cambia `lang="es"` por `lang="en"` y traduce los textos.
Las rutas a `css/`, `js/`, `img/` y `data/` deberán empezar con `../`, y los JSON y los textos de los scripts necesitarán su versión en inglés.

## Licencias

- Fuentes Fraunces y Source Sans 3: SIL Open Font License (ver `fuentes/`).
- Mapa: Leaflet y © colaboradores de OpenStreetMap.
