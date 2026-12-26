# Anexo - “Frameworks y Node JS”

---

JavaScript nació como un lenguaje para dar interactividad a las páginas en el navegador, pero hoy cuenta con un ecosistema que cubre todas las capas de una aplicación web. En ese ecosistema conviene distinguir tres tipos de herramientas:

- **Entornos de ejecución:** permiten ejecutar JavaScript fuera del navegador. El principal es **Node.js**, construido sobre el motor V8 de Chrome. Node.js no es un framework: es la base sobre la que corren los frameworks del lado del servidor, las herramientas de línea de comandos y los gestores de paquetes como **npm** (que PlanIT ya usa para instalar Playwright y correr `npm test`).
- **Librerías:** conjuntos de código preescrito que resuelven un problema puntual; el código de la aplicación decide cuándo llamarlas. Se incorporan descargando sus archivos o desde un CDN. PlanIT ya integra **Chart.js** (gráficos) por CDN.
- **Frameworks:** proponen una estructura completa para organizar la aplicación y son ellos los que invocan el código del desarrollador (inversión de control). Se dividen en frameworks de **diseño e interfaz**, como **Bootstrap** (el framework CSS que PlanIT ya usa desde el Primer Parcial) o Tailwind CSS; de **desarrollo frontend**, como React, Vue.js, Angular o Svelte, que trabajan con componentes, plantillas, directivas, binding y eventos; y de **backend o full stack** sobre Node.js, como Express, NestJS, Next.js o Nuxt. A su alrededor existen herramientas de compilación y empaquetado como **Vite** o **webpack**.

Cuando varias de estas tecnologías se combinan para cubrir todas las capas de una aplicación se habla de un **stack**. Los dos stacks más difundidos que usan JavaScript de punta a punta son MERN y MEAN:

- **MERN:** **M**ongoDB (base de datos NoSQL orientada a documentos JSON), **E**xpress (framework de servidor y API REST), **R**eact (biblioteca de interfaces basada en componentes) y **N**ode.js (entorno de ejecución del servidor).
- **MEAN:** comparte MongoDB, Express y Node.js, pero reemplaza React por **A**ngular, un framework frontend completo basado en TypeScript.

**MERN vs MEAN**

| Aspecto | MERN (React) | MEAN (Angular) |
| --- | --- | --- |
| Tipo de frontend | Biblioteca enfocada en la vista; el enrutamiento, los formularios y el estado se suman con librerías externas | Framework completo con enrutamiento, formularios, inyección de dependencias y cliente HTTP incluidos |
| Lenguaje | JavaScript con JSX (TypeScript opcional) | TypeScript obligatorio |
| Curva de aprendizaje | Más suave: se empieza con componentes y se agregan piezas según la necesidad | Más pronunciada: exige aprender la arquitectura de módulos, servicios y decoradores |
| Flexibilidad | Alta: cada equipo elige sus librerías | Menor: impone una estructura común, útil en equipos grandes |
| Uso típico | Interfaces muy dinámicas y proyectos que crecen de a poco | Aplicaciones empresariales grandes con muchos desarrolladores |

En ambos stacks el mismo lenguaje (JavaScript) y el mismo formato de datos (JSON) recorren todas las capas: el navegador, el servidor y la base de datos. Esa es su principal ventaja frente a stacks que mezclan lenguajes.

Para PlanIT se eligieron dos frameworks que cubren las dos capas que el proyecto todavía resuelve "a mano": la vista del frontend (hoy construida con `document.createElement` en `js/script.js`) y la fuente de datos (hoy un JSON estático en `api/proveedores.json`).

Frameworks elegidos:

- [Framework - Vue.js](framework-vuejs.md)
- [Framework - Express](framework-express.md)
