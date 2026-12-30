# Sitio web del Teatro Municipal del Cusco

Sitio estático: no necesita base de datos ni servidor especial.

| Archivo | Para qué sirve |
|---|---|
| `index.html` | El sitio: cartelera, salas, historia, consultas y visita |
| `panel.html` | Panel para agregar, editar y quitar funciones |
| `datos/cartelera.json` | Las funciones publicadas |
| `datos/ejemplo.json` | Funciones inventadas para mostrar el diseño: abre `index.html?demo` |
| `afiches/` | Afiches que sube el panel |
| `js/config.js` | Repositorio donde publica el panel |

## Publicar en internet con GitHub Pages
En el repositorio: **Settings > Pages > Deploy from a branch > main > / (root)**.
El sitio queda en `https://antony10051810.github.io/teatro-redes/sitio/` y el panel en `.../sitio/panel.html`.
La página de enlaces del QR sigue en `https://antony10051810.github.io/teatro-redes/`.

## Crear la clave del panel (una vez)
1. En GitHub: **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. En **Repository access** elige *Only select repositories* y marca solo `teatro-redes`.
3. En **Permissions > Repository permissions > Contents** elige *Read and write*.
4. Copia la clave y guárdala en un lugar seguro. Se pega en el panel al publicar. No la escribas en ningún archivo del repositorio.

El panel está a la vista de todos, pero sin la clave nadie puede publicar.

## Probar en tu computadora
Dentro de esta carpeta: `python -m http.server 8000` y abre `http://localhost:8000`.

## Pasarlo al dominio oficial
Copia el contenido de esta carpeta al servidor de `teatro-municipal.cusco.gob.pe`.
El panel seguirá publicando en GitHub: para que el dominio oficial se actualice, el servidor debe volver a copiar `datos/` y `afiches/`.
