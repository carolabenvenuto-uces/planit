# Framework - Express

---

[Express](https://expressjs.com/) es un framework minimalista y de código abierto para construir servidores web y APIs sobre **Node.js**. Es la "E" de los stacks MERN y MEAN y uno de los paquetes más descargados de npm. Su propósito es simplificar lo que con el módulo `http` de Node.js habría que programar a mano: definir rutas por método y URL, leer parámetros de la petición, devolver respuestas JSON y servir archivos estáticos. La versión actual es la 5, que requiere Node.js 18 o superior.

Sus características destacadas son:

- **Enrutamiento:** cada ruta se declara con el método HTTP y la URL (`app.get("/api/proveedores", ...)`), con acceso directo a los parámetros (`req.params`) y a la query string (`req.query`).
- **Middlewares:** funciones que se encadenan para procesar cada petición (servir archivos estáticos, interpretar JSON, registrar accesos, manejar errores).
- **Respuestas simples:** `res.json()` serializa un objeto y fija los encabezados; `res.status()` define el código HTTP.
- **Manejo de errores asíncronos:** desde Express 5, si una ruta `async` rechaza su promesa, el error pasa solo al middleware de errores, sin necesidad de `try/catch` en cada ruta.
- **Minimalismo:** no impone una estructura de carpetas ni una base de datos; se combina con lo que el proyecto necesite.

## Motivación y justificación

---

En el Segundo Parcial, PlanIT incorporó una arquitectura de datos asíncrona: `ApiService` consume el catálogo con `fetch`, `async`/`await`, timeout y reintento. Sin embargo, la "API" es un archivo estático (`api/proveedores.json`) publicado en GitHub Pages. Esto tiene limitaciones:

- El navegador descarga **siempre el catálogo completo**, y el filtrado por categoría y por precio (`filtrarPorCategoria`, `filtrarPorPrecioMaximo`) ocurre en el cliente.
- La **validación** de los datos se hace solo del lado del cliente (`validarProveedor`), cuando la buena práctica es validar también en el servidor.
- No es posible **guardar** nada: los eventos, el presupuesto y los invitados viven solo en `localStorage`/`sessionStorage` del navegador de cada persona.

Se eligió Express porque es la forma más directa de convertir ese JSON en una **API REST real** sin cambiar el contrato que el frontend ya consume. Como `ApiService.fetchData` ya maneja errores HTTP, de red, timeout y JSON inválido, el cliente prácticamente no se modifica: solo cambia la URL. Además, Express es la pieza que conecta a PlanIT con los stacks MERN y MEAN analizados en el [anexo](anexos.md): con el servidor en Node.js, el paso siguiente sería reemplazar el archivo JSON por una colección de MongoDB y agregar rutas `POST` para guardar los eventos de cada persona.

## Nivel de dificultad de adaptación

---

Cabe aclarar que durante la cursada el proyecto se limitó deliberadamente al frontend: las pautas de las pre-entregas excluían tecnologías de backend como Node.js. Este análisis plantea Express como el paso siguiente, una vez cerrada esa etapa.

**Dificultad: baja a media.** La API de Express es pequeña y se escribe en el mismo JavaScript que el resto del proyecto, y el equipo ya trabajó con `async`/`await`, JSON y códigos de estado HTTP en el Segundo Parcial. La curva de aprendizaje está más en los conceptos de servidor (rutas, middlewares, puertos, variables de entorno) que en el framework.

Cambios requeridos en el proyecto:

- Instalar la dependencia (`npm install express`). El repositorio ya tiene `package.json` (usado para Playwright, con `"type": "commonjs"` y Node.js 20 o superior, compatible con Express 5), así que solo se agrega `express` en `dependencies` y un script `"start": "node server.js"`.
- Crear `server.js` en la raíz, que sirve los archivos estáticos actuales (`index.html`, `css/`, `js/`, `assets/`) y expone la ruta `GET /api/proveedores`.
- Cambiar en `ApiService.obtenerProveedores` la URL `api/proveedores.json` por `api/proveedores`.
- Agregar tests de la API del servidor (por ejemplo con Jasmine en Node o con el `request` de Playwright).
- **El cambio más grande es el despliegue:** GitHub Pages solo publica archivos estáticos y no ejecuta Node.js. El servidor debe desplegarse en un servicio que corra Node.js (por ejemplo Render o Railway). La versión de GitHub Pages podría seguir consumiendo el JSON estático como alternativa.

## Ejemplo de código - "Antes y después":

---

**Antes (Vanilla JS):** [`js/api/apiService.js`, líneas 49 a 75](https://github.com/carolabenvenuto-uces/planit/blob/b7760dbaab9bbad4c7dd8e441f132020f88a7f28/js/api/apiService.js#L49-L75) (`obtenerProveedores`). El cliente pide un archivo estático completo y valida, filtra y sanitiza los datos en el navegador:

```javascript
    async obtenerProveedores() {
        const datos = await this.fetchData("api/proveedores.json");
        if (!datos || datos.version !== 1 || !Array.isArray(datos.proveedores)) {
            throw new Error("La estructura del catálogo de proveedores es inválida.");
        }
        const proveedores = datos.proveedores.filter((dato) => {
            if (this.validarProveedor(dato)) return true;
            console.warn("Se descartó un proveedor inválido:", dato);
            return false;
        }).map((dato) => ({
            nombre: this.sanitizarTexto(dato.nombre),
            categoria: this.sanitizarTexto(dato.categoria),
            precio: Validador.convertirANumero(dato.precio),
            unidad: this.sanitizarTexto(dato.unidad),
            imagen: this.sanitizarTexto(dato.imagen),
            alt: this.sanitizarTexto(dato.alt),
            descripcion: this.sanitizarTexto(dato.descripcion),
            capacidad: this.sanitizarTexto(dato.capacidad),
            zona: this.sanitizarTexto(dato.zona),
            duracion: this.sanitizarTexto(dato.duracion),
            incluye: this.sanitizarTexto(dato.incluye)
        }));
        if (proveedores.length === 0) {
            throw new Error("El catálogo no contiene proveedores válidos.");
        }
        return proveedores;
    },
```

El archivo `api/proveedores.json` lo sirve GitHub Pages tal cual: no hay código de servidor, y los filtros por categoría y precio se aplican después, en el cliente.

**Después (Express 5 sobre Node.js):**

```javascript
// server.js (nuevo, en la raíz del repositorio)
const express = require("express");
const fs = require("node:fs/promises");
const path = require("node:path");

const app = express();
const PUERTO = process.env.PORT || 3000;

// Sirve el sitio actual sin cambios: index.html, css/, js/ y assets/
app.use(express.static(__dirname));

// GET /api/proveedores?categoria=Catering&precioMaximo=10000
app.get("/api/proveedores", async (req, res) => {
    const archivo = await fs.readFile(path.join(__dirname, "api", "proveedores.json"), "utf8");
    const datos = JSON.parse(archivo);
    let proveedores = datos.proveedores;

    const { categoria, precioMaximo } = req.query;
    if (categoria) proveedores = proveedores.filter((p) => p.categoria === categoria);
    if (precioMaximo) proveedores = proveedores.filter((p) => Number(p.precio) <= Number(precioMaximo));

    res.json({ version: datos.version, proveedores });
});

// Express 5 envía aquí los errores de las rutas async (archivo ausente, JSON inválido)
app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ error: "No se pudo obtener el catálogo de proveedores." });
});

app.listen(PUERTO, () => console.log("PlanIT disponible en http://localhost:" + PUERTO));
```

```javascript
// js/api/apiService.js: el único cambio en el cliente es la URL
const datos = await this.fetchData("api/proveedores");
```

El contrato de la respuesta (`{ version, proveedores }`) no cambia, por lo que el resto de `ApiService`, los modelos y los tests del cliente siguen funcionando. Si el servidor responde con un error 500, `fetchData` ya lo convierte en el aviso con **Reintentar** que el catálogo muestra desde el Segundo Parcial ([`js/api/apiService.js`, línea 36](https://github.com/carolabenvenuto-uces/planit/blob/b7760dbaab9bbad4c7dd8e441f132020f88a7f28/js/api/apiService.js#L36)).
