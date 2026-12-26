# PlanIT - Plataforma All-in-One de Organización & Experiencias

---

**Benvenuto Carola**

**Programación Web I - Tecnicatura Universitaria en Programación de Sistemas (UCES)**

**Profesor:** Lic. Matías Velasquez

**Año:** 2026

## Introducción

---

**PlanIT** es un portal web que centraliza la organización de eventos sociales de cualquier escala. Su lema resume la propuesta: *"Armá tu evento a medida o elegí una experiencia lista para disfrutar"*. La persona usuaria puede crear un evento desde cero (un cumpleaños, una boda o una salida casual), definir su presupuesto estimado, contratar proveedores tradicionales (catering, ambientación, música) o elegir paquetes de experiencias listos, llamados **"plancitos"** (como un taller de cerámica con vino, una cata de gin o un show de magia).

**Propósito.** Reducir la fragmentación al planificar reuniones y festejos: en lugar de coordinar la información en varios canales, PlanIT ofrece un simulador visual para armar, comparar y controlar el evento desde un único lugar.

**Requisitos que aborda.** En la Actividad Obligatoria N°1 se definió, en el [Spec Maestro (`plan.md`)](plan.md), la estructura del simulador en cuatro secciones, que se mantienen en todas las entregas:

1. **Mi Evento:** formulario de alta con los datos principales del evento (nombre, tipo, ubicación y presupuesto estimado).
2. **Presupuesto:** tabla con los ítems contratados, subtotales, descuento y total, con aviso cuando se excede el presupuesto estimado.
3. **Catálogo de Experiencias/Proveedores:** tarjetas con buscador y filtros por texto y por categoría.
4. **Invitados:** lista con el estado de confirmación de cada invitado y sus métricas.

**Análisis de la Actividad Obligatoria N°1.** El Spec Maestro (`plan.md`) define la visión, el alcance y los criterios técnicos del proyecto, y es la referencia común para el desarrollo guiado por especificaciones (Spec-Driven Development, SDD), para los specs por rol y para la validación de Pull Requests y Code Reviews. En esa primera entrega el alcance fue la estructura HTML5 semántica y el maquetado inicial de una página navegable a nivel visual: la navegación principal, el formulario estático de alta de evento, la tabla de presupuesto y la lista de invitados con datos de ejemplo, y el catálogo de proveedores y plancitos con tarjetas, junto con el buscador y los controles de filtrado preparados para una implementación futura. No incluía persistencia de datos, autenticación, pagos, cálculo dinámico del presupuesto, envío real de formularios, filtros funcionales ni integración con una API. Ese alcance se fue ampliando en cada entrega: estilos y diseño responsive, Bootstrap 5, lógica de negocio en JavaScript, programación orientada a objetos con persistencia en el navegador y, en el Segundo Parcial, consumo asíncrono de datos con `fetch` y gráficos con Chart.js.

El sitio está publicado en GitHub Pages: [carolabenvenuto-uces.github.io/planit](https://carolabenvenuto-uces.github.io/planit/).

## Stack tecnológico

---

PlanIT es una aplicación **frontend en Vanilla JavaScript** (sin frameworks), publicada como sitio estático:

- **Estructura y estilos:** HTML5 semántico y CSS3 (variables, Flexbox, Grid y Media Queries) organizados en `styles.css`, `components.css` y `responsive.css`, con **Bootstrap 5.3.3** por CDN e identidad visual centralizada en `bootstrap-overrides.css`.
- **Lógica:** JavaScript orientado a objetos, con las clases del dominio en `js/models/` (`Evento`, `Presupuesto`, `ItemContratado`, `Invitado`, `ListaInvitados`, `Proveedor`, `CatalogoProveedores`, `Validador`) y un controlador de interfaz y eventos en `js/script.js` que manipula el DOM sin `innerHTML`.
- **Persistencia:** `localStorage` y `sessionStorage`, encapsulados en `js/utils/storage.js`.
- **Datos asíncronos:** `fetch` con `async`/`await`, `AbortController` (timeout de 5 s) y reintento ante errores de red en `js/api/apiService.js`, que consume el JSON estático `api/proveedores.json`.
- **Librerías externas:** **Chart.js 4.4.7** para los gráficos del presupuesto y del catálogo (`js/charts/graficoService.js`).
- **Testing y calidad:** **Jasmine 5.10** (runner `js/test/test-runner.html`), **Playwright** con Node.js 20 o superior para ejecutar los tests en Chromium headless (`npm test`) y auditorías **Lighthouse**.
- **Herramientas y despliegue:** Git y GitHub (GitFlow, GitHub Projects, plantillas de Pull Request) y **GitHub Pages**; diagramas en PlantUML y mockups en Figma.

La documentación detallada de cada entrega está en [`docs/`](docs/) y el historial de cambios en [`changelog.md`](changelog.md).

## Anexos

---

- [Mesa N° 660092 - N° Matrícula 158686 - Anexo - “Frameworks y Node JS”](anexos-mesa-660092-matricula-158686/anexos.md)
