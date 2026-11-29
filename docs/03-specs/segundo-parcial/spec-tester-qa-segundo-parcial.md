# Especificación Técnica (Spec) - Tester QA/JS - Testing Avanzado

- **Proyecto:** PlanIT - Plataforma All-in-One de Organización & Experiencias
- **Entrega:** Segundo Parcial
- **Rol:** Tester QA/JS - Testing Avanzado (en conjunto con Coordinador/DevOps)
- **Responsable:** Valeria Silva (@ValeriaMSilva)
- **Rama:** `feature/tester-qa-js-testing-suite`
- **Issue principal:** [#139](https://github.com/carolabenvenuto-uces/planit/issues/139)
- **Fecha:** 25 de noviembre de 2026

---

## MOMENTO 1: Planificación Previa (ANTES de escribir cualquier test o correr Lighthouse)

### 1. Información general

#### 1.1. Contexto del Segundo Parcial

El Segundo Parcial incorpora a PlanIT dos capacidades nuevas sobre la arquitectura consolidada en la Actividad Obligatoria N° 4 (clases de dominio en `js/models/`, controlador en `js/script.js`, capa de almacenamiento en `js/utils/storage.js` y fachada de persistencia en `js/services/ServicioPersistenciaEvento.js`):

1. **Consumo asíncrono de datos** mediante `fetch` y promesas, encapsulado en `js/api/apiService.js` (rama `feature/dev-async-fetch-api`).
2. **Integración de una librería externa** de JavaScript. [Librería a definir]

Este spec define, **antes** de que exista cualquier test nuevo y antes de la primera auditoría, qué se va a probar, con qué criterios y en qué momentos. Se commitea primero para que la planificación quede trazable en el historial de git, con el mismo criterio de las entregas anteriores (ver `docs/03-specs/actividad-obligatoria-4/spec-tester-qa.md`).

#### 1.2. Composición del grupo y asignación de roles

El grupo de este parcial está conformado por **3 integrantes**. Por ese motivo, quien suscribe asume **dos roles en simultáneo**:

- **Tester QA/JS - Testing Avanzado:** diseño y ejecución de la suite de Jasmine para la API y la librería, actualización de las suites existentes y auditorías de Lighthouse.
- **Coordinador/DevOps:** gestión de ramas, revisión y orden de merge de las PR, coordinación de la publicación en GitHub Pages con la owner del repositorio y registro en `changelog.md`.

La acumulación de roles tiene una consecuencia directa sobre este plan: el orden de los merges (que decide Coordinación) define los momentos de las auditorías de Lighthouse (sección 3). Para evitar que una misma persona apruebe su propio trabajo sin control cruzado, las PR de testing de esta rama se someten a la revisión de al menos un compañero antes del merge.

#### 1.3. Punto de partida

- `develop` es idéntica a `master` tras el backport de la AO4 (PR #137, commit `fe2a056`). Ninguna feature del Segundo Parcial está mergeada todavía.
- La suite actual se ejecuta con `npm test` (`node js/test/run-jasmine.js`), que carga `js/test/test-runner.html` en un Chromium headless mediante Playwright. El runner incluye cuatro suites: `models.spec.js`, `storage.spec.js`, `servicio-persistencia.spec.js` y `script.spec.js`, todas en verde al cierre de la AO4 (ver `js/test/testing-doc.md`).
- El diseño preliminar del servicio de datos está documentado en `docs/03-specs/segundo-parcial/spec-dev-async-fetch.md` (rama `feature/dev-async-fetch-api`, aún sin mergear). Los nombres de funciones y la estructura de datos que se mencionan en ese documento se toman como **referencia tentativa**; los casos de este spec se redactarán en su versión definitiva una vez mergeada la implementación.

---

### 2. Plan de testing funcional con Jasmine

#### 2.1. Criterios generales

- **Aislamiento de la red:** `fetch` se mockea en todos los casos con `spyOn(window, "fetch")`, devolviendo promesas resueltas o rechazadas construidas en el propio test (`Promise.resolve(new Response(...))` o `Promise.reject(new TypeError(...))`). Ningún test depende de la red, de GitHub Pages ni de la disponibilidad de un servidor, de modo que la suite es determinista y reproducible por línea de comandos.
- **Asincronía:** los casos usan `async/await` en el cuerpo del `it()` (soportado de forma nativa por Jasmine 5.x), sin `done()` ni temporizadores reales.
- **Fixture de DOM:** los casos de integración con el DOM montan un *sandbox* con los mismos `id`/`data-*` que `index.html` y lo retiran en `afterEach`, igual que los specs de integración RC14–RC16 de la AO4. Así no se altera el fixture compartido de `test-runner.html` ni el orden aleatorio de Jasmine afecta el resultado.
- **Carga en el runner:** `js/api/apiService.js`, la librería externa y los nuevos archivos de spec se agregan a `js/test/test-runner.html` respetando el orden de dependencias (modelos → servicios → API → librería → controlador → specs).
- **Convención de nombres:** cada `it()` comienza con su ID (por ejemplo, `API-03: ...`), para que la tabla de este spec y el reporte de Jasmine se puedan cruzar directamente.

#### 2.2. `js/test/api.spec.js` — tests de `ApiService` (`js/api/apiService.js`)

Cubre el servicio de datos de forma unitaria (sin DOM) y su integración con el controlador (con DOM). Los nombres de las funciones son tentativos y se confirmarán contra la implementación mergeada. [API a definir]

- **Respuesta exitosa:** `fetch` devuelve un `Response` con `ok: true` y el JSON esperado; el servicio devuelve los datos parseados y validados.
- **Error HTTP:** `fetch` devuelve un `Response` con `status` 404 o 500; el servicio lanza un `Error` que identifica el código de estado, sin intentar parsear el cuerpo como datos válidos.
- **Error de red:** `fetch` rechaza la promesa (`TypeError: Failed to fetch`); el servicio aplica la política de reintento definida por la implementación y, si persiste, propaga el error.
- **Procesamiento con funciones de orden superior:** con un conjunto de datos conocido, se verifica el resultado de la transformación (`map`), del filtrado (`filter`) y de la agregación (`reduce`).
- **Integración con el DOM:** se verifica que el controlador refleje los estados `loading`, `success` y `error` en la sección correspondiente, incluido el *fallback* cuando la carga falla.

#### 2.3. `js/test/library.spec.js` — tests de la librería externa

La librería todavía no fue elegida por el equipo. [Librería a definir] Los casos se plantean de forma genérica, con independencia de la librería concreta, y se instanciarán cuando se defina:

- **Inicialización:** la librería está disponible en el ámbito global (o en el módulo que corresponda) y se inicializa sin errores sobre su contenedor.
- **Configuración:** las opciones que define el proyecto (idioma, formato, tema, accesibilidad, etc.) quedan aplicadas tal como se especificaron.
- **Funcionalidad principal integrada:** el caso de uso principal funciona con datos reales del dominio de PlanIT.
- **Manejo de errores:** ante datos inválidos, contenedor inexistente o librería no cargada (por ejemplo, falla del CDN), la aplicación degrada sin lanzar excepciones no controladas, con el mismo criterio que RC15 aplicó a Bootstrap.
- **Interacción con otras partes del sistema:** la librería consume datos de los modelos POO o de `ApiService`, y sus acciones se reflejan correctamente en el controlador y, si corresponde, en la persistencia.

#### 2.4. Actualización de `script.spec.js` y `models.spec.js`

Si las PR del parcial modifican las clases POO o el controlador, las suites existentes se actualizan en la misma ronda de testing:

- **`models.spec.js`:** casos nuevos para cualquier método, validación o cambio de `toJSON()`/`fromJSON()` que se agregue a `Proveedor`, `CatalogoProveedores` u otra clase. Los casos existentes que dejen de corresponder se retiran o se ajustan, documentando el motivo.
- **`script.spec.js`:** si el catálogo deja de construirse desde el marcado (`construirCatalogoDesdeMarcado`) para cargarse vía `ApiService`, los casos del Flujo 3 se adaptan para que el catálogo provenga de un `fetch` mockeado, y se verifica que la búsqueda y el filtro por categoría sigan funcionando sobre los datos recibidos.
- **Regresión:** la suite completa (incluidas `storage.spec.js` y `servicio-persistencia.spec.js`) debe seguir en verde después de cada merge.

#### 2.5. Tabla de casos de prueba

| ID | Archivo | Descripción | Tipo | Resultado esperado |
|---|---|---|---|---|
| API-01 | `api.spec.js` | Carga de datos con respuesta `200` y JSON válido (`fetch` mockeado). [API a definir] | Éxito | Se devuelven los datos parseados; `fetch` se invoca una vez con la URL esperada. |
| API-02 | `api.spec.js` | Respuesta con registros incompletos o inválidos mezclados con registros válidos. | Error | Se descartan solo los registros inválidos; los válidos se devuelven sin alteraciones. |
| API-03 | `api.spec.js` | Respuesta HTTP `404`. | Error | Se lanza un `Error` cuyo mensaje incluye el código `404`. |
| API-04 | `api.spec.js` | Respuesta HTTP `500`. | Error | Se lanza un `Error` cuyo mensaje incluye el código `500`. |
| API-05 | `api.spec.js` | `fetch` rechazado (error de red). | Error | Se aplica la política de reintento y luego se propaga el error; el número de llamadas a `fetch` coincide con lo especificado. |
| API-06 | `api.spec.js` | Respuesta `200` con un cuerpo que no es JSON válido o con estructura inesperada. | Error | Se lanza un `Error` de formato, distinguible de un error HTTP o de red. |
| API-07 | `api.spec.js` | Transformación de los datos con `map` en instancias de las clases POO. | Éxito | Cada elemento resultante es instancia de la clase esperada (por ejemplo, `Proveedor`) y conserva sus valores. |
| API-08 | `api.spec.js` | Filtrado con `filter` por un criterio conocido (por ejemplo, categoría o precio máximo). | Éxito | Se devuelven exactamente los elementos que cumplen el criterio. |
| API-09 | `api.spec.js` | Filtrado con `filter` sin coincidencias. | Éxito | Se devuelve un arreglo vacío, sin lanzar errores. |
| API-10 | `api.spec.js` | Agregación con `reduce` sobre un conjunto conocido (totales, conteos o rangos). | Éxito | El resultado coincide con el valor calculado a mano. |
| API-11 | `api.spec.js` | Agregación con `reduce` sobre un arreglo vacío. | Éxito | Se devuelve el valor inicial definido, sin `NaN` ni excepciones. |
| API-12 | `api.spec.js` | Estado `loading` en el DOM mientras la promesa de `fetch` está pendiente. | Éxito | Se muestra el indicador de carga, anunciado de forma accesible (`aria-live`), y los controles dependientes quedan deshabilitados. |
| API-13 | `api.spec.js` | Estado `success` en el DOM tras una respuesta válida. | Éxito | Se renderizan los datos recibidos y desaparece el indicador de carga. |
| API-14 | `api.spec.js` | Estado `error` en el DOM tras una falla HTTP o de red. | Error | Se muestra un mensaje amigable sin detalles técnicos, junto con la acción de reintento y el *fallback* definido. |
| LIB-01 | `library.spec.js` | Inicialización de la librería sobre su contenedor. [Librería a definir] | Éxito | La librería está disponible y se inicializa sin errores. |
| LIB-02 | `library.spec.js` | Configuración aplicada según lo especificado por el proyecto. | Éxito | Las opciones configuradas se reflejan en la instancia o en el DOM generado. |
| LIB-03 | `library.spec.js` | Funcionalidad principal con datos del dominio de PlanIT. | Éxito | El resultado visible o el valor devuelto coincide con el esperado. |
| LIB-04 | `library.spec.js` | Datos de entrada inválidos o contenedor inexistente. | Error | La aplicación no lanza excepciones no controladas y muestra o registra el error de forma controlada. |
| LIB-05 | `library.spec.js` | Librería no cargada (falla del CDN simulada). | Error | La funcionalidad degrada sin romper el resto de la página. |
| LIB-06 | `library.spec.js` | Interacción con los modelos POO, `ApiService` o el controlador. | Éxito | Los cambios producidos por la librería se reflejan correctamente en el resto del sistema. |
| REG-01 | `models.spec.js` | Métodos o validaciones nuevos en las clases POO (si los hay). | Éxito / Error | Se cumple el contrato del método; las entradas inválidas lanzan `Error`. |
| REG-02 | `models.spec.js` | Serialización `fromJSON(toJSON())` de las clases modificadas. | Éxito | Se reconstruye un objeto equivalente al original. |
| REG-03 | `script.spec.js` | Flujo 3 (búsqueda en catálogo) alimentado por `ApiService` con `fetch` mockeado. | Éxito | La búsqueda por texto y el filtro por categoría funcionan sobre los datos recibidos. |
| REG-04 | Suite completa | Ejecución de `npm test` después de cada merge del parcial. | Éxito | 0 fallas; las suites previas de la AO4 siguen en verde. |

---

### 3. Plan de auditorías Lighthouse

#### 3.1. Momentos de ejecución

Las auditorías se ejecutan en tres momentos, ligados al orden de merge que define Coordinación. Cada una se documenta en un test case propio dentro de `docs/04-testing/`, con el mismo formato de los Test Cases 1 a 10.

| Test Case | Momento | Estado auditado | Archivo de evidencia |
|---|---|---|---|
| **11 – Baseline** | Antes de mergear cualquier feature del parcial. | GitHub Pages publicando desde `master` (idéntica a `develop` tras el backport de la AO4). | `docs/04-testing/test-case-11-lighthouse-baseline.md` |
| **12 – Post-fetch** | Después del merge de `feature/dev-async-fetch-api`. | GitHub Pages publicando desde `develop`, con `ApiService` integrado. | `docs/04-testing/test-case-12-lighthouse-post-fetch.md` |
| **13 – Post-librería** | Después del merge de la rama de la librería externa. [Librería a definir] Se compara contra el Test Case 12 (post-fetch). | GitHub Pages publicando desde `develop`, con todas las features del parcial integradas. | `docs/04-testing/test-case-13-lighthouse-post-library.md` |

Las tres auditorías se ejecutan sobre la misma URL pública de GitHub Pages ([carolabenvenuto-uces.github.io/planit](https://carolabenvenuto-uces.github.io/planit/)), de modo que el entorno de red y de servidor es idéntico en los tres momentos y las métricas resultan comparables:

- **Test Case 11:** Pages publica desde `master`, que es idéntica a `develop` tras el backport de la AO4; por lo tanto, la auditoría refleja el estado de partida del parcial.
- **Test Cases 12 y 13:** antes del primer merge del parcial, Pages se reconfigura para publicar desde `develop`. Esta configuración la realiza la owner del repositorio, Carola Benvenuto (@carolabenvenuto-uces), porque requiere permisos de administración. Después de cada merge, se espera a que el *workflow* de GitHub Pages finalice la republicación y se verifica que el sitio sirva el commit esperado antes de auditar.

En cada test case se registran la URL auditada, la rama de publicación, el commit (SHA) desplegado y la fecha de ejecución.

#### 3.2. Condiciones de ejecución

Para que los tres momentos sean comparables entre sí, se fijan las mismas condiciones en todas las corridas:

- **Herramienta:** Lighthouse CLI (`npx lighthouse`), en modo *Navigation*, sobre Chrome headless con un perfil limpio y sin extensiones. La invocación es la misma en los tres test cases:
  ```text
  npx lighthouse https://carolabenvenuto-uces.github.io/planit/ --preset=desktop --only-categories=performance,accessibility,best-practices,seo --output=html --output=json
  ```
- **Modo:** solo **Desktop** (`--preset=desktop`, con la emulación de pantalla y la limitación de red y CPU que ese preset define).
- **Categorías:** Performance, Accessibility, Best Practices y SEO.
- **Repeticiones:** 3 corridas consecutivas; se informa la **mediana** de cada categoría y de cada métrica, para reducir la variabilidad propia de Performance. La corrida cuyo puntaje de Performance coincide con la mediana se toma como **corrida mediana** y sus reportes se conservan como evidencia.
- **Métricas registradas:** puntaje de cada categoría, *First Contentful Paint* (FCP), *Largest Contentful Paint* (LCP), *Total Blocking Time* (TBT), *Cumulative Layout Shift* (CLS) y *Speed Index*.
- **Evidencia:** reportes HTML y JSON de la corrida mediana y capturas PNG del resumen y de cada categoría, guardados en `docs/04-testing/screenshots/` con el prefijo del momento (`lighthouse-baseline-*`, `lighthouse-post-fetch-*` y `lighthouse-post-library-*`).

#### 3.3. Criterios de comparación y regresión

- El Test Case 11 fija la **línea base**. Los Test Cases 12 y 13 se comparan contra ella y contra el momento inmediatamente anterior.
- Se considera **regresión** una caída de 5 puntos o más en cualquier categoría, o un empeoramiento de LCP, TBT o CLS que cambie su calificación en Lighthouse (de "buena" a "necesita mejoras", o de "necesita mejoras" a "deficiente").
- Toda regresión se reporta como issue en GitHub con las métricas antes/después, el commit que la introduce y la PR asociada, y se asigna al rol responsable.
- Riesgos a observar específicamente:
  - **Post-fetch:** desplazamientos de diseño (CLS) cuando el contenido cargado de forma asíncrona reemplaza al indicador de carga; peticiones que bloqueen el renderizado.
  - **Post-librería:** peso adicional de la librería externa (JavaScript y CSS) y su impacto en TBT y LCP; avisos de Best Practices por recursos de terceros; contraste y nombres accesibles en los componentes que genere la librería.

---

### 4. Herramientas a utilizar

- **Jasmine 5.10** (ya cargado en `js/test/test-runner.html`) para las suites funcionales, con `spyOn(window, "fetch")` para simular la red.
- **Playwright** mediante `npm test` (`js/test/run-jasmine.js`), para ejecutar la suite completa en Chromium headless de forma reproducible por línea de comandos.
- **Lighthouse CLI** (`npx lighthouse --preset=desktop`) para las auditorías de los Test Cases 11, 12 y 13, y **Playwright** para capturar los reportes HTML generados.
- **Claude (Anthropic)** como asistente para generar borradores de los specs de Jasmine, con este documento, `js/api/apiService.js` y los modelos como contexto. Cada fragmento generado se contrasta manualmente contra la implementación antes de commitearse, con el mismo criterio adoptado en la AO4.

---

### 5. Criterios de Aceptación (Checklist)

- [ ] `spec-tester-qa-segundo-parcial.md` commiteado antes que cualquier test nuevo y antes de la primera auditoría.
- [ ] Test Case 11 (baseline) ejecutado y documentado antes del merge de cualquier feature del parcial.
- [ ] `js/test/api.spec.js` con casos de éxito, error HTTP, error de red, procesamiento con `map`/`filter`/`reduce` e integración con el DOM, sin dependencia de la red.
- [ ] `js/test/library.spec.js` con casos de inicialización, configuración, funcionalidad principal, manejo de errores e interacción con el sistema.
- [ ] `script.spec.js` y `models.spec.js` actualizados si cambian el controlador o las clases POO.
- [ ] `js/test/test-runner.html` actualizado con los nuevos scripts y specs.
- [ ] Suite completa ejecutada con `npm test`, con 0 fallas y el resultado documentado.
- [ ] Test Case 12 (post-fetch) ejecutado y documentado después del merge de `feature/dev-async-fetch-api`.
- [ ] Test Case 13 (post-librería) ejecutado y documentado después del merge de la librería.
- [ ] `js/test/testing-doc.md` y `docs/04-testing/testing-doc.md` actualizados con las suites y auditorías nuevas.
- [ ] Bugs y regresiones reportados como issues en GitHub (comportamiento esperado vs. obtenido, pasos para reproducir y caso que falla), asignados al rol correspondiente.
- [ ] Contribución registrada en `changelog.md` con enlaces a la PR y a la issue.

---

## MOMENTO 2: Evidencia de Cierre (AL CERRAR la tarea)

### 1. Prompt utilizado y ajustes manuales

#### 1.1. `api.spec.js`, REG-03 y evidencia del Test Case 12

El borrador de `js/test/api.spec.js`, la adaptación del Flujo 3 de `js/test/script.spec.js` (REG-03), las capturas y el documento del Test Case 12 y los borradores de issues se generaron con **Claude Code (modelo Claude Opus 5.5, Anthropic)** en VS Code, sobre la rama `feature/tester-qa-js-testing-suite` actualizada con `develop` (PR #147 incluida). Claude tuvo como contexto este spec, `spec-dev-async-fetch.md`, `js/api/apiService.js`, `js/script.js`, los modelos `Proveedor` y `CatalogoProveedores`, `js/test/test-runner.html`, `js/test/script.spec.js`, el Test Case 11 y los resultados crudos de las tres corridas de Lighthouse del Test Case 12.

**Prompt principal:**

```text
Soy la Tester QA/JS (y coordinadora) del proyecto. Estoy en mi rama `feature/tester-qa-js-testing-suite`, que ya actualice con develop (tiene la #147, el fetch de Caro). La #149 (Chart.js) todavia no se mergeo: no dependas de ella.

REGLAS
- Podes crear y modificar archivos del repo, pero SOLO de mi rol: js/test/ y docs/04-testing/, y mi spec docs/03-specs/segundo-parcial/spec-tester-qa-segundo-parcial.md.
- NO hagas NINGUNA operacion de git que escriba: nada de commit, push, merge, stash, add, switch, checkout, reset ni rebase. Solo podes leer (git status, log, diff, show, fetch). Los commits los hago yo.
- NO toques archivos de otros roles: js/script.js, js/api/, js/models/, js/utils/, js/charts/, index.html, css/ ni specs ajenos. Si para un test hace falta cambiar codigo de la app, no lo cambies: anotalo como issue.
- En js/test/test-runner.html solo podes agregar la etiqueta <script> de los specs nuevos, junto a los otros specs. NO toques el stub de fetch ni las lineas que cargan librerias (Chart.js/Bootstrap): la #149 cambia esas lineas y no quiero conflictos.
- Todo lo que afirmes tiene que salir de algo que leiste o ejecutaste.

TAREA 1 - Evidencia del TC12
1. Lee la seccion 3 de mi spec (que evidencia pide el TC12 y con que nombres) y el documento del test-case-11 en docs/04-testing/ (formato a copiar).
2. Los resultados estan en C:\Users\valer\OneDrive\Escritorio\TC12\: reportes HTML y JSON lighthouse-post-fetch-run-1 a run-3, resumen-tc12.md, verificacion-pages.txt y lighthouse-log.txt. La corrida mediana es la run-3.
3. Genera las capturas PNG que pide el spec a partir del HTML de la run-3 (Playwright: vista de los 4 puntajes, Metrics y lo que pida el spec).
4. Copia a docs/04-testing/screenshots/ las PNG y los reportes que pida el spec, con el prefijo lighthouse-post-fetch-*.
5. Crea el documento del TC12 en docs/04-testing/, con el mismo formato que el TC11. Datos:
   - Lighthouse 13.6.0, Chrome headless/incognito, Desktop, 3 corridas, mediana = run-3, URL de Pages, develop en 6aae3d8 (merge de la #147).
   - Mediana: Performance 96, Accessibility 97, Best Practices 92, SEO 100, LCP 1,14 s, CLS 0,071, TBT 0 ms, FCP 0,80 s, SI 1,07 s.
   - Contra el TC11: sin regresion (ninguna categoria cae 5 puntos o mas y LCP/TBT/CLS no cambian de calificacion). SEO sube de 91 a 100 (#141).
   - Veredicto: PASA CON OBSERVACIONES. Best Practices 92 igual que en el TC11 (favicon 404 en la raiz del dominio y cookies del iframe de YouTube); LCP en "buena" pero cerca del limite, a re-medir en el TC13; el CLS viene del tfoot de la tabla de presupuesto (0,068) y de header-actions (0,002), no del catalogo; Accessibility con color-contrast.

TAREA 2 - api.spec.js y REG-03
1. Lee de mi spec los casos API-01 a API-14 y REG-03 (entrada, accion y resultado esperado). Lee spec-dev-async-fetch.md y js/api/apiService.js para conocer el contrato real: fetchData, obtenerProveedores, validarProveedor, sanitizarTexto, aCatalogo, filtrarPorCategoria, filtrarPorPrecioMaximo y resumirCatalogo; timeout de 5000 ms con AbortController; reintento solo ante error de red; errores HTTP/red/JSON distinguibles; fallback a DATOS_SEMILLA.
2. Crea js/test/api.spec.js con API-01 a API-14, un `it` por caso, con el ID en el nombre ("API-01: ...").
   - Mockea con `spyOn(window, "fetch")`: test-runner.html tiene un stub de fetch para api/proveedores.json y spyOn lo pisa.
   - Usa async/await. Para el timeout no esperes 5 segundos reales: usa jasmine.clock() o una promesa que no resuelve con la senal de abort, segun lo que permita apiService.js. Si no se puede, explicamelo.
   - Cubri: respuesta OK, 404/500 sin reintento, error de red con 1 reintento, JSON invalido, estructura invalida, proveedores invalidos descartados, sanitizacion (incluidos bloques <script>/<style>), resumirCatalogo sin prototipo y los filtros, ajustado a lo que diga exactamente cada caso del spec.
3. REG-03: adapta el Flujo 3 de js/test/script.spec.js para que el catalogo venga de un fetch mockeado. Cambia solo lo necesario.
4. Agrega `<script src="api.spec.js"></script>` en test-runner.html junto a los otros specs, y nada mas en ese archivo.
5. Corre `npm test` 3 veces: specs, failures, errores de consola y exit code. Tiene que dar 0 failures y exit 0. Si un caso no se puede cumplir porque la app se comporta distinto, dejalo con pending("...") explicando por que.
6. Actualiza en mi spec el estado de API-01 a API-14 y REG-03, si tiene una tabla de estado, y registra en la seccion correspondiente que use Claude y con que prompt, igual que hicieron los otros roles.

TAREA 3 - Issues
1. Lee las issues abiertas de carolabenvenuto-uces/planit (con gh si esta autenticado o con la API publica, solo lectura). Ya existen al menos #140, #142 y #145 (color-contrast y 404 del favicon).
2. Arma borradores SOLO de lo que no tenga issue. Candidatas:
   - CLS del tfoot de la tabla de presupuesto (0,068 en el TC12).
   - Spinner del catalogo que queda girando si falla el fallback (mejora pendiente de la #147, rol Dev Async).
   - Validacion duplicada entre validarProveedor y el constructor de Proveedor (#147, opcional).
   - Lo que encuentres al escribir api.spec.js.
   Si algo ya tiene issue, propone un comentario para esa issue en lugar de una nueva.
3. Para cada borrador: titulo, descripcion con evidencia, criterio de aceptacion, rol responsable segun los specs y labels sugeridos.
4. Guardalos en C:\Users\valer\OneDrive\Escritorio\issues-borradores.md (fuera del repo). NO crees ninguna issue.

AL FINAL
- Mostrame `git status` y `git diff --stat` para que vea todo lo que cambio.
- Resultado de npm test, casos API que quedaron pending y por que, y la lista de issues propuestas.
- Proponeme 2 mensajes de commit (uno para el TC12 y otro para api.spec.js + REG-03), con que archivos va cada uno, para que los haga yo.
```

**Ajustes y decisiones sobre el borrador:**
- **Nombres de la API confirmados.** Los nombres tentativos de la sección 2.2 se reemplazaron por los de la implementación mergeada (`fetchData`, `obtenerProveedores`, `validarProveedor`, `sanitizarTexto`, `aCatalogo`, `filtrarPorCategoria`, `filtrarPorPrecioMaximo` y `resumirCatalogo`). No hizo falta modificar código de la aplicación ni dejar casos en `pending`.
- **Un `it` por caso.** Las verificaciones que la consigna pedía cubrir y que no tienen un ID propio en la tabla 2.5 se ubicaron dentro del caso más cercano: la sanitización (incluidos los bloques `<script>`/`<style>`) en API-02, el timeout en API-05, la estructura inválida y el catálogo sin proveedores válidos en API-06, y el objeto sin prototipo de `resumirCatalogo` en API-11.
- **Timeout sin esperas reales.** `fetchData` programa el abort con `setTimeout(…, 5000)`, así que API-05 instala `jasmine.clock()` y usa un `fetch` simulado que solo se rechaza cuando llega la señal de abort. Con `tick(4999)` se comprueba que todavía no abortó; con `tick(1)`, que aborta y reintenta; y con otro `tick(5000)`, que propaga el error de red tras dos llamadas.
- **Sandbox de DOM sin `id`.** La sección 2.1 prevé un sandbox "con los mismos `id`/`data-*` que `index.html`". Como el fixture de `test-runner.html` ya tiene `#contenedor-catalogo`, `#buscar-catalogo`, etc., repetirlos duplicaría `id` en la página. `construirCatalogo(ui)` recibe las referencias por parámetro, así que API-12 a API-14 le pasan un objeto `ui` armado con nodos del sandbox marcados con `data-ui`. En `afterEach` se retira el sandbox y se vuelve a cargar el catálogo del fixture con el stub, para no dejar `estadoApp` con datos de `api.spec.js`.
- **Errores de consola esperados.** API-14 espía `console.error` (el controlador registra ahí el detalle técnico del fallo) y verifica que se llame; así el caso de error no deja errores reales en la consola, que `run-jasmine.js` cuenta como falla. API-02 y API-07 espían `console.warn` para verificar los descartes.
- **REG-03 con los mismos proveedores.** El `beforeEach` del Flujo 3 espía `fetch` con los mismos tres proveedores del fixture, para que los seis casos existentes no cambien sus expectativas; el primer caso comprueba además que el catálogo vino de ese `fetch` (`toHaveBeenCalledOnceWith`) y que no se usó el fallback.
- **`test-runner.html`.** El único cambio es la línea `<script src="api.spec.js"></script>` después de `script.spec.js`. No se tocaron el stub de `fetch` ni las líneas de Bootstrap.

#### 1.2. Runner sin red, `library.spec.js` y evidencia del Test Case 13

El cambio del runner a copias locales, `js/test/library.spec.js` (LIB-01 a LIB-06), las corridas, capturas y el documento del Test Case 13, y los borradores de issues se generaron con **Claude Code (modelo Claude Opus 5.5, Anthropic)** en VS Code, sobre la rama `feature/tester-qa-js-testing-suite` actualizada con `develop` (PR #147 y PR #149 incluidas). Claude tuvo como contexto este spec, `spec-dev-libreria-externa.md`, `docs/06-librerias/libreria-doc.md`, `js/charts/graficoService.js`, las funciones de gráficos de `js/script.js`, `js/test/test-runner.html`, `js/test/api.spec.js`, `js/test/script.spec.js` y el Test Case 12. Esta vez Claude ejecutó también las corridas de Lighthouse y la verificación del despliegue.

**Prompt principal:**

```text
Soy la Tester QA/JS (y coordinadora). Estoy en mi rama `feature/tester-qa-js-testing-suite`, que ya actualice con develop: tiene la #147 (fetch) y la #149 (Chart.js, GraficoService y pintarGrafico).

REGLAS
- Podes crear y modificar archivos SOLO de mi rol: js/test/, docs/04-testing/ y docs/03-specs/segundo-parcial/spec-tester-qa-segundo-parcial.md.
- NO hagas NINGUNA operacion de git que escriba (commit, push, merge, stash, add, switch, checkout, reset, rebase). Solo lectura. Los commits los hago yo.
- NO toques archivos de otros roles (js/script.js, js/api/, js/models/, js/utils/, js/charts/, index.html, css/, specs ajenos). Si algo de la app no cumple un caso, no lo arregles: anotalo como borrador de issue.
- Todo lo que afirmes tiene que salir de algo que leiste o ejecutaste.

TAREA 1 - Runner sin dependencia de red
1. Hoy js/test/test-runner.html carga Bootstrap y Chart.js desde jsDelivr. Si el CDN falla, run-jasmine.js termina con exit 1 por console.error, y eso contradice "Ningun test depende de la red" (mi spec, linea ~47).
2. Descarga las MISMAS versiones que usa index.html (Chart.js 4.4.7 dist/chart.umd.js y el bootstrap.bundle.min.js de la version de index.html) a js/test/vendor/, conservando el aviso de licencia de cada archivo. Verifica que el sha384 de cada archivo descargado coincida con el integrity de index.html.
3. Cambia test-runner.html para cargar esas copias locales en el mismo orden que ahora. Si conservas integrity, tiene que coincidir; para archivos locales no hace falta crossorigin.
4. Corregi el comentario desactualizado de test-runner.html:18-20 (nombra construirCatalogoDesdeMarcado, que ya no existe).
5. Verifica que el runner no haga ninguna request a internet: grep de "http" en test-runner.html y una corrida con la red bloqueada (Playwright con route.abort para todo lo que no sea file:// o localhost). Tiene que dar 0 failures, 0 console.error y exit 0.

TAREA 2 - library.spec.js
1. Lee en mi spec los casos LIB-01 a LIB-06 y reemplaza los "[Libreria a definir]" (lineas ~22, 65, 99 y 122) por Chart.js 4.4.7 y GraficoService, sin cambiar el sentido de cada caso.
2. Lee spec-dev-libreria-externa.md, libreria-doc.md, js/charts/graficoService.js y las funciones pintarGrafico, actualizarGraficoPresupuesto y actualizarGraficoCatalogo de js/script.js para conocer el contrato real.
3. Crea js/test/library.spec.js con LIB-01 a LIB-06, un `it` por caso, con el ID en el nombre. Cubri como minimo:
   - GraficoService.renderizar crea el grafico y destruye el anterior (no se acumulan instancias en el mismo canvas);
   - GraficoService.destruir;
   - los datos de la dona coinciden con los subtotales del modelo y los de las barras con ApiService.resumirCatalogo;
   - pintarGrafico en los 4 estados (Chart.js no disponible, calculo invalido, gasto en cero, catalogo en fallback o filtro vacio): canvas oculto, aviso #aviso-grafico-* visible con el texto correcto, y al volver a tener datos el grafico reaparece y el aviso se oculta;
   - LIB-05: sin window.Chart, renderizar no lanza, devuelve null y la app muestra el aviso (guarda y restaura window.Chart en try/finally).
   Usa los ids del fixture que ya agrego Facundo en test-runner.html. Si necesitas un sandbox sin id para no duplicar ids, hacelo como en api.spec.js.
4. Agrega `<script src="library.spec.js"></script>` en test-runner.html junto a los otros specs.
5. Corre `npm test` 3 veces: specs, failures, errores de consola y exit code. Tiene que dar 0 failures y exit 0. Si un caso no se puede cumplir porque la app se comporta distinto, dejalo con pending("...") explicando por que y arma el borrador de issue.

TAREA 3 - TC13 (Lighthouse post-libreria)
1. Lee en mi spec que pide el TC13 (criterios, nombres de la evidencia, prefijo de los archivos). Si no lo define, usa el mismo criterio que el TC12: solo Desktop, 3 corridas, mediana; hay regresion si una categoria cae 5 puntos o mas, o si LCP/TBT/CLS cambian de calificacion.
2. Verifica que GitHub Pages (https://carolabenvenuto-uces.github.io/planit/) publique develop con la #149: compara el SHA-256 de index.html, js/script.js y js/charts/graficoService.js publicados contra origin/develop, y confirma que api/proveedores.json responda 200. Si no coinciden, frena y avisame.
3. Corre Lighthouse 13.6.0 (npx lighthouse@13.6.0 --preset=desktop, Chrome headless en incognito), 3 corridas sobre la URL raiz, sin #. Guarda HTML y JSON.
4. Compara la mediana contra el TC12 (Performance 96, Accessibility 97, Best Practices 92, SEO 100, LCP 1,14 s, CLS 0,071, TBT 0 ms, FCP 0,80 s, SI 1,07 s). Detalla cuanto agrega Chart.js (bytes transferidos y tiempo), el elemento LCP, el origen del CLS y los audits que fallan.
5. Genera las capturas PNG desde el HTML de la corrida mediana, como en el TC12.
6. Pone la evidencia en docs/04-testing/screenshots/ con el prefijo que pida el spec (si no dice, lighthouse-post-libreria-*), y crea docs/04-testing/test-case-13-... con el mismo formato que el test-case-12. Veredicto: PASA / PASA CON OBSERVACIONES / NO PASA, con la justificacion.

TAREA 4 - Spec
En el MOMENTO 2 de mi spec, registra el estado de LIB-01 a LIB-06 y del TC13, el cambio del runner a copias locales y el prompt usado, igual que en la entrega anterior.

AL FINAL
- `git status` y `git diff --stat`.
- Resultado de npm test (3 corridas y la corrida con la red bloqueada).
- Resumen del TC13 con su veredicto.
- Casos pending, si hay, y borradores de issues en C:\Users\valer\OneDrive\Escritorio\issues-borradores-2.md (fuera del repo, no crees ninguna).
- 3 mensajes de commit sugeridos (runner sin red, library.spec.js y TC13), con los archivos de cada uno y los comandos git add / git commit -m listos para que los ejecute yo.
```

**Ajustes y decisiones sobre el borrador:**
- **Jasmine también salía del CDN.** El prompt nombraba Bootstrap y Chart.js, pero `test-runner.html` cargaba además Jasmine 5.10.0 (CSS, los dos scripts del núcleo y los dos *boot*) desde cdnjs. Sin Jasmine local, el runner no arranca con la red bloqueada, así que se agregó a `js/test/vendor/` desde el paquete npm `jasmine-core@5.10.0`. Su tarball coincide con el `dist.integrity` (sha512) del registro npm. No se usaron los `.min` de cdnjs: coinciden con el SRI que publica cdnjs, pero no traen el aviso de licencia, y `jasmine_favicon.png` da 404 en cdnjs, así que el runner anterior ya pedía un recurso inexistente. Los archivos de npm traen el encabezado MIT y el favicon; se copió también el `LICENSE` del paquete, porque `jasmine.css` no tiene encabezado.
- **Bootstrap y Chart.js: los mismos archivos de `index.html`.** Se descargaron de las mismas URL de jsDelivr que usa `index.html`. Su sha384 coincide con el `integrity` de `index.html` (`sha384-YvpcrYf0…` y `sha384-zYPBGXwO…`) y ambos conservan su encabezado de licencia MIT. El origen, el hash y la licencia de cada archivo quedan en `js/test/vendor/LEEME.md`.
- **Sin atributo `integrity` en las copias locales.** La primera versión lo conservaba. Con `file://`, Chrome no puede verificar SRI y bloquea el script ("…has an integrity attribute, but the resource requires the request to be CORS enabled to check the integrity, and it is not. The resource has been blocked…"), lo que hizo fallar RC14/RC15 por falta de Bootstrap. Por eso se quitó el atributo y la verificación pasa a hacerse sobre el archivo, con los comandos de `LEEME.md`. Tampoco se usa `crossorigin`.
- **Comentario del fixture.** Además de `construirCatalogoDesdeMarcado`, el comentario nombraba `crearEventoDesdeMarcado`, que tampoco existe: el evento inicial lo arma `crearEventoInicial()` con los datos del formulario y `DATOS_SEMILLA`. El comentario ahora describe el flujo real (incluido `construirCatalogo()` con el stub de `fetch`) y los canvas de Chart.js.
- **Verificación sin red.** Se usó un script de Playwright fuera del repositorio, equivalente a `run-jasmine.js`, con `context.route("**/*")` que aborta todo lo que no sea `file://`, `localhost`, `data:` o `blob:` y registra cada request. Como control, el mismo script sobre el `test-runner.html` anterior (HEAD) abortó 7 requests (5 de cdnjs y 2 de jsDelivr), dio 12 `console.error` y Jasmine no llegó a cargarse.
- **Estado compartido.** `library.spec.js` usa los canvas y avisos del fixture (`#grafico-presupuesto`, `#grafico-catalogo`, `#aviso-grafico-*`) y vuelve al estado inicial antes y después de cada caso con `restaurarEstadoInicial()`, que define `script.spec.js` y el runner carga antes. Así el orden aleatorio no afecta el resultado y ninguna otra suite hereda un gráfico oculto o un catálogo en fallback.
- **Sandbox con `id` propio.** Los casos unitarios de `GraficoService` dibujan en un canvas montado en un sandbox (`data-sandbox="library-spec"`) que se retira en `afterEach`. A diferencia de `api.spec.js`, ese canvas necesita un `id`, porque `GraficoService` guarda cada gráfico por `canvas.id`. Se le dio uno que no existe en el fixture (`library-spec-canvas`), así que no se duplican `id`.
- **Conteo de instancias.** Para comprobar que no se acumulan gráficos en un canvas se usa el registro de la librería (`Chart.instances` y `Chart.getChart()`), no el estado interno `_graficos` del wrapper.
- **Los 4 estados de `pintarGrafico()`.** Se repartieron según el sentido de cada caso: cálculo inválido (cantidad negativa y descuento fuera de 0–100) y gasto en cero en LIB-04; Chart.js no disponible en LIB-05; filtro sin resultados, carga en curso y fallback del catálogo en LIB-06. En todos se verifica canvas oculto, ninguna instancia viva, aviso visible con el texto exacto y, al volver a tener datos, gráfico visible con el aviso oculto y vacío.
- **LIB-05 sin gráficos previos.** Antes de borrar `window.Chart`, el caso destruye los dos gráficos de la app para reproducir una carga en la que Chart.js nunca llegó. Sin ese paso, `renderizar()` devuelve `null` antes de llamar a `destruir()` y la instancia anterior seguiría registrada. En la app real eso no ocurre, porque `Chart` no puede desaparecer después de cargarse. `window.Chart` se restaura en un `finally`.
- **Corrección de un valor esperado.** En la primera corrida, LIB-05 falló porque el borrador esperaba un total de $530.000 con Catering en 100. El valor correcto es $510.000 (100 × 3.500 + 70.000 + 6 × 8.000 + 32.000 + 2 × 5.000). Se corrigió el test (no la app) y ahora también comprueba `calcularTotal()` del modelo.
- **Hallazgo latente.** Al leer `GraficoService` se comprobó en el navegador que dos canvas **sin `id`** comparten la clave `""`: el segundo `renderizar()` destruye el gráfico del primero. No afecta a la app (los dos canvas tienen `id`), así que no se dejó un caso en `pending`: quedó como borrador de issue de prioridad baja para el rol Dev Librerías Externas.
- **TC13: corrida mediana.** Dos corridas empataron en el puntaje de Performance de la mediana (96). Se tomó la que además coincide con la mediana de FCP, CLS y SI (corrida 3).

#### 1.3. Correcciones de la review de la PR #152

Carola Benvenuto (@carolabenvenuto-uces) dejó *Request Changes* en la PR #152 con 6 bloqueantes. Las correcciones se hicieron con **Claude Code (modelo Claude Opus 5.5, Anthropic)** en VS Code, sobre la misma rama, con las mismas reglas de las rondas anteriores (solo archivos del rol, ninguna operación de git que escriba y ninguna issue creada por Claude).

**Prompt principal** (resumido; las reglas son las de los prompts de las secciones 1.1 y 1.2):

```text
Resolve los 6 bloqueantes de la review de la PR #152 y las mejoras rapidas.
1. changelog.md: entrada de la #152 con el MISMO texto y la MISMA seccion que la rama de coordinacion (PR #153), mas las issues nuevas como [COMPLETAR #].
2. testing-doc.md: TC12 y TC13 en docs/04-testing/ (y el total de test cases); api.spec.js, library.spec.js, REG-03, el runner sin red y los 350 specs en js/test/.
3. MOMENTO 2: seccion 4 (issues, asignacion y estado) y seccion 5 (checklist con evidencia).
4. Volver el MOMENTO 1 exactamente a 2d987a9 y explicar en el MOMENTO 2 como se instanciaron los casos LIB y API.
5. Issues nuevas: cookies del iframe de YouTube y canvas sin id en GraficoService (Facundo); falso verde de run-jasmine.js (corregirlo en esta PR); TypeError "reading 'classList'" con la semilla 95398 por HTTP (corregirlo en los specs si se puede).
6. Veredicto del TC12 y del TC13: "NO PASA en Best Practices – sin regresion" (BP 92 contra un umbral de 95), y aclarar de donde sale el umbral.
Mejoras: justificar Claude Code frente a Copilot Agent, dejar escrita la decision de docs/04-testing/, incrustar las capturas *-summary.png y re-verificar la #151 contra develop.
Verificacion: npm test 2 veces y prueba del fix de run-jasmine.js en una copia temporal fuera del repo.
```

**Ajustes y decisiones:**
- **MOMENTO 1 restaurado.** Las rondas anteriores habían reemplazado en el MOMENTO 1 los "[Librería a definir]" por Chart.js y `GraficoService`. Eso reescribía la planificación después de ejecutarla. Se volvió el MOMENTO 1 (líneas 13 a 181) byte a byte a su estado en `2d987a9`, comprobado con `diff` contra `git show 2d987a9:…`, y la instanciación quedó documentada en la sección 1.4.
- **`run-jasmine.js` con falso verde.** Si Jasmine no cargaba o no ejecutaba ningún spec, el script imprimía `null` o "No specs found" y terminaba con 0. Ahora consulta `jsApiReporter` y termina con 1 si Jasmine no se cargó, si la corrida no terminó en 60 s, si no se ejecutó ningún spec, si quedó incompleta o si Jasmine informó errores globales. Si Jasmine no se cargó, falla en el acto, sin esperar el timeout. Evidencia en la sección 2.6.
- **`TypeError` de Bootstrap.** Se reprodujo por HTTP con la semilla 95398, pero recién esperando 8 s después del fin de la corrida: 2 errores en `Toast.hide()`. Aislando specs con `?spec=` se identificó la causa en INT-RC15-01: los 3 clics seguidos dejaban 2 temporizadores de autohide huérfanos que `dispose()` no cancela. Se corrigió en el spec, sin tocar código de la app (sección 2.6).
- **Issues nuevas.** Claude no crea issues: entregó los textos y la tester las creó en GitHub como #154 (canvas sin `id` en `GraficoService`), #155 (falso verde de `run-jasmine.js`), #156 (cookies del iframe de YouTube) y #157 (`TypeError` del Toast). Esos números figuran en este spec, en `changelog.md`, en los TC12/TC13 y en los dos `testing-doc.md`.

#### 1.4. Instanciación de los casos

El MOMENTO 1 se commiteó el 25/11/2026 (`09ba53e` y `2d987a9`), antes de que se mergearan la API y la librería. Por eso nombra la API de forma tentativa ("[API a definir]") y deja la librería sin definir ("[Librería a definir]"). Esos marcadores se conservan: muestran qué se sabía al planificar. La instanciación quedó registrada acá, con fecha y motivo.

| Casos | Instanciados sobre | Fecha | Motivo |
|---|---|---|---|
| API-01 a API-14 y REG-03 | `api/proveedores.json` (catálogo de 3 proveedores, `version: 1`) y `ApiService` (`js/api/apiService.js`): `fetchData`, `obtenerProveedores`, `validarProveedor`, `sanitizarTexto`, `aCatalogo`, `filtrarPorCategoria`, `filtrarPorPrecioMaximo` y `resumirCatalogo`. Integración con el DOM mediante `construirCatalogo()` de `js/script.js`. | 27/11/2026 (`e1b4726`) | La PR #147 (`feature/dev-async-fetch-api`) se mergeó con esos nombres, que reemplazan a los tentativos de `spec-dev-async-fetch.md`. El "recurso" de la API es el JSON estático servido por GitHub Pages, así que en los tests `fetch` se mockea siempre y nunca se llama a la red. |
| LIB-01 a LIB-06 | **Chart.js 4.4.7** (`dist/chart.umd.js`) mediante `GraficoService` (`js/charts/graficoService.js`: `renderizar()` y `destruir()`) y las funciones del controlador `pintarGrafico()`, `actualizarGraficoPresupuesto()` y `actualizarGraficoCatalogo()`: dona de gasto por categoría (Presupuesto) y barras de proveedores por categoría (Catálogo). | 27/11/2026 (`07fdf36`) | El equipo eligió Chart.js en la PR #149 (`feature/dev-libreria-externa-chartjs`, issue #148), mergeada en `develop` @ `c8d7338`. Los 6 casos genéricos se instanciaron sin cambiar su sentido: el contenedor es un `<canvas>`, la "falla del CDN" es `window.Chart` ausente y la interacción con el sistema es la salida de `ApiService.resumirCatalogo()`. |
| TC13 (post-librería) | Merge de la PR #149 en `develop` @ `c8d7338`. | 27/11/2026 (`7ece489`) | La fila del TC13 del MOMENTO 1 dice "después del merge de la rama de la librería externa"; esa rama resultó ser `feature/dev-libreria-externa-chartjs`. |

#### 1.5. Decisiones de herramienta y de ubicación

- **Claude Code y no Copilot Agent.** La tarea no era solo escribir código: había que ejecutar la suite y verificar empíricamente cada afirmación. Claude Code corre comandos en la terminal del proyecto, así que pudo ejecutar `npm test` varias veces con semillas distintas, levantar Playwright para las capturas, la corrida con la red bloqueada y las reproducciones de los bugs, correr las tres corridas de Lighthouse CLI del TC13 y comparar hashes del sitio publicado contra `origin/develop`. Cada número de este spec sale de esas ejecuciones. Con un asistente que solo propone código, esas verificaciones habrían quedado manuales. Además, se pudo restringir por prompt a solo lectura en git, lo que mantuvo los commits en manos de la tester.
- **`docs/04-testing/` y no `/docs/03-testing/`.** La consigna nombra `/docs/03-testing/`, pero en este repositorio `docs/03-specs/` ya ocupa el prefijo 03 y los Test Cases 1 a 10 de las entregas anteriores están en `docs/04-testing/`, junto con su `testing-doc.md` y sus capturas. Los TC11, TC12 y TC13 se guardaron en la misma carpeta, para mantener la numeración y los enlaces de los test cases anteriores en un único lugar.

### 2. Resultados de ejecución de la suite Jasmine

#### 2.1. Ejecución de `npm test` con `api.spec.js` y REG-03

Antes de los cambios, la suite daba **330 specs, 0 failures** (exit 0). Con `api.spec.js` y REG-03 se ejecutó `npm test` tres veces, con orden aleatorio:

| Ejecución | Semilla | Specs | Failures | Errores de consola | Exit code |
|---|---|---|---|---|---|
| 1 | 99406 | 344 | 0 | 0 | 0 |
| 2 | 10592 | 344 | 0 | 0 | 0 |
| 3 | 75674 | 344 | 0 | 0 | 0 |

Los 14 specs nuevos son API-01 a API-14. REG-03 no suma specs: adapta los seis del Flujo 3.

#### 2.2. Estado de los casos

| ID | Estado | Observación |
|---|---|---|
| API-01 | ✅ Pasa | `obtenerProveedores()` devuelve los 3 proveedores; `fetch` se llama una vez con `api/proveedores.json` y una señal de `AbortController`. |
| API-02 | ✅ Pasa | Se descartan 12 registros inválidos (incluidos un nombre que solo tiene un bloque `<script>` y una categoría que solo tiene un bloque `<style>`), con un `console.warn` por cada uno; los 3 válidos se devuelven sin cambios. |
| API-03 | ✅ Pasa | `Error` con "404" y una sola llamada a `fetch` (sin reintento). |
| API-04 | ✅ Pasa | `Error` con "500" y una sola llamada a `fetch` (sin reintento). |
| API-05 | ✅ Pasa | Error de red: 2 llamadas y luego "Error de red al obtener…". Si el segundo intento responde, la carga se recupera. Timeout de 5 s simulado con `jasmine.clock()`: aborta, reintenta y propaga el error. |
| API-06 | ✅ Pasa | Cuerpo no JSON: "JSON inválido en…"; estructura inesperada: "La estructura del catálogo de proveedores es inválida."; sin proveedores válidos: "El catálogo no contiene proveedores válidos.". Ninguno se confunde con un error HTTP o de red ni se reintenta. |
| API-07 | ✅ Pasa | `aCatalogo()` devuelve un `CatalogoProveedores` con instancias de `Proveedor` que conservan sus valores. |
| API-08 | ✅ Pasa | Filtros por categoría (sin mayúsculas ni tildes) y por precio máximo inclusivo. |
| API-09 | ✅ Pasa | Sin coincidencias, los filtros devuelven `[]` sin lanzar errores. |
| API-10 | ✅ Pasa | `resumirCatalogo()` coincide con el cálculo a mano (cantidad, promedio, mínimo y máximo por categoría). |
| API-11 | ✅ Pasa | Con `[]` devuelve el valor inicial: un objeto sin prototipo y sin claves. |
| API-12 | ✅ Pasa | Con `fetch` pendiente: indicador con `role="status"`, `aria-live="polite"` y spinner; búsqueda y filtro deshabilitados. |
| API-13 | ✅ Pasa | Se renderizan los proveedores recibidos y el resumen por categoría, desaparece el indicador de carga y el filtro de categoría se arma con los datos recibidos. |
| API-14 | ✅ Pasa | Tras HTTP 500 o error de red: aviso amigable sin detalles técnicos, botón "Reintentar" y fallback con los 3 proveedores de `DATOS_SEMILLA`; "Reintentar" vuelve a cargar el catálogo. |
| REG-03 | ✅ Pasa | Los seis casos del Flujo 3 (búsqueda por texto, filtro por categoría y combinaciones) pasan con el catálogo cargado desde un `fetch` mockeado. |

Ningún caso quedó en `pending`.

#### 2.3. Runner sin dependencia de red

`js/test/test-runner.html` ya no hace requests a internet: Jasmine 5.10.0, Bootstrap 5.3.3 y Chart.js 4.4.7 se cargan desde `js/test/vendor/` (ver la sección 1.2 y `js/test/vendor/LEEME.md`). `grep "http" js/test/test-runner.html` no devuelve ninguna línea. Con las copias locales, antes de agregar `library.spec.js`, `npm test` dio **344 specs, 0 failures** (exit 0), los mismos specs que la sección 2.1.

| Corrida con la red bloqueada | Semilla | Specs | Failures | Errores de consola | Requests a internet | Exit code |
|---|---|---|---|---|---|---|
| Runner anterior (HEAD, CDN) | — | Jasmine no cargó | — | 12 | 7 abortadas | 1 |
| Runner con `vendor/` | 35588 | 350 | 0 | 0 | 0 (33 requests locales) | 0 |

#### 2.4. Ejecución de `npm test` con `library.spec.js`

| Ejecución | Semilla | Specs | Failures | Errores de consola | Exit code |
|---|---|---|---|---|---|
| 1 | 05168 | 350 | 0 | 0 | 0 |
| 2 | 15896 | 350 | 0 | 0 | 0 |
| 3 | 65032 | 350 | 0 | 0 | 0 |

Los 6 specs nuevos son LIB-01 a LIB-06. Además, `library.spec.js` se ejecutó 5 veces por separado (`?spec=library.spec.js`, con semillas aleatorias): 6 specs, 0 failures y 0 errores de consola en todas.

#### 2.5. Estado de los casos de la librería

| ID | Estado | Observación |
|---|---|---|
| LIB-01 | ✅ Pasa | `Chart.version` es `4.4.7`. `GraficoService.renderizar()` devuelve una instancia de `Chart` asociada al canvas (`Chart.getChart(canvas)`). `destruir()` llama una vez a `destroy()` y libera el canvas; repetirlo o llamarlo con `null` no lanza, y después se puede volver a crear un gráfico en el mismo canvas. Al iniciar la app, los dos canvas del fixture ya tienen gráfico. |
| LIB-02 | ✅ Pasa | Dona: `type: "doughnut"`, una categoría por etiqueta, `responsive: true`, `maintainAspectRatio: false` y el título "Gasto por categoría". Barras: `type: "bar"`, el dataset "Proveedores", `beginAtZero`, `ticks.precision: 0` y el título "Proveedores por categoría". En el DOM, cada gráfico ocupa el alto fijo de su contenedor: 220 px y 180 px. |
| LIB-03 | ✅ Pasa | Los datos de la dona son los subtotales del modelo (`[420000, 70000, 48000, 32000, 10000]`). Al cambiar una cantidad, el gráfico anterior se destruye y el nuevo tiene los subtotales recalculados. Tras 6 recálculos sigue habiendo una sola instancia en el canvas. El descuento no cambia la dona, como documenta `libreria-doc.md`. `renderizar()` sobre un canvas propio destruye el gráfico anterior. |
| LIB-04 | ✅ Pasa | `renderizar(null)` devuelve `null`; `pintarGrafico(null, …)`, `actualizarGraficoPresupuesto({}, …)` y `actualizarGraficoCatalogo({}, …)` no lanzan. Con una cantidad negativa o un descuento de 150: total "—", canvas oculto y aviso "El gráfico se muestra cuando las cantidades y el descuento son válidos.". Con todas las cantidades en 0: "Todavía no hay gasto para mostrar en el gráfico.". Al corregir los datos, el gráfico reaparece y el aviso se oculta. |
| LIB-05 | ✅ Pasa | Sin `window.Chart`, `renderizar()` devuelve `null` sin lanzar. El presupuesto sigue calculando ($510.000) y la búsqueda del catálogo sigue funcionando ("1 proveedor encontrado"). Los dos gráficos muestran "El gráfico no está disponible: no se pudo cargar la librería Chart.js." y `#aviso-app` no aparece. Con `Chart` restaurado, el siguiente recálculo vuelve a dibujar. |
| LIB-06 | ✅ Pasa | Las barras reciben exactamente la salida de `ApiService.resumirCatalogo()` (espiada con `callThrough`): las etiquetas son `Object.keys(resumen)` y los datos, las cantidades, sin transformar. También siguen el filtro por categoría. Con un filtro sin resultados muestran "No hay proveedores para graficar con este filtro."; mientras carga, "Cargando el gráfico del catálogo…"; y en el fallback tras un HTTP 500, "El gráfico estará disponible cuando se cargue el catálogo actualizado.", también al buscar. Una carga exitosa posterior vuelve a mostrar el gráfico. |

Ningún caso quedó en `pending`. El único hallazgo, latente (dos canvas sin `id` en `GraficoService`), no afecta a la app y quedó como issue [#154](https://github.com/carolabenvenuto-uces/planit/issues/154) (sección 4).

#### 2.6. Correcciones de la review: `run-jasmine.js` e INT-RC15-01

**Falso verde de `run-jasmine.js`.** Se probó en copias temporales del repositorio, fuera de la carpeta del proyecto (sin `node_modules` ni `.git`), cada una con una sola cosa rota, comparando el script de HEAD con el corregido:

| Escenario | `run-jasmine.js` anterior (HEAD `7ece489`) | `run-jasmine.js` corregido |
|---|---|---|
| Copia sin cambios | `350 specs, 0 failures` · exit 0 | `350 specs, 0 failures` · exit 0 |
| Sin ningún `<script>` de spec en `test-runner.html` | "Incomplete: No specs found" · **exit 0 (falso verde)** | `ERROR: No se ejecutó ningún spec.` · exit 1 |
| `vendor/jasmine-5.10.0/boot1.js` vacío (Jasmine carga pero no arranca) | `null` · **exit 0 (falso verde)** | `ERROR: La corrida de Jasmine no terminó en 60 s.` · exit 1 |
| Sin `vendor/jasmine-5.10.0/jasmine.js` | `null` · exit 1, solo porque hubo errores de consola | `ERROR: Jasmine no se cargó…` · exit 1 en 1 s, sin esperar el timeout |

**`TypeError` en `Toast.hide()`.** Por HTTP, con la semilla 95398 y esperando 8 s después del fin de la corrida, aparecían 2 `TypeError: Cannot read properties of null (reading 'classList')` en `Toast.hide()` → `isShown()`, en 5 de 5 corridas. Con `?spec=` se aisló el origen: INT-RC15-01 daba 2 errores; INT-RC15-02 e INT-RC14-05, que muestran el Toast una sola vez, 0. Los 3 clics seguidos de INT-RC15-01 programaban 3 autohide de 4000 ms y Bootstrap solo guarda el último, así que `dispose()` dejaba 2 huérfanos. Como la corrida termina antes de esos 4 s y `run-jasmine.js` cierra la página a los 300 ms, el error quedaba fuera de la corrida y no lo veía nadie. INT-RC15-01 ahora espera `shown.bs.toast` entre clic y clic, y cada `show()` cancela el temporizador anterior. No se tocó código de la app.

| Verificación después de la corrección (por HTTP, esperando 6–8 s tras el fin) | Specs | Failures | Errores |
|---|---|---|---|
| Solo INT-RC15-01, semilla 95398 | 1 | 0 | 0 |
| Suite completa, semilla 95398 (3 corridas) | 350 | 0 | 0 |
| Suite completa, 5 semillas aleatorias (69524, 46092, 58756, 18785 y 45787) | 350 | 0 | 0 |

**`npm test` con todos los cambios de la review:**

| Ejecución | Semilla | Specs | Failures | Errores de consola | Exit code |
|---|---|---|---|---|---|
| 1 | 47243 | 350 | 0 | 0 | 0 |
| 2 | 34125 | 350 | 0 | 0 | 0 |
| 3 (archivos finales) | 06068 | 350 | 0 | 0 | 0 |
| 4 (archivos finales) | 92483 | 350 | 0 | 0 | 0 |

### 3. Resultados de las auditorías Lighthouse (Test Cases 11, 12 y 13)

**Umbral de aceptación: ≥ 95 en cada categoría.** Lo pide la consigna del Segundo Parcial para las cuatro categorías auditadas, y se fijó como umbral de aceptación en la sección 2 del TC11, que los TC12 y TC13 mantienen sin cambios. Es independiente del criterio de **regresión** del MOMENTO 1 (sección 3.3: caída de 5 puntos o más, o cambio de calificación de LCP, TBT o CLS). Por eso un test case puede no pasar el umbral sin tener regresión: es lo que ocurre con Best Practices.

Medianas de 3 corridas en modo Desktop, sobre [carolabenvenuto-uces.github.io/planit](https://carolabenvenuto-uces.github.io/planit/), con Lighthouse 13.6.0:

| Test Case | Estado auditado | Perf. | Acc. | BP | SEO | FCP | LCP | TBT | CLS | SI | Veredicto |
|---|---|---|---|---|---|---|---|---|---|---|---|
| [11 – Baseline](../../04-testing/test-case-11-lighthouse-baseline.md) | `master` (= `develop` tras la AO4) | 95 | 97 | 92 | 91 | 0,89 s | 0,96 s | 0 ms | 0,071 | 1,42 s | Línea base (sin veredicto) |
| [12 – Post-fetch](../../04-testing/test-case-12-lighthouse-post-fetch.md) | `develop` @ `6aae3d8` (PR #147) | 96 | 97 | 92 | 100 | 0,80 s | 1,14 s | 0 ms | 0,071 | 1,07 s | ❌ NO PASA en Best Practices – sin regresión |
| [13 – Post-librería](../../04-testing/test-case-13-lighthouse-post-library.md) | `develop` @ `c8d7338` (PR #149) | 96 | 97 | 92 | 100 | 0,84 s | 1,15 s | 0 ms | 0,061 | 0,98 s | ❌ NO PASA en Best Practices – sin regresión |

**Test Case 13:** ejecutado el 27/11/2026, después de verificar que Pages servía `develop` @ `c8d7338`: el SHA-256 de `index.html`, `js/script.js`, `js/charts/graficoService.js` y `api/proveedores.json` coincide con el de `origin/develop`, y `api/proveedores.json` responde 200. **No hay regresión** respecto del TC12: las cuatro categorías quedan igual, y LCP (+0,01 s), TBT y CLS (−0,010) conservan su calificación. Chart.js agrega 59,0 KiB transferidos (el 96 % del aumento de peso de la página) y unos 190 ms de CPU, sin bloquear el renderizado y con TBT de 0 ms. El elemento LCP sigue siendo `span#resumen-alerta-texto`. El CLS sale del `<tfoot>` del presupuesto (#150) y de `header-actions`, no de los gráficos. Las auditorías que fallan son las mismas del TC12: `color-contrast` (#140), `errors-in-console` por el favicon (#142) e `inspector-issues` por el iframe de YouTube ([#156](https://github.com/carolabenvenuto-uces/planit/issues/156)). Se suma una observación sin peso en el puntaje: 25,8 KiB de JavaScript sin usar en `chart.umd.js`, en una de las tres corridas.

**Veredicto del TC12 y del TC13: NO PASA en Best Practices – sin regresión.** Performance, Accessibility y SEO superan el umbral de 95, pero Best Practices queda en **92** en los tres momentos del parcial. Según el reporte JSON de la corrida mediana, la categoría promedia 26 auditorías con peso 1 y fallan 2: `errors-in-console`, por el 404 de `favicon.ico` en la raíz del dominio ([#142](https://github.com/carolabenvenuto-uces/planit/issues/142)), e `inspector-issues`, por el aviso de cookies del iframe de `youtube-nocookie.com` ([#156](https://github.com/carolabenvenuto-uces/planit/issues/156)). 24/26 = 0,92. Corregir cualquiera de las dos lleva la categoría a 96 (25/26) y corregir ambas, a 100. Las dos causas ya estaban en la línea base del TC11, así que ninguna PR del parcial introdujo una regresión. En el TC13, el LCP sigue además en el límite de "buena".

**Capturas del resumen de cada auditoría** (corrida mediana; el resto de las capturas está en cada test case):

| TC11 – Baseline | TC12 – Post-fetch | TC13 – Post-librería |
|---|---|---|
| ![TC11: Performance 95, Accessibility 97, Best Practices 92, SEO 91](../../04-testing/screenshots/historico/lighthouse-baseline-summary.png) | ![TC12: Performance 96, Accessibility 97, Best Practices 92, SEO 100](../../04-testing/screenshots/historico/lighthouse-post-fetch-summary.png) | ![TC13: Performance 96, Accessibility 97, Best Practices 92, SEO 100](../../04-testing/screenshots/historico/lighthouse-post-library-summary.png) |

### 4. Bugs y regresiones reportados

**Regresiones: ninguna.** Ni la PR #147 ni la PR #149 hicieron caer una categoría de Lighthouse 5 puntos o más ni cambiaron la calificación de LCP, TBT o CLS (sección 3), y la suite completa siguió en verde después de cada merge (REG-04).

**Issues reportadas por QA en el Segundo Parcial: 12.** 6 salieron del TC11 (#140 a #145), 2 del TC12 y de la review de la PR #147 (#150 y #151) y 4 de la review de la PR #152. Estado al 27/11/2026, leído de la API pública de GitHub; las 4 nuevas (#154 a #157) se crearon a partir de los textos entregados con esta corrección.

| Issue | Título | Origen | Asignada a | Estado |
|---|---|---|---|---|
| [#140](https://github.com/carolabenvenuto-uces/planit/issues/140) | [A11y] Contraste insuficiente en botones "Marcar pendiente" y "Eliminar" de la tabla de invitados | TC11 (A1) | @FacundoGuiraldes (Dev Librerías Externas) | Abierta. Sigue fallando `color-contrast` en el TC12 y el TC13. |
| [#141](https://github.com/carolabenvenuto-uces/planit/issues/141) | [SEO] Agregar meta description a index.html | TC11 (S1) | @carolabenvenuto-uces (Dev Async) | Abierta. **Verificada en el TC12** (SEO 91 → 100): puede cerrarse. |
| [#142](https://github.com/carolabenvenuto-uces/planit/issues/142) | [Best Practices] Error 404 en consola por falta de favicon | TC11 (B1) | @FacundoGuiraldes (Dev Librerías Externas) | Abierta. Una de las 2 causas de Best Practices 92 en el TC12 y el TC13. |
| [#143](https://github.com/carolabenvenuto-uces/planit/issues/143) | [Performance] Imágenes del catálogo sobredimensionadas | TC11 (P1) | @carolabenvenuto-uces (Dev Async) | Abierta. **Verificada en el TC12** (ahorro de 485 → 55 KiB; página de 1731 → 1305 KiB): puede cerrarse. |
| [#144](https://github.com/carolabenvenuto-uces/planit/issues/144) | [A11y] El nombre accesible de "Sumar al Evento" no incluye el texto visible | TC11 (A2) | @carolabenvenuto-uces (Dev Async) | Abierta. **Verificada en el TC12** (`label-content-name-mismatch` aprobada): puede cerrarse. |
| [#145](https://github.com/carolabenvenuto-uces/planit/issues/145) | [Performance] Cadena de CSS que bloquea el renderizado (@import de Google Fonts) | TC11 (P3) | @FacundoGuiraldes (Dev Librerías Externas) | Abierta. Sigue siendo el principal riesgo para el LCP en el TC13. |
| [#150](https://github.com/carolabenvenuto-uces/planit/issues/150) | [Dev Eventos+DOM] CLS de 0,068 por el tfoot de la tabla de presupuesto | TC12 (P2) | @FacundoGuiraldes | Abierta. En el TC13 el `<tfoot>` aporta 0,059. |
| [#151](https://github.com/carolabenvenuto-uces/planit/issues/151) | [Dev Async] El spinner del catálogo queda girando si también falla el fallback | Review de la PR #147 | @carolabenvenuto-uces (Dev Async) | Abierta. **Re-verificada el 27/11/2026: se sigue reproduciendo** (ver abajo). |
| [#156](https://github.com/carolabenvenuto-uces/planit/issues/156) | [Best Practices] Aviso de cookies del iframe de YouTube en el panel Issues | TC11 a TC13 (B2) | @FacundoGuiraldes (Dev Librerías Externas) | Nueva. La otra causa de Best Practices 92. |
| [#154](https://github.com/carolabenvenuto-uces/planit/issues/154) | [Dev Librerías Externas] GraficoService: dos canvas sin id comparten la clave y el segundo gráfico destruye al primero | `library.spec.js` (sección 1.2) | @FacundoGuiraldes (Dev Librerías Externas) | Nueva. Latente, prioridad baja: los canvas de la app tienen `id`. |
| [#155](https://github.com/carolabenvenuto-uces/planit/issues/155) | [Tester QA] run-jasmine.js termina con exit 0 si Jasmine no carga o no ejecuta specs | Review de la PR #152 | @ValeriaMSilva (Tester QA/JS) | Nueva. **Corregida en esta PR** (sección 2.6); se cierra con el merge de la #152. |
| [#157](https://github.com/carolabenvenuto-uces/planit/issues/157) | [Tester QA] TypeError "reading 'classList'" sin capturar por temporizadores huérfanos del Toast en INT-RC15-01 | Review de la PR #152 | @ValeriaMSilva (Tester QA/JS) | Nueva. **Corregida en esta PR** (sección 2.6); se cierra con el merge de la #152. |

**Re-verificación de la #151 sobre `develop` @ `c8d7338` (27/11/2026).** `js/script.js` de `develop` es idéntico al de esta rama, y el `.catch` de `iniciarCargaCatalogo()` sigue igual: solo llama a `renderAvisoGlobal()` con `error.message`. Se reprodujo con Playwright sobre `index.html` servido en `localhost`, sin modificar el repositorio: `api/proveedores.json` respondiendo HTTP 500 y `CatalogoProveedores.fromJSON` reemplazado en la página por una función que lanza, para simular que también falla el fallback.

| Criterio de aceptación de la #151 | Resultado a los 15 s | ¿Cumple? |
|---|---|---|
| No queda el spinner | `#contenedor-catalogo` sigue con el spinner y "Cargando proveedores…", 0 tarjetas | ❌ |
| Mensaje amigable, sin el texto técnico | `#aviso-app` muestra "No se pudo cargar el catálogo: fallo simulado del fallback"; `#catalogo-vacio` sigue oculto | ❌ |
| Controles habilitados | Búsqueda y filtro de categoría habilitados (los rehabilita el `finally` de `construirCatalogo()`) | ✅ |
| 0 Uncaught y 0 `unhandledrejection` | 0 `pageerror` y 0 `unhandledrejection` | ✅ |

La issue sigue abierta y vigente: faltan los dos primeros criterios.

### 5. Checklist de cierre

Ítems de la sección 5 del MOMENTO 1, con su evidencia:

- [x] `spec-tester-qa-segundo-parcial.md` commiteado antes que cualquier test nuevo y antes de la primera auditoría: `09ba53e` (25/11, 11:22), antes de la corrida del TC11 (25/11, 11:38) y de `api.spec.js` (`e1b4726`, 27/11). El MOMENTO 1 sigue igual que en `2d987a9` (sección 1.3).
- [x] Test Case 11 (baseline) ejecutado y documentado antes del merge de cualquier feature del parcial: corrida del 25/11 sobre `master` @ `62e7e33`, antes del merge de la PR #147 (`6aae3d8`, 26/11); commit `ae59112`.
- [x] `js/test/api.spec.js` con casos de éxito, error HTTP, error de red, procesamiento con `map`/`filter`/`reduce` e integración con el DOM, sin dependencia de la red: API-01 a API-14, todos con `fetch` mockeado (sección 2.2).
- [x] `js/test/library.spec.js` con casos de inicialización, configuración, funcionalidad principal, manejo de errores e interacción con el sistema: LIB-01 a LIB-06 (sección 2.5).
- [x] `script.spec.js` y `models.spec.js` actualizados si cambian el controlador o las clases POO: el Flujo 3 de `script.spec.js` se adaptó al catálogo cargado con `fetch` (REG-03). Las clases POO no cambiaron en el parcial (`git diff fe2a056 c8d7338 -- js/models` vacío), así que REG-01 y REG-02 no aplican y `models.spec.js` no se modificó. INT-RC15-01 se corrigió en la review (sección 2.6).
- [x] `js/test/test-runner.html` actualizado con los nuevos scripts y specs: `api.spec.js`, `library.spec.js`, `apiService.js`, `graficoService.js`, Chart.js y el stub de `fetch`, y las librerías en `vendor/` (sección 2.3).
- [x] Suite completa ejecutada con `npm test`, con 0 fallas y el resultado documentado: 350 specs, 0 failures, exit 0 (secciones 2.4 y 2.6), también con la red bloqueada (sección 2.3). `run-jasmine.js` ya no puede dar un falso verde (sección 2.6).
- [x] Test Case 12 (post-fetch) ejecutado y documentado después del merge de `feature/dev-async-fetch-api`: corrida del 26/11, 12:41, sobre `develop` @ `6aae3d8` (merge de las 12:12) — [test-case-12-lighthouse-post-fetch.md](../../04-testing/test-case-12-lighthouse-post-fetch.md).
- [x] Test Case 13 (post-librería) ejecutado y documentado después del merge de la librería: corrida del 27/11, 20:02, sobre `develop` @ `c8d7338` (merge de las 19:42) — [test-case-13-lighthouse-post-library.md](../../04-testing/test-case-13-lighthouse-post-library.md).
- [x] `js/test/testing-doc.md` y `docs/04-testing/testing-doc.md` actualizados con las suites y auditorías nuevas: suites API y LIB, REG-03, runner sin red y 350 specs; TC12 y TC13 en la tabla de 13 test cases, con su veredicto.
- [x] Bugs y regresiones reportados como issues en GitHub, asignados al rol correspondiente: 12 issues, sin regresiones (sección 4). Las 4 nuevas son #154 a #157.
- [x] Contribución registrada en `changelog.md` con enlaces a la PR y a la issue: entrada de la #152 en "[Release Segundo Parcial] - 2026-11-27", con el mismo texto que la PR #153 más las 4 issues nuevas.

**Pendiente fuera de esta rama:** Best Practices no alcanza el umbral de 95 hasta que se corrija #142 o #156 (cualquiera de las dos alcanza), y #141, #143 y #144 pueden cerrarse por la verificación del TC12.

### 6. Fase 2 - RC8: re-auditoría Lighthouse sobre el despliegue final

**Corrección:** RC8 ([#181](https://github.com/carolabenvenuto-uces/planit/issues/181)): "rehacer TC11, TC12 y TC13 sobre el despliegue final y actualizar reportes, capturas, veredictos e issues". El docente había medido Best Practices 77, con 37 cookies de terceros, por debajo del umbral obligatorio de 95. Se cierra junto con RC9 ([#171](https://github.com/carolabenvenuto-uces/planit/issues/171)). Rama: `fix/tester-rc8-lighthouse-despliegue-final`, creada desde `release/segundo-parcial`.

#### 6.1. Prompt utilizado

Se trabajó con Claude Code en VS Code, en dos pasos. Antes de escribir veredictos, el agente se detuvo después de auditar.

```text
Estoy en la rama fix/tester-rc8-lighthouse-despliegue-final, creada desde release/segundo-parcial. Tengo que
resolver RC8 y cerrar RC9 (#171). [...] REGLAS: NO hagas ninguna operacion de git que escriba. Solo archivos de
mi rol (docs/04-testing/, js/test/testing-doc.md, mi spec de Tester) y las notas indicadas abajo.
PASO 1 - Verificar el despliegue: confirma que https://carolabenvenuto-uces.github.io/planit/ sirve exactamente
origin/release/segundo-parcial (SHA-256 de index.html, js/script.js, css/styles.css, css/components.css,
css/bootstrap-overrides.css, js/charts/graficoService.js y js/utils/videoFachada.js). Si no coinciden, frena.
PASO 2 - Auditoria: Lighthouse 13.6.0, Chrome headless en incognito, 3 corridas Desktop (--preset=desktop) y
3 Mobile; mediana por Performance; los 4 puntajes, LCP, CLS, TBT, FCP, SI y los audits que fallan; estado de
cada diagnostico de PageSpeed citado por el docente. SI ALGUNA CATEGORIA QUEDA DEBAJO DE 95: FRENA.
PASO 3 - Documentacion (solo cuando yo confirme). PASO 4 - Entregame diff --stat, git add y texto de la PR.
```

```text
Segui con el PASO 3 tal como lo describi, con veredicto PASA por mediana en las 4 categorias de Desktop y
Mobile, con el metodo del spec (3 corridas, mediana). En cada TC: deja registrado el minimo de 94 en
Performance Mobile (corrida 1) y su explicacion [...] sin cambiar el veredicto; agrega la tabla de diagnosticos
de PageSpeed [...]; deja las mejoras opcionales (WebP/srcset, Bootstrap no bloqueante, minificar CSS) como
observaciones, no como fallas. Copia los HTML y JSON de las 6 corridas [...]. Sin operaciones de git que escriban.
```

**Ajustes y controles manuales:**
- Se verificó el despliegue antes de medir. `git ls-remote` confirmó que `origin/release/segundo-parcial` estaba en `95df740` (merge de la PR #180), y los SHA-256 de los 7 archivos publicados coincidieron con los de la rama.
- La decisión de seguir al PASO 3 fue de la Tester, después de revisar los resultados del PASO 2. Hubo una corrida Mobile con Performance 94 y la mediana fue 98. Se mantuvo el método del spec (3 corridas, mediana) y el mínimo se documenta con su explicación.
- El agente no hizo ninguna operación de git que escriba. El `git add`, el commit y la PR los hace la Tester.

#### 6.2. Resultados

`release/segundo-parcial` @ `95df740`, el 29/11/2026, con Lighthouse 13.6.0 y Chrome 158.0.8127.38 headless en incógnito. Mediana de 3 corridas por perfil:

| Perfil | Perf. (mín.–máx.) | Acc. | BP | SEO | FCP | LCP | TBT | CLS | SI | Veredicto |
|---|---|---|---|---|---|---|---|---|---|---|
| Desktop | 99 (99–100) | 100 | 100 | 100 | 0,73 s | 0,85 s | 0 ms | 0,002 | 0,81 s | ✅ PASA |
| Mobile | 98 (94–98) | 100 | 100 | 100 | 1,97 s | 1,97 s | 32 ms | 0,000 | 1,97 s | ✅ PASA |

**Veredicto del TC11, el TC12 y el TC13 sobre el despliegue final: PASA** en las 4 categorías, en Desktop y en Mobile. El mínimo de 94 en Performance Mobile (corrida 1, con FCP de 2,51 s contra 1,89 y 1,97 s en las otras dos) se debe a una variación de red, no a una regresión. Best Practices pasa de 92 a 100 por la fachada de YouTube (#156, PR #175) y el favicon (#142, PR #176). Accessibility pasa de 97 a 100 por el contraste (#140, PR #178). El CLS baja de 0,061 a 0,002 (#150, PR #179). Los diagnósticos de PageSpeed que citó el docente quedan así:
- **Resueltos:** las cookies de terceros y las fuentes.
- **Reducidos:** el bloqueo de renderizado (lo causa Bootstrap desde el CDN) y las imágenes.
- **Sin solución desde el repositorio:** la caché, porque GitHub Pages fija `max-age=600`.

El detalle está en la sección "Re-medición" de cada test case. Las mejoras opcionales (WebP y `srcset`, Bootstrap no bloqueante, minificar CSS) quedan como observaciones.

Evidencia: `docs/04-testing/screenshots/lighthouse-despliegue-final-*` (HTML, JSON y PNG de las corridas medianas) y las 6 corridas en `docs/04-testing/screenshots/despliegue-final/`. Las capturas y los reportes de la sección 3 se movieron sin cambios a `docs/04-testing/screenshots/historico/`, y sus enlaces se actualizaron.

#### 6.3. Nota sobre `GraficoService` (#154)

`GraficoService` **ya no registra los gráficos por `canvas.id`**: busca el gráfico de cada canvas con `Chart.getChart(canvas)` y envuelve `new Chart()` en `try/catch` ([#154](https://github.com/carolabenvenuto-uces/planit/issues/154), PR [#180](https://github.com/carolabenvenuto-uces/planit/pull/180)). El hallazgo de la sección 1.2, en el que dos canvas sin `id` compartían la clave `""`, queda resuelto. `library.spec.js` suma 2 casos (8 en total), y `npm test` sobre `95df740` da **366 specs, 0 failures**, código de salida `0` (semillas 22483 y 56873).
