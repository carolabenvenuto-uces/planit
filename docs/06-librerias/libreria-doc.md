# Documentación de Librería Externa - Chart.js

## Información General
- **Nombre:** Chart.js
- **Versión:** 4.4.7
- **Repositorio:** https://github.com/chartjs/Chart.js
- **Documentación oficial:** https://www.chartjs.org/docs/latest/

## Propósito y Justificación
El Presupuesto y el Catálogo ya calculan datos agregados (subtotales por categoría en el modelo `Presupuesto`, y cantidad/rango de precio por categoría en `ApiService.resumirCatalogo()`), pero ambos se mostraban solo como texto plano. Chart.js permite visualizar esos datos existentes como gráficos interactivos (leyenda, tooltips, animación, responsive) sin tener que dibujar esa capa a mano. No duplica ninguna funcionalidad ya resuelta en el proyecto: no hay ningún gráfico implementado con código propio.

## Instalación e Integración
### Método utilizado: CDN
```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.js"
        integrity="sha384-zYPBGXwO4633CABX/5Spf6emCKUJCfoOkhOMYyxMsatqQZPnDblmmOewfjsIVWCM"
        crossorigin="anonymous" defer></script>
```
Se usa el build UMD (`chart.umd.js`, que ya viene minificado), cargado como script clásico, igual que Bootstrap. Se pide `chart.umd.js` y no `chart.umd.min.js` porque este último no existe en el paquete npm de la versión 4.4.7: jsDelivr lo genera al vuelo y advierte que no se debe usar SRI con archivos generados dinámicamente. El atributo `integrity` (SRI) hace que el navegador rechace el archivo si cambia; si eso ocurre, la app sigue funcionando y los gráficos muestran un aviso en lugar de quedar en blanco. Un módulo wrapper propio, `js/charts/graficoService.js`, encapsula la creación/actualización/destrucción de instancias de `Chart` (ver `docs/03-specs/segundo-parcial/spec-dev-libreria-externa.md`).

## Uso en el Proyecto

### Caso de Uso 1: Gasto por categoría (sección Presupuesto)
Gráfico de dona que se redibuja cada vez que cambian las cantidades o el descuento del presupuesto. Grafica los subtotales sin descuento que ya calculó el modelo (`resultado.subtotales`), con la categoría de cada ítem como etiqueta: el controlador no hace cuentas propias.

```javascript
function actualizarGraficoPresupuesto(ui, resultado) {
    if (!ui.graficoPresupuesto) return;
    const items = estadoApp.evento.presupuesto.items;
    pintarGrafico(ui.graficoPresupuesto, ui.avisoGraficoPresupuesto, {
        type: "doughnut",
        data: { labels: items.map((item) => item.categoria), datasets: [{ data: resultado.subtotales }] },
        options: { responsive: true, maintainAspectRatio: false,
            plugins: { title: { display: true, text: "Gasto por categoría" } } }
    }, resultado.subtotal > 0, "Todavía no hay gasto para mostrar en el gráfico.");
}
```

### Caso de Uso 2: Proveedores por categoría (sección Catálogo)
Gráfico de barras que consume directamente la salida de `ApiService.resumirCatalogo()` (rol Dev Async Fetch), sin duplicar ese cálculo, y se actualiza con cada búsqueda o cambio de filtro.

```javascript
function actualizarGraficoCatalogo(ui, resumenPorCategoria) {
    if (!ui.graficoCatalogo) return;
    const categorias = Object.keys(resumenPorCategoria);
    pintarGrafico(ui.graficoCatalogo, ui.avisoGraficoCatalogo, {
        type: "bar",
        data: {
            labels: categorias,
            datasets: [{ label: "Proveedores", data: Object.values(resumenPorCategoria).map((d) => d.cantidad) }]
        },
        options: { responsive: true, maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
            plugins: { title: { display: true, text: "Proveedores por categoría" } } }
    }, categorias.length > 0, "No hay proveedores para graficar con este filtro.");
}
```

### Estados sin gráfico y alto reservado
Cada `<canvas>` está dentro de un contenedor `[data-grafico-contenedor]` con alto fijo (220 px la dona, 180 px las barras), junto a un párrafo de aviso (`#aviso-grafico-presupuesto`, `#aviso-grafico-catalogo`). Las dos configuraciones usan `maintainAspectRatio: false` para ocupar ese alto en lugar de tomar una proporción propia, así el gráfico no desplaza el resto de la página. `pintarGrafico()` decide qué se ve:

- **Hay datos:** se muestra el gráfico y se oculta el aviso.
- **No hay datos** (presupuesto sin gasto, cantidad o descuento inválidos, catálogo cargando, con error de carga o con un filtro sin resultados): se destruye el gráfico, se oculta el canvas y el aviso explica el motivo. Nunca queda un canvas en blanco ni un gráfico con datos de un cálculo anterior.
- **Chart.js no disponible** (CDN caído o archivo rechazado por el SRI): `GraficoService.renderizar()` devuelve `null` y se muestra el aviso correspondiente.

