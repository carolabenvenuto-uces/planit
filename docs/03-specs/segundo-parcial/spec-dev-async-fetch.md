# Especificación Técnica (Spec) - Desarrolladora JS Asíncrono (Fetch & APIs)

- **Proyecto:** PlanIT - Plataforma All-in-One de Organización & Experiencias
- **Entrega:** Segundo Parcial
- **Rol:** Desarrolladora JS Asíncrono - Fetch & APIs
- **Responsable:** Carola Benvenuto (@carolabenvenuto-uces)
- **Rama:** `feature/dev-async-fetch-api`
- **Issue principal:** [#138](https://github.com/carolabenvenuto-uces/planit/issues/138)
- **Fecha:** 25 de noviembre de 2026

---

## MOMENTO 1: Planificación Previa (ANTES de escribir código)

### 1. Qué se va a hacer
Incorporar consumo asíncrono de datos a PlanIT: el catálogo de proveedores, que hoy está escrito a mano en `js/script.js` (`DATOS_SEMILLA.catalogo` y `PRESENTACION_PROVEEDORES`), pasa a cargarse desde un archivo JSON estático mediante `fetch` y promesas. Los datos recibidos se validan y sanitizan, se procesan con funciones de orden superior y se convierten en instancias de las clases POO existentes (`Proveedor` y `CatalogoProveedores`). La sección Catálogo muestra estados de carga, éxito y error, con mensajes amigables y un fallback para que la app siga funcionando si la carga falla.

El acceso a datos queda en un módulo dedicado, `js/api/apiService.js`, separado del controlador (`js/script.js`), que solo se encarga de pedir los datos y de reflejar cada estado en el DOM.

> **Ubicación del spec:** el árbol de carpetas de la consigna muestra este archivo dentro de `actividad-obligatoria-3/`, pero corresponde a la carpeta nueva `docs/03-specs/segundo-parcial/`, junto con los demás specs del parcial.

### 2. Selección y justificación de la API
Se usa un **archivo JSON estático propio en `api/proveedores.json`**, opción que la consigna admite (*"o archivo JSON estático en carpeta /api"*).

| Alternativa | Por qué no se eligió |
| --- | --- |
| APIs públicas genéricas (JSONPlaceholder, TheCocktailDB, etc.) | Sus datos no pertenecen al dominio de PlanIT (eventos, proveedores, presupuestos): habría que forzar una equivalencia artificial. |
| MockAPI u otro servicio externo | Agrega una dependencia de un tercero (disponibilidad, límites de uso, cuentas) para una entrega de 3 días. |

Ventajas del JSON estático:
- Contiene **datos reales del dominio**: los mismos proveedores que hoy están hardcodeados, que pasan a tener una única fuente de verdad.
- Hace el **catálogo extensible**: agregar un proveedor solo requiere sumarlo al JSON, sin tocar el código.
- Se sirve desde el **mismo origen** que el sitio en GitHub Pages: no hay problemas de CORS ni claves de API.
- Permite que el Tester pruebe los casos de error de forma reproducible (simulando respuestas en `api.spec.js`).

**Limitación conocida:** `fetch` no puede leer archivos locales si se abre `index.html` con `file://`. En ese caso se usa el fallback de la sección 5, y el flujo completo se verifica con un servidor local o en GitHub Pages.

### 3. Estructura de los datos
`api/proveedores.json` tendrá un objeto con versión y la lista de proveedores, con los campos del modelo (`nombre`, `categoria`, `precio`, `unidad`) y los de presentación que hoy viven en `PRESENTACION_PROVEEDORES`:

```json
{
  "version": 1,
  "proveedores": [
    {
      "nombre": "Gourmet Finger Food",
      "categoria": "Catering",
      "precio": 3500,
      "unidad": "pax",
      "imagen": "catalogo-gourmet-finger-food.jpg",
      "alt": "Mesa de catering con bandejas de mini sándwiches y bocados en varios niveles",
      "descripcion": "Selección premium fría y caliente para recepción.",
      "capacidad": "Hasta 200 pax",
      "zona": "Zona Norte GBA",
      "duracion": "4 horas",
      "incluye": "Finger food frío y caliente, montaje y reposición"
    }
  ]
}
```

### 4. Diseño del servicio (`js/api/apiService.js`)
Objeto global `ApiService`, cargado como script clásico en `index.html` y en `js/test/test-runner.html`, igual que el resto de los módulos del proyecto. El ejemplo de la consigna usa `export default`, pero el proyecto carga todos sus archivos como scripts clásicos; usar módulos ES6 solo en este archivo rompería la carga del test runner.

| Función | Responsabilidad |
| --- | --- |
| `async fetchData(url, opciones)` | `fetch` genérico: verifica `response.ok` (lanza `Error("HTTP error! status: …")`), parsea el JSON y distingue errores HTTP, de red y de formato. Incluye un reintento ante errores de red. |
| `async obtenerProveedores()` | Pide `api/proveedores.json`, valida la estructura y devuelve los proveedores ya sanitizados. |
| `validarProveedor(dato)` / `sanitizarTexto(texto)` | Descartan registros sin nombre, categoría o precio válido y limpian textos (espacios, tipos, valores fuera de rango) antes de usarlos. |
| `aCatalogo(datos)` | **`map`**: convierte cada registro válido en una instancia de `Proveedor` y arma un `CatalogoProveedores`. |
| `filtrarPorCategoria(proveedores, categoria)` / `filtrarPorPrecioMaximo(...)` | **`filter`**: filtros reutilizables sobre la colección. |
| `resumirCatalogo(proveedores)` | **`reduce`**: cantidad de proveedores por categoría y rango de precios (mínimo y máximo), para mostrar un resumen en la sección Catálogo. |

El servicio **no manipula el DOM**: devuelve datos o lanza un `Error`. El controlador (`js/script.js`) decide qué estado mostrar.

### 5. Estados de carga y manejo de errores
| Estado | Qué ve la usuaria (sección Catálogo) |
| --- | --- |
| `loading` | Spinner de Bootstrap con el texto "Cargando proveedores…" en `#contenedor-catalogo`, anunciado con `aria-live="polite"`; búsqueda y filtro deshabilitados mientras tanto. |
| `success` | Tarjetas del catálogo renderizadas con los datos del JSON y el resumen calculado con `reduce`. |
| `error` | Aviso amigable ("No pudimos cargar el catálogo actualizado. Te mostramos la versión guardada.") con un botón **Reintentar**. |

- Todas las operaciones asíncronas usan `try/catch`.
- **Fallback:** si la carga falla después del reintento, se muestran los datos de `DATOS_SEMILLA`, para que el catálogo nunca quede vacío.
- Los mensajes de error técnicos (status HTTP, detalle de red) quedan en la consola para depuración, nunca en la UI.

### 6. Integración con la arquitectura existente
- **Clases POO:** los datos se transforman en `Proveedor` y `CatalogoProveedores` (`js/models/`), que mantienen sus validaciones internas. Un registro que no supere esas validaciones se descarta y se informa en la consola, sin romper la carga del resto.
- **Controlador (`js/script.js`):** reemplaza el catálogo hardcodeado por la llamada a `ApiService.obtenerProveedores()`, manteniendo la búsqueda y el filtro por categoría actuales.
- **Storage:** el catálogo no forma parte del estado persistido del evento. Si se decide guardar la última versión cargada como caché, se hará **extendiendo la fachada `ServicioPersistenciaEvento`**, que es el único punto del sistema que conoce las claves del storage, y se coordinará con el Desarrollador JS Storage.
- **Librería externa:** si la librería elegida usa datos del catálogo (por ejemplo, un gráfico), consume la salida de `resumirCatalogo()`.

### 7. Coordinación con el Tester QA/JS
Casos propuestos para `js/test/api.spec.js`, simulando `fetch` con `spyOn(window, "fetch")`:
1. Respuesta exitosa: `obtenerProveedores()` devuelve los proveedores del JSON.
2. Error HTTP (404/500): se lanza un `Error` con el status.
3. Error de red (`fetch` rechazado): se reintenta una vez y luego se lanza el error.
4. JSON con estructura inválida o registros incompletos: se descartan los inválidos.
5. Procesamiento: `aCatalogo()` (`map`), filtros (`filter`) y `resumirCatalogo()` (`reduce`) con datos conocidos.
6. Integración con el DOM: estados de carga, éxito, error y fallback en la sección Catálogo.

Además, el **Lighthouse baseline** se corre sobre `develop` antes del merge de esta PR.

### 8. Herramientas a utilizar
- **GitHub Copilot en modo Agente**, con `js/script.js`, `js/models/Proveedor.js`, `js/models/CatalogoProveedores.js`, `index.html` y este spec como contexto, para generar `js/api/apiService.js` y la integración con el controlador. Se eligió para mantener el mismo flujo de trabajo de la Actividad Obligatoria N° 4.
- **Servidor local** (por ejemplo, la extensión Live Server de VS Code) para probar `fetch` fuera de `file://`, y **GitHub Pages** para la verificación final.

### 9. Criterios de Aceptación (Checklist)
- [ ] `spec-dev-async-fetch.md` commiteado antes que cualquier código.
- [ ] API seleccionada (JSON estático en `api/proveedores.json`) y decisión técnica documentada.
- [ ] Funciones asíncronas con `fetch` y promesas en `js/api/apiService.js`, con JSDoc.
- [ ] Estados de carga, éxito y error con feedback visual en la sección Catálogo.
- [ ] Datos integrados dinámicamente al DOM.
- [ ] `map`, `filter` y `reduce` aplicados al procesamiento del catálogo.
- [ ] Validación y sanitización de los datos recibidos.
- [ ] `try/catch` en las operaciones asíncronas, mensajes amigables y fallback a los datos semilla.
- [ ] Datos convertidos en instancias de `Proveedor` y `CatalogoProveedores`.
- [ ] Servicio separado del controlador, sin manipulación del DOM.
- [ ] Casos de test coordinados con el Tester QA/JS.
- [ ] Contribución registrada en `changelog.md` con links a la PR y a la issue.

---

## MOMENTO 2: Evidencia de Cierre (AL FINALIZAR)

### 1. Prompt utilizado y ajustes manuales
La implementación se generó con **GitHub Copilot en modo Agente** en VS Code, con el spec, `js/script.js`, `js/models/Proveedor.js`, `js/models/CatalogoProveedores.js`, `index.html`, `js/test/test-runner.html` y `js/test/script.spec.js` como contexto.

**Prompt principal:**

```text
Sos un desarrollador JS asíncrono trabajando en PlanIT. Seguí ESTRICTAMENTE el spec adjunto
docs/03-specs/segundo-parcial/spec-dev-async-fetch.md (MOMENTO 1). No modifiques el spec.

Tareas:
1. Crear api/proveedores.json con { "version": 1, "proveedores": [...] } migrando los proveedores
   que hoy están hardcodeados en DATOS_SEMILLA.catalogo y PRESENTACION_PROVEEDORES de js/script.js
   (campos: nombre, categoria, precio, unidad, imagen, alt, descripcion, capacidad, zona, duracion, incluye).
2. Crear js/api/apiService.js como script clásico (SIN import/export) que exponga un objeto global
   ApiService con: fetchData, obtenerProveedores (con un reintento), validarProveedor, sanitizarTexto,
   aCatalogo (map), filtrarPorCategoria y filtrarPorPrecioMaximo (filter) y resumirCatalogo (reduce).
   El servicio NO toca el DOM. JSDoc en español.
3. En js/script.js: carga asíncrona del catálogo con ApiService, estados de carga (spinner con
   aria-live), éxito y error (mensaje + botón "Reintentar"), fallback a DATOS_SEMILLA y try/catch,
   sin romper presupuesto, invitados ni persistencia.
4. Cargar js/api/apiService.js en index.html y en js/test/test-runner.html antes de js/script.js.
5. En js/test/script.spec.js, adaptar SOLO el beforeEach del catálogo para que espere (await)
   a construirCatalogo.
6. Sin librerías externas ni ES modules; no tocar ServicioPersistenciaEvento, los modelos POO,
   plan.md ni el changelog.
```

**Prompt de corrección:**

```text
1. js/test/test-runner.html: revertí todos tus cambios. El ÚNICO cambio respecto del original debe
   ser agregar <script src="../api/apiService.js"></script> justo antes de <script src="../script.js"></script>.
2. js/script.js: en el estado de éxito del catálogo, mostrar un resumen breve calculado con
   ApiService.resumirCatalogo() (cantidad y rango de precios por categoría). No mostrarlo en el
   estado de error/fallback. No cambiar nada más del controlador.
```

**Ajustes manuales y decisiones:**
- **Archivos descartados de la primera respuesta del agente.** Copilot modificó 13 archivos; se conservaron los 6 que corresponden a este rol (`api/proveedores.json`, `js/api/apiService.js`, `js/script.js`, `index.html`, `js/test/test-runner.html` y `js/test/script.spec.js`). Se descartaron `js/test/api.spec.js`, `js/test/servidor-local.js`, `run-jasmine.js`, `open-runner.js`, `take-screenshots.js`, `testing-doc.md` y `README.md`, porque pertenecen a los roles de Tester QA/JS y de Coordinación.
- **`test-runner.html`.** El agente había agregado un `<base href>`, reescrito todas las rutas y cargado `api.spec.js` (descartado, lo que generaba un 404). Con el prompt de corrección quedó un único cambio: la línea de `apiService.js`.
- **Resumen con `reduce`.** La primera versión no usaba `resumirCatalogo()` en la vista. Se agregó el resumen en el estado de éxito, como define la sección 5.
- **Herramienta.** Una primera versión se había generado con Copilot Chat desde github.com, porque Copilot Chat no está disponible en vscode.dev y la cuota de Codespaces estaba agotada. Se descartó con `git reset` para respetar la herramienta definida en la sección 8, y se regeneró con Copilot en modo Agente en VS Code.
- **Identidad de Git.** El primer commit local se registró con un mail asociado a otra cuenta de GitHub. Se configuró la identidad del repositorio (`git config user.name/user.email`, sin `--global`) y se corrigió el autor con `git commit --amend --reset-author`.
- La revisión de los diffs antes de cada commit se hizo con asistencia de Claude (Anthropic).

**Prompt de corrección tras la autorrevisión de la PR (rol Coordinación):**

```text
1. Reintento (alinear con el spec, sección 4): mover el reintento a fetchData; si fetch() es
   rechazado (error de red), reintentar UNA sola vez. Los errores HTTP y de JSON inválido NO se
   reintentan. obtenerProveedores() llama a fetchData una sola vez.
2. JSON vacío: si no queda ningún proveedor válido, lanzar un Error para que el controlador use
   el fallback.
3. Timeout: abortar la solicitud a los 8 segundos con AbortController; se trata como error de red.
4. Estabilidad visual (Lighthouse/CLS): altura mínima en el estado de carga del catálogo.
```

**Ajustes derivados de la autorrevisión:**
- **Reintento según la sección 4.** La primera versión reintentaba en `obtenerProveedores()` ante cualquier error (incluidos HTTP 404/500 y JSON inválido). Se movió a `fetchData()` y solo se aplica a errores de red, de modo que los casos de error HTTP y de red del Tester quedan separados.
- **Catálogo vacío.** Un JSON sin proveedores válidos lanza un `Error` y activa el fallback, para que el catálogo nunca quede vacío (sección 5).
- **Timeout.** Cada solicitud se aborta a los 8 segundos con `AbortController` y cuenta como error de red, para que el spinner no quede indefinidamente.
- **Estabilidad visual.** El estado de carga reserva una altura mínima (`minHeight` de 420 px) para reducir el salto de layout (CLS) en la auditoría Lighthouse post-fetch.
- **Estados de carga en el controlador.** El ejemplo de la consigna ubica `showLoading`, `hideLoading` y `showError` dentro de `ApiService`. En PlanIT esos estados se manejan en `js/script.js` para que el servicio no dependa del DOM, siguiendo la pauta de la consigna de "mantener separación de responsabilidades (fetch en módulo dedicado)".

**Resultado:** test runner con **330 specs, 0 failures**. Con Live Server, el catálogo se carga desde `api/proveedores.json` y muestra el resumen y las 3 tarjetas ([captura](evidencias/evidencia-fetch-catalogo.png)). Al abrir con `file://`, el `fetch` falla y se usa el fallback con el aviso y el botón Reintentar, como se anticipó en la sección 2.

**Ajustes manuales derivados de la review de la Coordinadora (PR #147):**

La review de la Coordinadora/DevOps verificó la implementación con 13 escenarios E2E (respuesta correcta, vacía, 404, 500, sin red, lenta, timeout, JSON malformado, HTML inyectado, doble clic en Reintentar, cargas concurrentes y recarga) y marcó un solo cambio bloqueante. Las correcciones se hicieron como ajustes manuales en el editor web de GitHub, con asistencia de Claude (Anthropic), sin un nuevo prompt de Copilot:

- **B1 (bloqueante): stub de `fetch` en el test runner.** `run-jasmine.js` abre `test-runner.html` con `file://`, donde `fetch` no funciona: cada carga del catálogo caía al fallback y dejaba errores en la consola, por lo que `npm test` terminaba con exit 1. Se agregó en `js/test/test-runner.html`, antes de `apiService.js`, un stub que responde `api/proveedores.json` con un fixture igual al archivo real y deja pasar el resto de las solicitudes. Así los specs del catálogo recorren el camino de éxito y `api.spec.js` puede reemplazarlo con `spyOn(window, "fetch")`. El archivo es del rol Tester: el cambio se limitó al stub, con el OK explícito de la Coordinadora en la review.
- **JSDoc de `construirCatalogo`.** `let versionCargaCatalogo` quedaba entre el bloque JSDoc y la función. Se movió arriba, con su propio comentario.
- **Promesas sin manejar.** Las dos llamadas a `construirCatalogo` (carga inicial y botón Reintentar) pasan por `iniciarCargaCatalogo()`, que agrega un `.catch` y muestra el error en el aviso general si fallara también el fallback.
- **Imagen del modal en pantallas de alta densidad.** Las tarjetas usan la versión de 450 px (#143), pero el modal ahora recibe la imagen original mediante `obtenerImagenModal()`, que quita el sufijo `-450w`.
- **Sanitización.** `sanitizarTexto` elimina primero los bloques `<script>` y `<style>` completos, para que su contenido no quede visible como texto.
- **Timeout.** Se redujo de 8 a 5 segundos por intento (10 s como máximo antes del fallback, en lugar de 16 s).
- **Formato.** Se quitó una línea en blanco sobrante en `configurarFlujoCatalogo`.

**Mejoras sugeridas que no se aplicaron:** el mensaje del catálogo vacío se mantiene porque es el comportamiento definido en la sección 5; `validarProveedor` se mantiene separado del constructor de `Proveedor` porque valida antes de sanitizar y de construir el modelo; y `precioPromedio` se conserva en `resumirCatalogo()` porque puede usarlo el rol de Librerías Externas.

**Deuda técnica registrada:** los datos de presentación de los proveedores están en `api/proveedores.json` y también en `PRESENTACION_PROVEEDORES` (`js/script.js`), que se usa como fallback. Cualquier cambio de presentación (por ejemplo, los nombres de imagen de #143) debe hacerse en los dos lugares.

**Verificación:** el test runner servido por HTTP da **330 specs, 0 failures**, sin errores de `fetch` en la consola y con el catálogo cargado por el camino de éxito (resumen y 3 tarjetas). Las dos excepciones de Bootstrap que aparecen en la consola (`Cannot read properties of null (reading 'classList')` en el Toast) se reproducen igual en `develop` con la misma semilla, así que no las introduce esta PR.

#### Ajuste por RC7 (Fase 2)

> Nota agregada en la Fase 2 (PR #158, issue [#167](https://github.com/carolabenvenuto-uces/planit/issues/167), junto con [#151](https://github.com/carolabenvenuto-uces/planit/issues/151)). El texto anterior de este spec se conserva como registro histórico: la sección 5 del MOMENTO 1 ("Fallback … para que el catálogo nunca quede vacío"), el punto "Fallback" de la sección 2 y la deuda técnica de `PRESENTACION_PROVEEDORES` quedan **reemplazados** por lo que sigue.

**Observación del docente (RC7):** el catálogo debe tener una fuente única de datos, el JSON de `api/` consumido con `fetch`. El fallback no puede conservar una lista paralela de proveedores, nombres, precios, imágenes y atributos.

**Fuente única.** Se eliminaron `DATOS_SEMILLA.catalogo` y `PRESENTACION_PROVEEDORES` de `js/script.js`. `DATOS_SEMILLA` conserva solo el presupuesto y los invitados del evento de ejemplo. Todo lo que muestran las tarjetas, el modal de detalle y "Sumar al Evento" (nombre, categoría, precio, unidad, imagen, alt, descripción, capacidad, zona, duración e incluye) sale del registro de `api/proveedores.json` devuelto por `ApiService.obtenerProveedores()`. `obtenerPresentacionProveedores()` asocia cada `Proveedor` con su registro. En el controlador solo queda la carpeta de las imágenes (`RUTA_IMAGENES_CATALOGO`), y el JSON trae el nombre de cada archivo. El JSON ya tenía todos esos campos, así que no hubo que cambiarlo.

**Nuevo fallback.** Si la carga falla después del reintento (404, 500, red, timeout, JSON inválido, estructura inválida o catálogo sin proveedores válidos), o si falla el procesamiento o el render de las tarjetas:
- no se muestra ningún proveedor: `estadoApp.catalogo` queda como un `CatalogoProveedores` vacío y no hay tarjetas;
- el spinner se reemplaza, dentro de `#contenedor-catalogo`, por el aviso "No pudimos cargar el catálogo de proveedores. Revisá tu conexión e intentá de nuevo." con el botón **Reintentar** (`renderErrorCatalogo()`);
- el detalle técnico se registra solo con `console.error`. No aparece en `#aviso-app` ni en ningún otro lugar de la pantalla (#151);
- la búsqueda y el filtro quedan deshabilitados, el selector de categoría vuelve a "Todas", y el contador y el aviso de "sin coincidencias" se vacían;
- el gráfico de barras muestra su aviso ("El gráfico estará disponible cuando se cargue el catálogo.") mediante `pintarGrafico()`;
- **Reintentar** vuelve a pedir el JSON y, si la API responde bien, carga el catálogo completo.

**#151 (spinner colgado y mensaje técnico).** El procesamiento y el render del catálogo pasaron a estar dentro del `try` de `construirCatalogo()`, así que un error en cualquiera de esos pasos también lleva al estado de error. El `.catch` de `iniciarCargaCatalogo()` ya no escribe `error.message` en `#aviso-app`. Ahora registra el error en la consola y vuelve a mostrar el aviso. Si tampoco puede mostrar el aviso, igual vacía el contenedor para que no quede el spinner. Con el mismo criterio, `filtrarCatalogo()` ya no muestra el `error.message` en `#aviso-app`.

**Sin cambios en** `js/api/apiService.js` ni en `js/models/`.

**Tests (rol Tester):** API-14 se reescribió para los 6 escenarios de error: 0 tarjetas, aviso con Reintentar, sin spinner ni texto técnico, `#aviso-app` oculto y controles deshabilitados. Se agregaron API-15 (todo lo renderizado sale del JSON, sin listas paralelas), API-16 (#151: error inesperado en el procesamiento, en el render y en el propio aviso, sin promesas sin manejar) y API-17 (Reintentar exitoso). REG-03 suma un caso con la API caída, y LIB-06 verifica el aviso del gráfico en el estado de error. Resultado: `npm test`, 354 specs, 0 failures.

### 2. Integración con clases POO y con Storage
- **POO:** `ApiService.aCatalogo()` usa `map` para convertir cada registro en una instancia de `Proveedor` (cuyo constructor valida los datos) y los agrega a un `CatalogoProveedores`. Los registros que el modelo rechaza se descartan y se informan en la consola, sin cortar la carga del resto. La búsqueda por texto sigue usando `CatalogoProveedores.buscar()`, y el filtro por categoría pasa a usar `ApiService.filtrarPorCategoria()` (`filter`).
- **Fallback:** si la carga falla después del reintento, el controlador reconstruye el catálogo con `CatalogoProveedores.fromJSON(DATOS_SEMILLA.catalogo)`. *(Reemplazado por RC7, Fase 2: el catálogo queda vacío y se muestra el aviso con Reintentar. Ver "Ajuste por RC7 (Fase 2)" en la sección 1.)*
- **Storage:** no se modificó. El catálogo no forma parte del estado persistido del evento y no se implementó caché, así que `ServicioPersistenciaEvento` y `js/utils/storage.js` quedan sin cambios.

### 3. Issues respondidas y su resolución
- [#138](https://github.com/carolabenvenuto-uces/planit/issues/138): issue principal del rol. Se resuelve con la PR [#147](https://github.com/carolabenvenuto-uces/planit/pull/147).

Issues reportadas por la Tester QA/JS a partir del Lighthouse baseline (Test Case 11, issue principal #139) y asignadas a este rol. Se resolvieron en la misma PR, en el commit [`80bfb5c`](https://github.com/carolabenvenuto-uces/planit/commit/80bfb5c5fb5d630e9571e4d3a46b796600f571f1):

| Issue | Hallazgo | Resolución |
| --- | --- | --- |
| [#143](https://github.com/carolabenvenuto-uces/planit/issues/143) | Imágenes del catálogo de 1344×655 px (145–194 KiB) mostradas a 216×105 px. | Versiones de 450×219 px en JPEG calidad 75 (`catalogo-*-450w.jpg`, 20–25 KiB cada una, unos 430 KiB menos en total), referenciadas desde `api/proveedores.json` y desde el fallback, con `width`/`height` reales y `loading="lazy"`. Los originales del mockup no se modificaron. **RC5 (#161):** las imágenes de producción se movieron a `assets/img/` (`RUTA_IMAGENES_CATALOGO = "../assets/img/"`, relativa a `js/script.js`): las `catalogo-*-450w.jpg` viven solo ahí, y las originales que usa el modal (`obtenerImagenModal()`) se copiaron allí y siguen en `docs/01-mockup/actividad-obligatoria-2/` solo como documentación del mockup. |
| [#144](https://github.com/carolabenvenuto-uces/planit/issues/144) | El nombre accesible de "Sumar al Evento" no empieza con el texto visible (WCAG 2.5.3). | `aria-label="Sumar al Evento: <proveedor>"` en las tarjetas generadas desde el JSON. |
| [#141](https://github.com/carolabenvenuto-uces/planit/issues/141) | Falta `<meta name="description">` en `index.html`. | Se agregó la meta description en el `<head>`. |

La verificación final de las tres queda a cargo de la Tester en el Test Case 12 (Lighthouse post-fetch), sobre `develop` con esta PR integrada.

### 4. Criterios de Aceptación al cierre
- [x] `spec-dev-async-fetch.md` commiteado antes que cualquier código.
- [x] API seleccionada (JSON estático en `api/proveedores.json`) y decisión técnica documentada.
- [x] Funciones asíncronas con `fetch` y promesas en `js/api/apiService.js`, con JSDoc.
- [x] Estados de carga, éxito y error con feedback visual en la sección Catálogo.
- [x] Datos integrados dinámicamente al DOM.
- [x] `map`, `filter` y `reduce` aplicados al procesamiento del catálogo.
- [x] Validación y sanitización de los datos recibidos.
- [x] `try/catch` en las operaciones asíncronas, mensajes amigables y fallback a los datos semilla.
- [x] Datos convertidos en instancias de `Proveedor` y `CatalogoProveedores`.
- [x] Servicio separado del controlador, sin manipulación del DOM.
- [x] Casos de test coordinados con el Tester QA/JS (sección 7; `api.spec.js` es entregable del rol Tester).
- [x] Contribución registrada en `changelog.md` con links a la PR y a la issue.
