# Framework - Vue.js

---

[Vue.js](https://vuejs.org/) es un framework de JavaScript de código abierto, creado por Evan You, para construir interfaces de usuario. Se define como un framework **progresivo**: puede usarse desde un archivo `<script>` cargado por CDN para darle comportamiento a una parte de una página existente, hasta una aplicación de una sola página (SPA) completa con herramientas de compilación como Vite. La versión estable actual es la 3.5.

Sus características destacadas son:

- **Plantillas y directivas:** el HTML se escribe como una plantilla con interpolaciones (`{{ }}`) y directivas, atributos especiales con prefijo `v-` que le indican a Vue qué hacer con el DOM: `v-if` (renderizado condicional), `v-for` (repetir un elemento por cada ítem de un array), `v-bind` o `:` (vincular un atributo) y `v-on` o `@` (escuchar un evento).
- **Binding:** el enlace de datos conecta el modelo con la vista. Con `v-bind` el binding es unidireccional (de los datos al DOM); con `v-model`, en los formularios, es bidireccional: lo que escribe la persona actualiza los datos y viceversa.
- **Eventos:** `@click="..."` o `@submit.prevent="..."` reemplazan a `addEventListener()` y a `event.preventDefault()`.
- **Reactividad:** cuando cambian los datos, Vue vuelve a renderizar solo lo que cambió, comparando un DOM virtual con el anterior.
- **Componentes:** la interfaz se divide en piezas reutilizables, cada una con sus datos de entrada (`props`), su lógica (`computed`, `methods`), su plantilla y los eventos que emite hacia el componente padre (`emits`).
- **Ecosistema:** Vue Router para el routing y la navegación entre vistas, y Pinia para compartir el estado entre componentes.
- **Seguridad por defecto:** las interpolaciones se insertan como texto, no como HTML, con lo cual se mantiene la protección contra inyección de código que hoy PlanIT logra usando `textContent`.

## Motivación y justificación

---

En PlanIT, el controlador `js/script.js` construye toda la interfaz dinámica con funciones de DOM: crea cada nodo con `document.createElement`, le asigna clases y atributos uno por uno y, cada vez que cambian los datos, vuelve a reemplazar los hijos del contenedor. Eso obliga a mantener a mano la sincronización entre el modelo (las clases de `js/models/`) y la vista. Por ejemplo, el proyecto necesita una caché (`estadoApp.tarjetasCatalogo`) para no reconstruir las tarjetas del catálogo en cada tecla del buscador, y funciones separadas para actualizar el contador de resultados y el mensaje de catálogo vacío.

Se eligió Vue.js por tres motivos:

1. **Es el único de los frameworks sugeridos que se incorpora de a poco sin cambiar la arquitectura de carga.** PlanIT usa scripts clásicos sin módulos ni bundler, y ya carga Bootstrap y Chart.js por CDN. Vue ofrece un build global (`vue.global.prod.js`) que se carga igual, de modo que se puede migrar una sección por vez (por ejemplo, solo el catálogo) mientras el resto sigue en Vanilla JS.
2. **Reutiliza el modelo de dominio existente.** Las clases `Proveedor`, `CatalogoProveedores`, `Presupuesto` y `ListaInvitados` siguen siendo la lógica de negocio; Vue solo reemplaza la capa de vista. Los tests de Jasmine sobre los modelos no se modifican.
3. **Simplifica las cuatro secciones dinámicas** (Mi Evento, Presupuesto, Catálogo e Invitados): las tarjetas, las filas de la tabla de presupuesto y la lista de invitados pasan a ser componentes que se actualizan solos cuando cambian los datos, y desaparecen la caché manual y las funciones de "re-render".

## Nivel de dificultad de adaptación

---

**Dificultad: media.** La curva de aprendizaje de Vue es de las más suaves entre los frameworks frontend, porque sus plantillas son HTML y no requiere aprender JSX (React) ni TypeScript (Angular). Los conceptos nuevos son la reactividad, los componentes con `props` y eventos (`emits`) y las directivas.

Cambios requeridos en el proyecto:

- Agregar el script de Vue en `index.html`, antes de `js/script.js`, con `integrity` (SRI) y `crossorigin`, igual que Bootstrap y Chart.js, y una copia local en `js/test/vendor/` para el runner.
- Reescribir las funciones de renderizado de `js/script.js` (`crearTarjetaProveedor`, `renderCatalogo`, `renderInvitados`, la tabla de presupuesto) como componentes. Es el cambio más grande: son la mayor parte del controlador.
- Tener en cuenta que Vue envuelve los objetos reactivos en un `Proxy`. Por eso, los `Map` que hoy usan instancias como clave (`estadoApp.presentacionProveedores`) deben consultarse con `Vue.toRaw()`, y las instancias de Chart.js deben marcarse con `Vue.markRaw()` para que Vue no las observe.
- Adaptar `script.spec.js`: los tests que verifican el DOM generado deben esperar a que Vue actualice la vista (`await Vue.nextTick()`).
- Los componentes de Bootstrap que funcionan por atributos (`data-bs-toggle="modal"`) siguen funcionando, porque Bootstrap escucha los clics a nivel de documento.

El esfuerzo estimado es moderado y puede repartirse por sección, que es justamente la ventaja de un framework progresivo.

## Ejemplo de código - "Antes y después":

---

**Antes (Vanilla JS):** [`js/script.js`, líneas 1276 a 1349](https://github.com/carolabenvenuto-uces/planit/blob/b7760dbaab9bbad4c7dd8e441f132020f88a7f28/js/script.js#L1276-L1349) (`crearTarjetaProveedor`):

```javascript
function crearTarjetaProveedor(proveedor) {
    // Datos de presentación del mismo registro del JSON del que salió el proveedor (RC7).
    const info = estadoApp.presentacionProveedores.get(proveedor) || {};
    const precio = formatearMonto(proveedor.precio) + " / " + proveedor.unidad;
    const detalles = [proveedor.categoria, info.capacidad, info.zona].filter(Boolean).join(" · ");

    const columna = crearElemento("div", {
        clase: "col-12 col-md-4",
        atributos: {
            "data-proveedor": "",
            "data-nombre": proveedor.nombre,
            "data-categoria": proveedor.categoria
        }
    });
    const tarjeta = crearElemento("article", { clase: "card" });

    if (info.imagen) {
        tarjeta.append(crearElemento("img", {
            atributos: { src: info.imagen, alt: info.alt || "", width: "450", height: "219", loading: "lazy" }
        }));
    }

    const cuerpo = crearElemento("div", { clase: "card-body" });
    cuerpo.append(
        crearElemento("span", { clase: "badge text-bg-light border align-self-start mb-2", texto: proveedor.categoria }),
        crearElemento("h3", { texto: proveedor.nombre })
    );
    if (info.descripcion) cuerpo.append(crearElemento("p", { texto: info.descripcion }));
    cuerpo.append(
        crearElemento("p", { clase: "card-meta", texto: detalles }),
        crearElemento("p", { clase: "card-price", texto: precio })
    );

    const botonSumarEvento = crearElemento("button", {
        clase: "btn btn-primary btn-sumar-evento",
        texto: "Sumar al Evento",
        atributos: {
            type: "button",
            "aria-label": "Sumar al Evento: " + proveedor.nombre,
            "data-service-title": proveedor.nombre,
            "data-service-price": precio
        }
    });
    vincularBotonSumarEvento(botonSumarEvento);

    const acciones = crearElemento("div", { clase: "card-actions d-grid gap-2 mt-2" });
    acciones.append(
        crearElemento("button", {
            clase: "btn btn-outline-primary btn-ver-detalle",
            texto: "Ver detalle",
            atributos: {
                type: "button",
                "aria-label": "Ver detalle de " + proveedor.nombre,
                "data-bs-toggle": "modal",
                "data-bs-target": "#modalDetalleServicio",
                "data-service-title": proveedor.nombre,
                "data-service-image": obtenerImagenModal(info.imagen),
                "data-service-alt": info.alt || "",
                "data-service-description": info.descripcion || "",
                "data-service-details": detalles,
                "data-service-capacidad": info.capacidad || "",
                "data-service-duracion": info.duracion || "",
                "data-service-incluye": info.incluye || "",
                "data-service-price": precio
            }
        }),
        botonSumarEvento
    );

    cuerpo.append(acciones);
    tarjeta.append(cuerpo);
    columna.append(tarjeta);
    return columna;
}
```

Y en [`renderCatalogo`, línea 1200](https://github.com/carolabenvenuto-uces/planit/blob/b7760dbaab9bbad4c7dd8e441f132020f88a7f28/js/script.js#L1200), las tarjetas se reemplazan a mano en cada búsqueda: `ui.contenedorCatalogo.replaceChildren(...contenido);`.

**Después (Vue.js 3, build global por CDN):**

```html
<!-- index.html: el contenedor del catálogo pasa a ser una plantilla de Vue -->
<div id="contenedor-catalogo" class="row g-3">
  <tarjeta-proveedor
    v-for="proveedor in resultados"
    :key="proveedor.nombre"
    :proveedor="proveedor"
    :info="infoDe(proveedor)"
    @sumar="sumarAlEvento">
  </tarjeta-proveedor>
</div>
```

```javascript
// js/components/TarjetaProveedor.js
const TarjetaProveedor = {
    props: { proveedor: { type: Object, required: true }, info: { type: Object, default: () => ({}) } },
    emits: ["sumar"],
    computed: {
        precio() { return formatearMonto(this.proveedor.precio) + " / " + this.proveedor.unidad; },
        detalles() { return [this.proveedor.categoria, this.info.capacidad, this.info.zona].filter(Boolean).join(" · "); }
    },
    template: `
      <div class="col-12 col-md-4" data-proveedor :data-nombre="proveedor.nombre" :data-categoria="proveedor.categoria">
        <article class="card">
          <img v-if="info.imagen" :src="info.imagen" :alt="info.alt || ''" width="450" height="219" loading="lazy">
          <div class="card-body">
            <span class="badge text-bg-light border align-self-start mb-2">{{ proveedor.categoria }}</span>
            <h3>{{ proveedor.nombre }}</h3>
            <p v-if="info.descripcion">{{ info.descripcion }}</p>
            <p class="card-meta">{{ detalles }}</p>
            <p class="card-price">{{ precio }}</p>
            <div class="card-actions d-grid gap-2 mt-2">
              <button type="button" class="btn btn-outline-primary btn-ver-detalle"
                      :aria-label="'Ver detalle de ' + proveedor.nombre"
                      data-bs-toggle="modal" data-bs-target="#modalDetalleServicio">Ver detalle</button>
              <button type="button" class="btn btn-primary btn-sumar-evento"
                      :aria-label="'Sumar al Evento: ' + proveedor.nombre"
                      @click="$emit('sumar', proveedor)">Sumar al Evento</button>
            </div>
          </div>
        </article>
      </div>`
};

// js/script.js: la vista se deriva de los datos; no hay caché ni replaceChildren
const app = Vue.createApp({
    data: () => ({ resultados: [] }),
    methods: {
        infoDe(proveedor) { return estadoApp.presentacionProveedores.get(Vue.toRaw(proveedor)) || {}; },
        sumarAlEvento(proveedor) { /* misma lógica que hoy dispara el Toast */ }
    }
});
app.component("tarjeta-proveedor", TarjetaProveedor);
const catalogo = app.mount("#contenedor-catalogo");

// Al filtrar, alcanza con asignar los resultados del modelo: Vue actualiza el DOM.
catalogo.resultados = obtenerResultadosCatalogo(texto, categoria);
```

Con Vue, la tarjeta se describe una sola vez como HTML; las interpolaciones `{{ }}` siguen insertando texto y no HTML (igual que `textContent`), y el atributo `:key` le permite a Vue reutilizar las tarjetas que no cambiaron, lo que reemplaza la caché `estadoApp.tarjetasCatalogo`.