## Licencia
Chart.js 4.4.7 se distribuye bajo **licencia MIT**: [LICENSE.md](https://github.com/chartjs/Chart.js/blob/master/LICENSE.md) en el repositorio oficial. El archivo que sirve el CDN (`chart.umd.js` de jsDelivr) conserva el banner de copyright MIT intacto en su cabecera; no se modificó ni se re-empaquetó el archivo.

## Limitaciones y fallback
- **Chart.js no disponible** (CDN caído, bloqueado por red, o el archivo no coincide con el `integrity` del SRI): `GraficoService.renderizar()` devuelve `null` sin lanzar, y `pintarGrafico()` muestra el aviso correspondiente en `#aviso-grafico-presupuesto` / `#aviso-grafico-catalogo`. El resto de la app (presupuesto, catálogo, invitados, persistencia) sigue funcionando sin cambios.
- **La dona de Presupuesto grafica subtotales sin descuento** (`resultado.subtotales`, igual que la tabla de desglose): el descuento solo afecta al total final, no a la distribución por categoría, así que el gráfico no cambia de forma al modificar el campo de descuento.
- **Categorías repetidas no se agrupan:** si dos ítems del presupuesto comparten categoría, la dona muestra una porción por ítem (no una sumada), igual que la tabla muestra una fila por ítem. Agruparlas por categoría requeriría un método propio del modelo (por ejemplo, `Presupuesto.subtotalesPorCategoria()`), fuera del alcance de este rol.
- **El catálogo no se grafica si falla la carga:** desde RC7 (PR [#168](https://github.com/carolabenvenuto-uces/planit/pull/168)) el catálogo sale únicamente de `api/proveedores.json` vía `ApiService` y ya no existen datos de respaldo del catálogo (`DATOS_SEMILLA` solo conserva el presupuesto y los invitados de ejemplo). Si `ApiService.obtenerProveedores()` falla, el catálogo queda vacío con un aviso y el botón "Reintentar", y el gráfico de barras se oculta mostrando en `#aviso-grafico-catalogo` el mensaje "El gráfico estará disponible cuando se cargue el catálogo." (`MENSAJE_GRAFICO_CATALOGO_ERROR`). Al reintentar con éxito, el gráfico se vuelve a dibujar con los datos cargados.

## Mockup actualizado (Segundo Parcial)
El mockup con estilos de la Actividad Obligatoria N°2 ([`diseño-con-estilos.png`](../01-mockup/actividad-obligatoria-2/diseño-con-estilos.png)) es anterior a Chart.js y no muestra los gráficos. No se modifica: se agrega una **variante versionada** generada sobre la app real (rama `release/segundo-parcial`, servida por HTTP bajo `/planit/`) con Playwright, en la que se resaltan los dos contenedores de gráfico con un recuadro, su etiqueta y la cota del alto reservado:

- 🖥️ Desktop (1280 px, página completa): [`diseño-con-estilos-v2-grafico-presupuesto.png`](../01-mockup/segundo-parcial/diseño-con-estilos-v2-grafico-presupuesto.png)
- 📱 Mobile (375 px, página completa): [`diseño-con-estilos-v2-grafico-presupuesto-mobile.png`](../01-mockup/segundo-parcial/diseño-con-estilos-v2-grafico-presupuesto-mobile.png)

| Gráfico | Ubicación en la página | Tipo | Alto reservado |
|---|---|---|---|
| `#grafico-presupuesto` | Sección **Presupuesto** (`#presupuesto`), debajo de la tabla de desglose y del aviso `#alerta-presupuesto`, encima del botón "Calcular presupuesto". Ocupa el ancho de la columna principal. | Chart.js `doughnut` (gasto por categoría) | **220 px** |
| `#grafico-catalogo` | Sección **Catálogo** (`#catalogo`), debajo del buscador/filtro y del contador, encima del resumen de texto por categoría y de las tarjetas de proveedores. | Chart.js `bar` (proveedores por categoría) | **180 px** |

**Por qué se reserva el alto (CLS):** un `<canvas>` sin alto definido mide 0 px hasta que Chart.js lo dibuja (y el CDN se carga con `defer`); al aparecer, el gráfico empujaría hacia abajo la tabla, el botón o las tarjetas, generando *Cumulative Layout Shift*. Por eso el contenedor `[data-grafico-contenedor]` tiene un alto fijo en el HTML y las dos configuraciones usan `maintainAspectRatio: false`: el espacio existe desde el primer render, el gráfico se dibuja dentro de él y, cuando no hay datos o Chart.js no está disponible, el aviso ocupa ese mismo espacio. El alto es el mismo en desktop y mobile (solo cambia el ancho), como se ve en ambas variantes.

El resaltado (recuadro, etiqueta y cota) se inyecta en el DOM solo durante la captura; no forma parte del código de la app.

## Capturas de Pantalla
![Gasto por categoría](./screenshots/grafico-presupuesto.png)
![Proveedores por categoría](./screenshots/grafico-catalogo.png)

Ambas capturas tomadas con datos reales, sirviendo la app desde un servidor local (para que `fetch` del catálogo funcione) y con `node js/test/run-jasmine.js` en verde (330 specs, 0 failures) en el mismo estado del código.
