# Test Case 11 (TC11) — Auditoría Lighthouse: Baseline del Segundo Parcial

## Re-medición sobre el despliegue final (Fase 2, RC8)

La corrección RC8 pide rehacer este test case sobre el **despliegue final** de la release del Segundo Parcial. La línea base original (Fase 1, más abajo) medía el sitio antes de los merges del parcial. Esta re-medición mide el sitio publicado con todas las features y los fixes de las issues que abrió la propia línea base, y aplica el umbral de 95 a cada categoría en Desktop y en Mobile. Mientras alguna categoría quedara por debajo de 95, el resultado sería NO PASA.

### R.1. Información general

| Campo | Valor |
|---|---|
| **Corrección** | RC8 ([#181](https://github.com/carolabenvenuto-uces/planit/issues/181)) · cierre de RC9 ([#171](https://github.com/carolabenvenuto-uces/planit/issues/171)) |
| **Responsable** | Valeria Silva (@ValeriaMSilva), Tester QA/JS |
| **Fecha de ejecución** | 29/11/2026, entre las 12:30 y las 12:32 (UTC−3) |
| **URL auditada** | [https://carolabenvenuto-uces.github.io/planit/](https://carolabenvenuto-uces.github.io/planit/), sin `#` (`finalDisplayedUrl` idéntica en las 6 corridas) |
| **Commit de la release** | `release/segundo-parcial` @ `95df740` (merge de la PR #180). Incluye las PR #175 (#156), #176 (#142), #177 (#145), #178 (#140), #179 (#150) y #180 (#154). |
| **Verificación del despliegue** | `git ls-remote` confirma `origin/release/segundo-parcial` en `95df740`. El SHA-256 de `index.html`, `js/script.js`, `css/styles.css`, `css/components.css`, `css/bootstrap-overrides.css`, `js/charts/graficoService.js` y `js/utils/videoFachada.js` servidos por GitHub Pages coincide con el de la rama. Pages informó `Last-Modified: 29/11/2026 12:27:46 (UTC−3)` y `Cache-Control: max-age=600`. |
| **Navegador** | Google Chrome 158.0.8127.38 (headless, perfil de incógnito) |
| **Lighthouse** | 13.6.0 (CLI, mediante `npx`), la misma versión que en la medición original |
| **Perfiles** | **Desktop** (`--preset=desktop`): 1350 px, RTT 40 ms, 10 Mbps, sin limitación de CPU. **Mobile** (perfil por defecto): Moto G Power emulado, 412 px, RTT 150 ms, 1,6 Mbps, CPU ×4. |
| **Método** | El del spec: 3 corridas por perfil y mediana. La corrida mediana es la que tiene el Performance de la mediana; si hay empate, la de FCP más cercano a la mediana. |
| **Corrida mediana** | Desktop: corrida 1 (Performance 99). Mobile: corrida 2 (Performance 98). |
| **Resultado** | ✅ **PASA**: las 4 categorías superan el umbral de 95 en Desktop y en Mobile (ver R.3) |

**Comando ejecutado** (3 veces por perfil, cambiando solo el sufijo de `--output-path`; para Mobile, sin `--preset`):

```text
npx -y lighthouse@13.6.0 https://carolabenvenuto-uces.github.io/planit/ \
  --preset=desktop \
  --output=html --output=json \
  --output-path=./desktop-N \
  --chrome-flags="--headless=new --incognito" --quiet
```

A diferencia de la medición original, no se pasó `--only-categories`: las 4 categorías auditadas son las mismas. Lighthouse 13.6.0 muestra además "Agentic Browsing" (2/2), que no tiene puntaje y queda fuera del umbral. Esta re-medición agrega el perfil Mobile, que la medición original no tenía.

### R.2. Resultados (3 corridas por perfil)

| Categoría / métrica | Desktop: mediana | Desktop: mín. | Desktop: máx. | Mobile: mediana | Mobile: mín. | Mobile: máx. |
|---|---|---|---|---|---|---|
| Performance | **99** | 99 | 100 | **98** | 94 | 98 |
| Accessibility | **100** | 100 | 100 | **100** | 100 | 100 |
| Best Practices | **100** | 100 | 100 | **100** | 100 | 100 |
| SEO | **100** | 100 | 100 | **100** | 100 | 100 |
| First Contentful Paint (FCP) | 0,73 s | 0,52 s | 0,77 s | 1,97 s | 1,89 s | 2,51 s |
| Largest Contentful Paint (LCP) | 0,85 s | 0,62 s | 0,87 s | 1,97 s | 1,89 s | 2,51 s |
| Total Blocking Time (TBT) | 0 ms | 0 ms | 0 ms | 32 ms | 20 ms | 35 ms |
| Cumulative Layout Shift (CLS) | 0,002 | 0,002 | 0,002 | 0,000 | 0,000 | 0,001 |
| Speed Index (SI) | 0,81 s | 0,73 s | 0,90 s | 1,97 s | 1,89 s | 2,70 s |

Las medianas de las métricas se calculan por separado, así que pueden venir de corridas distintas.

**Detalle de las 6 corridas** (la hora es el `fetchTime` de cada JSON):

| Perfil | Corrida | Hora (UTC−3) | Perf. | Acc. | BP | SEO | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Desktop | **1 (mediana)** | 12:30:39 | **99** | 100 | 100 | 100 | 0,73 s | 0,85 s | 0 ms | 0,002 | 0,90 s |
| Desktop | 2 | 12:31:10 | 100 | 100 | 100 | 100 | 0,52 s | 0,62 s | 0 ms | 0,002 | 0,73 s |
| Desktop | 3 | 12:31:36 | 99 | 100 | 100 | 100 | 0,77 s | 0,87 s | 0 ms | 0,002 | 0,81 s |
| Mobile | 1 | 12:30:54 | **94** | 100 | 100 | 100 | 2,51 s | 2,51 s | 35 ms | 0,000 | 2,70 s |
| Mobile | **2 (mediana)** | 12:31:23 | **98** | 100 | 100 | 100 | 1,97 s | 1,97 s | 32 ms | 0,001 | 1,97 s |
| Mobile | 3 | 12:31:50 | 98 | 100 | 100 | 100 | 1,89 s | 1,89 s | 20 ms | 0,000 | 1,89 s |

**Mínimo de 94 en Performance Mobile (corrida 1).** Es la única corrida que queda por debajo de 95. Su FCP fue de 2,51 s, contra 1,97 s y 1,89 s en las otras dos, y como en Mobile el FCP coincide con el LCP, también el LCP subió a 2,51 s. Accessibility, Best Practices, SEO, CLS y TBT dieron igual que en las otras corridas, y la página transfirió los mismos bytes (unos 301 KiB). La diferencia se explica por una **variación de red** en esa corrida, no por una regresión. Según el método del spec, el veredicto se toma de la mediana (98).

**Comparación con la medición original (TC13, Desktop):** Performance 96 → 99, Accessibility 97 → 100, Best Practices 92 → 100, SEO 100 → 100. LCP 1,15 s → 0,85 s, CLS 0,061 → 0,002. El peso de la página bajó de 1367 KiB a **301 KiB** y las requests, de 47 a 35, porque el iframe de YouTube ya no se carga al inicio (#156). Solo quedan dos orígenes, `carolabenvenuto-uces.github.io` y `cdn.jsdelivr.net`: no hay requests a YouTube ni a Google Fonts.

### R.3. Veredicto por categoría (umbral ≥ 95, mediana de 3 corridas)

| Categoría | Desktop | Mobile | Veredicto |
|---|---|---|---|
| Performance | 99 | 98 | ✅ **PASA** |
| Accessibility | 100 | 100 | ✅ **PASA** |
| Best Practices | 100 | 100 | ✅ **PASA** |
| SEO | 100 | 100 | ✅ **PASA** |

**Veredicto del test case: PASA.** Ninguna auditoría con peso falla en Accessibility, Best Practices ni SEO, en ninguna de las 6 corridas. En Performance solo aparecen *insights* y oportunidades sin peso en el puntaje (sección R.4).

### R.4. Diagnósticos de PageSpeed Insights citados en la corrección

El docente citó un PageSpeed Insights Mobile como diagnóstico adicional. Estos datos orientaron los fixes, pero no reemplazan la auditoría Lighthouse reproducida. Esta tabla indica cómo queda cada punto en esta re-medición.

| Diagnóstico (PSI Mobile del docente) | Estado actual (corrida mediana) | Por qué |
|---|---|---|
| **Cookies de terceros (37)**, Best Practices 77 | ✅ **Resuelto.** 0 cookies de terceros, `third-party-cookies` e `inspector-issues` aprobadas, Best Practices 100 en las 6 corridas. | Fachada de YouTube ([#156](https://github.com/carolabenvenuto-uces/planit/issues/156), PR [#175](https://github.com/carolabenvenuto-uces/planit/pull/175)): el iframe se crea recién cuando el usuario pide el video. También desapareció el 404 de `favicon.ico` ([#142](https://github.com/carolabenvenuto-uces/planit/issues/142), PR [#176](https://github.com/carolabenvenuto-uces/planit/pull/176)), así que `errors-in-console` aprueba. |
| **Bloqueo de renderizado** (450 ms) | ⚠️ **Reducido, persiste.** Ahorro estimado de 110 ms en Mobile (rango de las 3 corridas: 0 a 1080 ms) y de 240 ms en Desktop (240 a 280 ms). | El `@import` de Google Fonts ya no está en la cadena (Inter local, [#145](https://github.com/carolabenvenuto-uces/planit/issues/145), PR [#177](https://github.com/carolabenvenuto-uces/planit/pull/177)). Lo que bloquea es sobre todo `bootstrap.min.css` desde jsDelivr (22,8 KB); los 4 CSS propios pesan entre 1,3 y 5,5 KB. El estimado varía mucho de una corrida a otra porque depende de la latencia del CDN. No afecta el veredicto. |
| **Caché ineficiente** (116 KiB) | ⚠️ **Persiste, no se puede configurar desde el repositorio.** 172 KiB "ahorrables" en visitas repetidas. | GitHub Pages sirve todos los recursos con `Cache-Control: max-age=600` (10 minutos) y no permite cambiar los encabezados desde el repo. El número sube respecto del PSI porque ahora son propios recursos que antes servían terceros: la fuente Inter (48 KB, #145) y la miniatura del video (20 KB, #156). |
| **Fuentes** (10 ms) | ✅ **Resuelto.** `font-display-insight` aprobada en las 6 corridas. | Inter local con `font-display` ([#145](https://github.com/carolabenvenuto-uces/planit/issues/145), PR [#177](https://github.com/carolabenvenuto-uces/planit/pull/177)). La fuente Roboto del iframe de YouTube ya no se carga (#156, PR #175). |
| **Imágenes** (36 KiB) | ⚠️ **Reducido, persiste.** 18 KiB en Mobile y 55 KiB en Desktop. | Las 3 imágenes del catálogo (`catalogo-*-450w.jpg`, 21 a 25 KB) son JPG y se muestran más chicas que su tamaño real. La mejora grande ya se hizo en [#143](https://github.com/carolabenvenuto-uces/planit/issues/143) (PR #147: de 485 KiB a 55 KiB). Ver la observación O1. |
| **Árbol de dependencias de red** | ℹ️ **Informativo.** Cadena crítica de 272 ms en la corrida mediana Mobile (rango de las 6 corridas: 272 a 943 ms). | La cadena es `index.html` → `bootstrap.min.css` (jsDelivr). Ya no tiene el salto `styles.css` → Google Fonts CSS → fuente (#145, PR #177). |

### R.5. Observaciones (mejoras opcionales, no son fallas)

Ninguna afecta el veredicto: son oportunidades de Performance sin peso en el puntaje, que ya supera 95 en los dos perfiles.

| # | Observación | Mejora posible |
|---|---|---|
| O1 | Imágenes del catálogo en JPG, más grandes que su tamaño mostrado (18 a 55 KiB) | Servirlas en WebP o AVIF y agregar `srcset` y `sizes` con una variante más chica para Mobile. |
| O2 | `bootstrap.min.css` bloquea el renderizado desde jsDelivr | Cargarlo sin bloquear (por ejemplo con `media="print"` y `onload`) o servirlo desde el repositorio para ahorrar la conexión al CDN. |
| O3 | `components.css` y `styles.css` sin minificar (unos 4 KiB) | Minificarlos. El proyecto no tiene proceso de *build*, así que habría que mantener una copia minificada. |
| O4 | 26 KiB de JavaScript sin usar en `chart.umd.js` | Ya documentado en el TC13 (P4): es el costo del build UMD por CDN, una decisión de diseño de la PR #149. |

### R.6. Issues de Lighthouse y su PR de fix

| Issue | Hallazgo | PR de fix | Verificación en esta re-medición |
|---|---|---|---|
| [#140](https://github.com/carolabenvenuto-uces/planit/issues/140) | Contraste de "Marcar pendiente" y "Eliminar" | [#178](https://github.com/carolabenvenuto-uces/planit/pull/178) | `color-contrast` aprobada; Accessibility 100. |
| [#141](https://github.com/carolabenvenuto-uces/planit/issues/141) | Falta la meta description | [#147](https://github.com/carolabenvenuto-uces/planit/pull/147) | `meta-description` aprobada; SEO 100. |
| [#142](https://github.com/carolabenvenuto-uces/planit/issues/142) | 404 de `favicon.ico` | [#176](https://github.com/carolabenvenuto-uces/planit/pull/176) | `errors-in-console` aprobada. |
| [#143](https://github.com/carolabenvenuto-uces/planit/issues/143) | Imágenes del catálogo sobredimensionadas | [#147](https://github.com/carolabenvenuto-uces/planit/pull/147) | Imágenes de 450 px; queda la observación O1. |
| [#144](https://github.com/carolabenvenuto-uces/planit/issues/144) | Nombre accesible de "Sumar al Evento" | [#147](https://github.com/carolabenvenuto-uces/planit/pull/147) | `label-content-name-mismatch` aprobada. |
| [#145](https://github.com/carolabenvenuto-uces/planit/issues/145) | Cadena de CSS que bloquea el renderizado (`@import` de Google Fonts) | [#177](https://github.com/carolabenvenuto-uces/planit/pull/177) | Sin requests a Google Fonts; `font-display-insight` aprobada. Queda Bootstrap (O2). |
| [#150](https://github.com/carolabenvenuto-uces/planit/issues/150) | CLS del `<tfoot>` del presupuesto | [#179](https://github.com/carolabenvenuto-uces/planit/pull/179) | CLS 0,061 → 0,002 (Desktop) y 0,000 (Mobile). |
| [#156](https://github.com/carolabenvenuto-uces/planit/issues/156) | Cookies y avisos del iframe de YouTube | [#175](https://github.com/carolabenvenuto-uces/planit/pull/175) | 0 cookies de terceros; `inspector-issues` aprobada; Best Practices 100. |

La [#154](https://github.com/carolabenvenuto-uces/planit/issues/154) (`GraficoService` con canvas sin `id`, PR [#180](https://github.com/carolabenvenuto-uces/planit/pull/180)) es funcional y Lighthouse no la mide. Está incluida en el commit auditado y no agrega errores de consola.

### R.7. Evidencia

Reportes de la corrida mediana: Desktop [HTML](screenshots/lighthouse-despliegue-final-desktop-report.html) · [JSON](screenshots/lighthouse-despliegue-final-desktop-report.json) — Mobile [HTML](screenshots/lighthouse-despliegue-final-mobile-report.html) · [JSON](screenshots/lighthouse-despliegue-final-mobile-report.json). Las 6 corridas completas, en HTML y JSON, están en [screenshots/despliegue-final/](screenshots/despliegue-final/).

| Desktop (corrida 1, mediana) | Mobile (corrida 2, mediana) |
|---|---|
| ![Desktop: Performance 99, Accessibility 100, Best Practices 100, SEO 100](screenshots/lighthouse-despliegue-final-desktop-summary.png) | ![Mobile: Performance 98, Accessibility 100, Best Practices 100, SEO 100](screenshots/lighthouse-despliegue-final-mobile-summary.png) |
| ![Desktop: FCP 0,7 s, LCP 0,9 s, TBT 0 ms, CLS 0,002, SI 0,9 s](screenshots/lighthouse-despliegue-final-desktop-metrics.png) | ![Mobile: FCP 2,0 s, LCP 2,0 s, TBT 30 ms, CLS 0,001, SI 2,0 s](screenshots/lighthouse-despliegue-final-mobile-metrics.png) |

Las capturas se tomaron con Playwright (Chromium, viewport de 1280 × 900) sobre el reporte HTML de cada corrida mediana. Las capturas y los reportes de la medición original se movieron, sin cambios, a [screenshots/historico/](screenshots/historico/).

---

## Medición original (Fase 1)

> Lo que sigue es la medición original de este test case, sin cambios. Lo único que se actualizó son las rutas de las capturas y los reportes, que se movieron a `screenshots/historico/`. Sus veredictos describen el estado del sitio en esa fecha; el veredicto vigente es el de la re-medición de arriba.

## Objetivo

Establecer la **línea base** de calidad del sitio publicado de PlanIT antes de integrar cualquier feature del Segundo Parcial, midiendo con Lighthouse las categorías Performance, Accessibility, Best Practices y SEO. Los resultados de este test case son la referencia contra la que se compararán el [Test Case 12 – Post-fetch](test-case-12-lighthouse-post-fetch.md) y, a través de él, el [Test Case 13 – Post-librería](test-case-13-lighthouse-post-library.md), según el plan de la sección 3 de [spec-tester-qa-segundo-parcial.md](../03-specs/segundo-parcial/spec-tester-qa-segundo-parcial.md).

---

## 1. Información general

| Campo | Valor |
|---|---|
| **Issue principal** | [#139](https://github.com/carolabenvenuto-uces/planit/issues/139) |
| **Responsable** | Valeria Silva (@ValeriaMSilva), Tester QA/JS |
| **Fecha de ejecución** | 25/11/2026, entre las 11:38 y las 11:39 (UTC−3) |
| **URL auditada** | [https://carolabenvenuto-uces.github.io/planit/](https://carolabenvenuto-uces.github.io/planit/) |
| **Rama publicada** | `master` @ `62e7e33` (merge de la PR #115, `release/cuarta-entrega`) |
| **Estado equivalente en `develop`** | `develop` @ `fe2a056` (merge de la PR #137, backport de la AO4). `git diff origin/master origin/develop` no devuelve diferencias: ambos árboles son idénticos. |
| **Verificación del despliegue** | El hash de `index.html`, `js/script.js` y `css/styles.css` servidos por GitHub Pages coincide byte a byte con el de `master`. |
| **Navegador** | Google Chrome 157.0.8103.80 (headless) |
| **Lighthouse** | 13.6.0 (CLI, mediante `npx`) |
| **Modo** | Desktop (`--preset=desktop`): pantalla emulada de 1350 px de ancho, limitación simulada de red (RTT 40 ms, 10 Mbps) y sin limitación de CPU |
| **Método** | 3 corridas consecutivas con Lighthouse CLI; se informa la mediana de cada categoría y de cada métrica |
| **Corrida mediana** | Corrida 3 (su puntaje de Performance, 95, coincide con la mediana) |

### Comando ejecutado

Se ejecutó tres veces, cambiando solo el sufijo de `--output-path`:

```text
npx --yes lighthouse@latest https://carolabenvenuto-uces.github.io/planit/ \
  --preset=desktop \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=html --output=json \
  --output-path=./run-N \
  --chrome-flags="--headless=new" --quiet
```

Las capturas se tomaron con Playwright (Chromium, viewport de 1280 × 900) sobre el reporte HTML de la corrida mediana. En las capturas por categoría se ocultó el encabezado fijo del reporte y se expandieron las auditorías fallidas, para que se vean los elementos afectados.

---

## 2. Umbrales de aceptación

| Categoría | Umbral |
|---|---|
| Performance | ≥ 95 |
| Accessibility | ≥ 95 |
| Best Practices | ≥ 95 |
| SEO | ≥ 95 |

---

## 3. Resultados

### 3.1. Puntajes por categoría (mediana de 3 corridas)

| Categoría | Mediana | Umbral | Resultado |
|---|---|---|---|
| Performance | **95** | ≥ 95 | ✅ Cumple (en el límite) |
| Accessibility | **97** | ≥ 95 | ✅ Cumple |
| Best Practices | **92** | ≥ 95 | ❌ No cumple |
| SEO | **91** | ≥ 95 | ❌ No cumple |

### 3.2. Métricas de rendimiento (mediana de 3 corridas)

La valoración corresponde a la que asigna Lighthouse en modo Desktop (verde = buena, naranja = necesita mejoras).

| Métrica | Mediana | Valoración |
|---|---|---|
| First Contentful Paint (FCP) | 0,89 s | 🟢 Buena |
| Largest Contentful Paint (LCP) | 0,96 s | 🟢 Buena |
| Total Blocking Time (TBT) | 0 ms | 🟢 Buena |
| Cumulative Layout Shift (CLS) | 0,071 | 🟢 Buena |
| Speed Index (SI) | 1,42 s | 🟠 Necesita mejoras |

> Las medianas de las métricas se calculan **de forma independiente** para cada una, por lo que pueden provenir de corridas distintas: la mediana de Speed Index (1,42 s) es de la corrida 1, mientras que la corrida mediana por Performance es la 3 (cuyo reporte muestra un SI de 1,5 s).

### 3.3. Detalle de las 3 corridas

| Corrida | Hora (UTC−3) | Perf. | Acc. | BP | SEO | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 11:38:36 | 93 | 97 | 92 | 91 | 0,97 s | 1,27 s | 0 ms | 0,071 | 1,42 s |
| 2 | 11:38:56 | 99 | 97 | 92 | 91 | 0,62 s | 0,71 s | 0 ms | 0,071 | 0,70 s |
| **3 (mediana)** | 11:39:12 | **95** | 97 | 92 | 91 | 0,89 s | 0,96 s | 0 ms | 0,071 | 1,48 s |
| **Mediana** | — | **95** | **97** | **92** | **91** | **0,89 s** | **0,96 s** | **0 ms** | **0,071** | **1,42 s** |

Accessibility, Best Practices, SEO, TBT y CLS dieron el mismo valor en las tres corridas, porque no dependen de la latencia de red. La variación se concentra en Performance (93 a 99) y en las métricas de tiempo de carga, lo que confirma que hace falta tomar la mediana de varias corridas.

---

## 4. Capturas de evidencia

Reportes completos de la corrida mediana: [lighthouse-baseline-report.html](screenshots/historico/lighthouse-baseline-report.html) · [lighthouse-baseline-report.json](screenshots/historico/lighthouse-baseline-report.json)

### Resumen

![Resumen del reporte Lighthouse: Performance 95, Accessibility 97, Best Practices 92, SEO 91](screenshots/historico/lighthouse-baseline-summary.png)

### Performance

![Categoría Performance: métricas, insights y diagnósticos](screenshots/historico/lighthouse-baseline-performance.png)

### Accessibility

![Categoría Accessibility: auditoría de contraste fallida con los botones afectados](screenshots/historico/lighthouse-baseline-accessibility.png)

### Best Practices

![Categoría Best Practices: errores en consola por favicon.ico y aviso de cookie del iframe de YouTube](screenshots/historico/lighthouse-baseline-best-practices.png)

### SEO

![Categoría SEO: falta de meta description](screenshots/historico/lighthouse-baseline-seo.png)

---

## 5. Problemas encontrados

### 5.1. Performance (95 · cumple, en el límite)

| # | Hallazgo | Detalle | Impacto | Issue |
|---|---|---|---|---|
| P1 | **Imágenes del catálogo sobredimensionadas** | `catalogo-gourmet-finger-food.jpg` (194 KiB), `catalogo-dj-lucas-sonido.jpg` (158 KiB) y `catalogo-flores-pilar.jpg` (145 KiB) se sirven en 1344 × 655 px y se muestran a 216 × 105 px. Ahorro estimado: 485 KiB, sobre un peso total de la página de 1731 KiB. | Alto en peso transferido; condiciona el LCP y el Speed Index en conexiones lentas. | [#143](https://github.com/carolabenvenuto-uces/planit/issues/143) |
| P2 | **Cadena de CSS que bloquea el renderizado** | Bootstrap (CDN), los cuatro CSS propios y la hoja de Google Fonts bloquean el primer renderizado (ahorro estimado: 270 ms). La fuente Inter se carga con un `@import` dentro de `css/styles.css`, que agrega un salto más a la cadena de dependencias de red; tampoco hay `preconnect` a los orígenes de fuentes. | Medio: explica que el Speed Index (1,42 s) quede en "necesita mejoras". | [#145](https://github.com/carolabenvenuto-uces/planit/issues/145) |
| P3 | Tiempo de caché corto | GitHub Pages sirve los recursos propios con `Cache-Control` de 10 minutos (ahorro estimado: 513 KiB en visitas repetidas). | Bajo. No es configurable desde el repositorio en GitHub Pages. | Sin issue (limitación de la plataforma) |
| P4 | CSS sin usar | El 90 % de `bootstrap.min.css` (18 KiB) no se usa en la página. | Bajo: purgar Bootstrap requiere un proceso de *build* que el proyecto no tiene. | Sin issue |
| P5 | `font-display` en una fuente de terceros | La fuente Roboto que carga el iframe de YouTube no define `font-display` (40 ms). | Muy bajo; ajeno al código del proyecto. | Sin issue |
| P6 | Desplazamiento de diseño (CLS 0,071) | El 97 % del CLS lo produce el `<tfoot>` de la tabla de presupuesto, que se completa con JavaScript después del primer renderizado. | Bajo: dentro del rango "bueno" (< 0,1), pero cerca del límite. Se vigila en el TC12, porque la carga asíncrona del catálogo puede sumar desplazamientos. | Sin issue (observación) |

### 5.2. Accessibility (97 · cumple)

| # | Hallazgo | Detalle | Impacto | Issue |
|---|---|---|---|---|
| A1 | **Contraste insuficiente en los botones de la tabla de invitados** | "Marcar pendiente" (`btn-outline-secondary`, #6c757d sobre #fafafa) tiene un contraste de 4,49:1 y "Eliminar" (`btn-outline-danger`, #dc3545 sobre #fafafa) de 4,33:1. El mínimo para texto normal según WCAG 2.1 (criterio 1.4.3, nivel AA) es 4,5:1. El fondo #fafafa proviene de `css/components.css` (línea 326). | Es la única auditoría con peso que falla en la categoría y la que le resta los 3 puntos. | [#140](https://github.com/carolabenvenuto-uces/planit/issues/140) |
| A2 | **Nombre accesible que no contiene el texto visible** | Los botones "Sumar al Evento" de las tarjetas del catálogo tienen `aria-label="Sumar <proveedor> al evento"` (`js/script.js`, línea 1084). Como el texto visible ("Sumar al Evento") no forma parte del nombre accesible, un usuario de control por voz que diga "Sumar al Evento" no puede activarlo (WCAG 2.1, criterio 2.5.3, nivel A). | Lighthouse 13 incluye esta auditoría con peso 0, así que no afecta el puntaje, pero es un incumplimiento real de WCAG. | [#144](https://github.com/carolabenvenuto-uces/planit/issues/144) |

### 5.3. Best Practices (92 · no cumple)

| # | Hallazgo | Detalle | Impacto | Issue |
|---|---|---|---|---|
| B1 | **Error 404 en la consola por `favicon.ico`** | `index.html` no declara un `<link rel="icon">`, por lo que el navegador pide `/favicon.ico` en la raíz del dominio (`carolabenvenuto-uces.github.io/favicon.ico`), que no existe. | Hace fallar la auditoría `errors-in-console`. Es el único error que se puede corregir desde el proyecto. | [#142](https://github.com/carolabenvenuto-uces/planit/issues/142) |
| B2 | Aviso de cookies en el panel *Issues* | Lo genera el iframe de `www.youtube-nocookie.com/embed/5vi0UQDYNCw` (sección Taller). | Hace fallar la auditoría `inspector-issues`. Proviene de un tercero y no se puede corregir desde el proyecto sin quitar el video o cargarlo solo cuando el usuario lo solicita (*facade*). | Sin issue (observación) |

> Aunque se corrija B1, es posible que Best Practices no alcance 95 mientras se mantenga el aviso B2 del iframe de YouTube. Esto se verificará en el TC12.

### 5.4. SEO (91 · no cumple)

| # | Hallazgo | Detalle | Impacto | Issue |
|---|---|---|---|---|
| S1 | **Falta la meta description** | `index.html` no tiene `<meta name="description" content="...">`. | Es la única auditoría fallida de la categoría y la que impide llegar a 95. | [#141](https://github.com/carolabenvenuto-uces/planit/issues/141) |

---

## 6. Issues generadas

Los números se completarán cuando las issues se creen en GitHub.

| Issue | Título | Categoría | Label | Rol responsable |
|---|---|---|---|---|
| [#140](https://github.com/carolabenvenuto-uces/planit/issues/140) | [A11y] Contraste insuficiente en los botones "Marcar pendiente" y "Eliminar" de la tabla de invitados | Accessibility | `accessibility` | Desarrollador/a JS Librerías Externas |
| [#141](https://github.com/carolabenvenuto-uces/planit/issues/141) | [SEO] Agregar meta description a `index.html` | SEO | `enhancement` | Desarrolladora JS Asíncrono |
| [#142](https://github.com/carolabenvenuto-uces/planit/issues/142) | [Best Practices] Error 404 en consola por falta de favicon | Best Practices | `bug` | Desarrollador/a JS Librerías Externas |
| [#143](https://github.com/carolabenvenuto-uces/planit/issues/143) | [Performance] Imágenes del catálogo sobredimensionadas (485 KiB de ahorro estimado) | Performance | `performance` | Desarrolladora JS Asíncrono |
| [#144](https://github.com/carolabenvenuto-uces/planit/issues/144) | [A11y] El nombre accesible de "Sumar al Evento" no incluye el texto visible | Accessibility | `accessibility` | Desarrolladora JS Asíncrono |
| [#145](https://github.com/carolabenvenuto-uces/planit/issues/145) | [Performance] Cadena de CSS que bloquea el renderizado (`@import` de Google Fonts) | Performance | `performance` | Desarrollador/a JS Librerías Externas |

---

## 7. Conclusiones

1. **Línea base:** el sitio publicado, idéntico a `develop` tras el backport de la AO4, obtiene medianas de **95 / 97 / 92 / 91** (Performance / Accessibility / Best Practices / SEO) en modo Desktop. Estos valores son la referencia para el TC12.
2. **Cumplimiento de umbrales:** Performance y Accessibility alcanzan el umbral de 95. **Best Practices (92) y SEO (91) no lo alcanzan**, en ambos casos por problemas puntuales del `<head>` de `index.html` (favicon y meta description) que se corrigen con pocos cambios.
3. **Performance en el límite:** la mediana es exactamente 95 y una de las tres corridas dio 93. Las métricas de interactividad y estabilidad son buenas (TBT 0 ms, CLS 0,071), pero el Speed Index (1,42 s) necesita mejoras y la página transfiere 1731 KiB, de los cuales 485 KiB se podrían ahorrar optimizando las imágenes del catálogo. **Cualquier recurso nuevo puede hacer bajar Performance de 95**, por lo que:
   - para el **TC12 (post-fetch)**, la Desarrolladora JS Asíncrono debería resolver la [#143](https://github.com/carolabenvenuto-uces/planit/issues/143) al migrar el catálogo a `api/proveedores.json` y reservar el espacio de las tarjetas durante el estado `loading`, para no aumentar el CLS;
   - para el **TC13 (post-librería)**, la librería externa debería cargarse con `defer` (o solo cuando se use) y sin hojas de estilo que bloqueen el renderizado, ya que el riesgo principal es sumar recursos a la cadena de bloqueo detectada en P2.
4. **Accesibilidad:** el único fallo con peso es de contraste (A1), con valores muy cercanos al mínimo (4,49:1 y 4,33:1). A2 no afecta el puntaje, pero se reporta porque incumple WCAG 2.5.3 y su corrección cae en el código que se va a modificar en este parcial.
5. **Limitaciones de la medición:** los puntajes de Performance dependen de la red y de la carga de la máquina en el momento de la corrida. Las tres auditorías del parcial (TC11, TC12 y TC13) se ejecutan con el mismo comando, el mismo modo y sobre la misma URL, para que la comparación sea válida. No se pudo consultar por API cuál fue el último *build* de GitHub Pages, así que el commit desplegado se verificó comparando los hashes de los archivos servidos con los de `master`.
