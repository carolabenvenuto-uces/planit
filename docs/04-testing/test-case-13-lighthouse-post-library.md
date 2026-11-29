# Test Case 13 (TC13) — Auditoría Lighthouse: Post-librería

## Re-medición sobre el despliegue final (Fase 2, RC8)

La corrección RC8 pide rehacer este test case sobre el **despliegue final** de la release del Segundo Parcial. La medición original (Fase 1, más abajo) dio **NO PASA en Best Practices** (92). Esta re-medición se hace sobre el sitio publicado, que incluye Chart.js y `GraficoService` (PR #149, con `GraficoService` ya corregido en la PR #180) y los fixes posteriores, y aplica el umbral de 95 a cada categoría en Desktop y en Mobile.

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

Medir con Lighthouse el sitio publicado de PlanIT **después del merge de `feature/dev-libreria-externa-chartjs`** (PR [#149](https://github.com/carolabenvenuto-uces/planit/pull/149)). Esa PR integra **Chart.js 4.4.7** desde jsDelivr, mediante el wrapper `GraficoService` (`js/charts/graficoService.js`), con dos gráficos: la dona de gasto por categoría (Presupuesto) y las barras de proveedores por categoría (Catálogo). El resultado se compara contra el [Test Case 12 – Post-fetch](test-case-12-lighthouse-post-fetch.md) para detectar regresiones, según el plan de la sección 3 de [spec-tester-qa-segundo-parcial.md](../03-specs/segundo-parcial/spec-tester-qa-segundo-parcial.md). Es la última auditoría del parcial: refleja el sitio con todas las features integradas.

---

## 1. Información general

| Campo | Valor |
|---|---|
| **Issue principal** | [#139](https://github.com/carolabenvenuto-uces/planit/issues/139) |
| **Responsable** | Valeria Silva (@ValeriaMSilva), Tester QA/JS |
| **Fecha de ejecución** | 27/11/2026, entre las 20:02 y las 20:03 (UTC−3) |
| **URL auditada** | [https://carolabenvenuto-uces.github.io/planit/](https://carolabenvenuto-uces.github.io/planit/) (`finalDisplayedUrl` idéntica en las 3 corridas) |
| **Rama publicada** | `develop` @ `c8d7338` (merge de la PR #149, `feature/dev-libreria-externa-chartjs`) |
| **Verificación del despliegue** | `git ls-remote` confirma que `origin/develop` está en `c8d7338`. El hash SHA-256 de `index.html`, `js/script.js`, `js/charts/graficoService.js` y `api/proveedores.json` servidos por GitHub Pages coincide byte a byte con el de `origin/develop` @ `c8d7338`. `api/proveedores.json` respondió HTTP 200. Pages informó `Last-Modified: 27/11/2026 19:43:16 (UTC−3)`, posterior al commit de merge (19:42:39). |
| **Navegador** | Google Chrome 158.0.8127.38 (headless, perfil de incógnito), la misma versión que en el TC12 |
| **Lighthouse** | 13.6.0 (CLI, mediante `npx`; la misma versión que en el TC11 y el TC12) |
| **Modo** | Desktop (`--preset=desktop`): pantalla emulada de 1350 px de ancho, limitación simulada de red (RTT 40 ms, 10 Mbps) y sin limitación de CPU |
| **Método** | 3 corridas consecutivas con Lighthouse CLI; se informa la mediana de cada categoría y de cada métrica |
| **Corrida mediana** | Corrida 3 (ver la nota de la sección 3.3) |
| **Resultado** | ❌ **NO PASA en Best Practices – sin regresión** (Best Practices 92 contra un umbral de 95; ninguna regresión respecto del TC12 ni del TC11; ver sección 7) |

### Comando ejecutado

Se ejecutó tres veces, cambiando solo el sufijo de `--output-path`. Es la misma invocación del TC12:

```text
npx --yes lighthouse@13.6.0 https://carolabenvenuto-uces.github.io/planit/ \
  --preset=desktop \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=html --output=json \
  --output-path=lighthouse-post-library-run-N \
  --chrome-flags="--headless=new --incognito" --quiet
```

Las capturas se tomaron con Playwright (Chromium, viewport de 1280 × 900) sobre el reporte HTML de la corrida mediana, con el mismo criterio del TC11 y el TC12: en las capturas por categoría se ocultó el encabezado fijo del reporte y se expandieron las auditorías fallidas. En Performance se expandieron solo *Layout shift culprits* y *Reduce unused JavaScript*, porque el peso de la librería y el CLS son los riesgos del momento post-librería (sección 3.3 del spec).

---

## 2. Umbrales de aceptación

Se mantienen los del TC11 y el TC12. El criterio de **regresión** es el de la sección 3.3 del spec: una caída de 5 puntos o más en cualquier categoría, o un empeoramiento de LCP, TBT o CLS que cambie su calificación en Lighthouse.

| Categoría | Umbral |
|---|---|
| Performance | ≥ 95 |
| Accessibility | ≥ 95 |
| Best Practices | ≥ 95 |
| SEO | ≥ 95 |

---

## 3. Resultados

### 3.1. Puntajes por categoría (mediana de 3 corridas)

| Categoría | Mediana | TC12 | Δ | TC11 | Umbral | Resultado |
|---|---|---|---|---|---|---|
| Performance | **96** | 96 | 0 | 95 | ≥ 95 | ✅ Cumple |
| Accessibility | **97** | 97 | 0 | 97 | ≥ 95 | ✅ Cumple |
| Best Practices | **92** | 92 | 0 | 92 | ≥ 95 | ❌ No cumple (sin cambios desde el TC11) |
| SEO | **100** | 100 | 0 | 91 | ≥ 95 | ✅ Cumple |

### 3.2. Métricas de rendimiento (mediana de 3 corridas)

La valoración es la que asigna Lighthouse en modo Desktop (verde = buena, naranja = necesita mejoras).

| Métrica | Mediana | TC12 | Δ | Valoración | Valoración en el TC12 |
|---|---|---|---|---|---|
| First Contentful Paint (FCP) | 0,84 s | 0,80 s | +0,04 s | 🟢 Buena | 🟢 Buena |
| Largest Contentful Paint (LCP) | 1,15 s | 1,14 s | +0,01 s | 🟢 Buena (en el límite) | 🟢 Buena (en el límite) |
| Total Blocking Time (TBT) | 0 ms | 0 ms | 0 | 🟢 Buena | 🟢 Buena |
| Cumulative Layout Shift (CLS) | 0,061 | 0,071 | −0,010 | 🟢 Buena | 🟢 Buena |
| Speed Index (SI) | 0,98 s | 1,07 s | −0,09 s | 🟢 Buena | 🟢 Buena |

> El reporte de la corrida mediana redondea a un decimal (FCP 0,8 s, LCP 1,2 s, SI 1,0 s). La mediana del LCP (1,15 s) corresponde a la corrida 1; las de FCP, CLS y SI, a la corrida 3.

### 3.3. Detalle de las 3 corridas

| Corrida | Hora (UTC−3) | Perf. | Acc. | BP | SEO | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 20:02:40 | 96 | 97 | 92 | 100 | 0,85 s | 1,15 s | 0 ms | 0,065 | 1,02 s |
| 2 | 20:02:55 | 98 | 97 | 92 | 100 | 0,56 s | 0,99 s | 0 ms | 0,061 | 0,66 s |
| **3 (mediana)** | 20:03:11 | **96** | 97 | 92 | 100 | 0,84 s | 1,18 s | 0 ms | 0,061 | 0,98 s |
| **Mediana** | — | **96** | **97** | **92** | **100** | **0,84 s** | **1,15 s** | **0 ms** | **0,061** | **0,98 s** |

La hora es el `fetchTime` de cada reporte JSON. Igual que en el TC11 y el TC12, Accessibility, Best Practices, SEO y TBT dieron el mismo valor en las tres corridas, y la variación se concentra en Performance (96 a 98) y en los tiempos de carga.

**Elección de la corrida mediana.** Dos corridas (la 1 y la 3) tienen el puntaje de Performance de la mediana (96). Se tomó la **corrida 3** porque además coincide con la mediana de FCP, CLS y SI; la corrida 1 solo coincide con la de LCP. El LCP de la corrida 3 (1,18 s) tiene un puntaje de 0,90, el mínimo de la calificación "buena"; ninguna de las tres corridas quedó en naranja (en el TC12, la corrida 1 sí, con 1,21 s).

### 3.4. Comparación con el TC12 y regresión

| Criterio (spec, sección 3.3) | TC12 → TC13 | ¿Regresión? |
|---|---|---|
| Caída de 5 puntos o más en alguna categoría | Performance 0, Accessibility 0, Best Practices 0, SEO 0 | No |
| LCP cambia de calificación | 1,14 s → 1,15 s, ambas 🟢 | No (+0,01 s) |
| TBT cambia de calificación | 0 ms → 0 ms | No |
| CLS cambia de calificación | 0,071 → **0,061**, ambas 🟢 | No (mejora 0,010) |

Contra la línea base (TC11: 95 / 97 / 92 / 91; LCP 0,96 s, TBT 0 ms, CLS 0,071) tampoco hay regresión: ninguna categoría baja y el LCP sigue en "buena" (+0,19 s acumulados en el parcial).

**No se detecta regresión.**

### 3.5. Costo de Chart.js

Datos de la corrida mediana (corrida 3), salvo que se indique otra cosa. Las únicas requests nuevas respecto del TC12 que no vienen del iframe de YouTube son `chart.umd.js` y `graficoService.js`.

| Aspecto | Medición | Comentario |
|---|---|---|
| **Bytes de Chart.js** | `chart.umd.js`: **60.447 B transferidos (59,0 KiB)**; 205.615 B sin comprimir. `graficoService.js`: 719 B transferidos. | El mismo tamaño en las 3 corridas. |
| **Peso total de la página** | 1.336.264 B (1305 KiB) en el TC12 → **1.400.003 B (1367 KiB)**: +63.739 B (+62,2 KiB) | Chart.js y `graficoService.js` explican 61.166 B (el 96 %) de la diferencia; el resto corresponde a variaciones de otros recursos. Requests: 44 → 47. |
| **Tiempo de descarga** | 78 ms (corrida 3); 93 y 92 ms en las corridas 1 y 2 | Se descarga en paralelo con los scripts propios, con prioridad *Low* (`defer`). No figura en *Render-blocking requests*, que solo lista CSS. |
| **Tiempo de CPU** | *JavaScript execution time* de `chart.umd.js`: 190 ms (108 ms de ejecución); 179 y 216 ms en las corridas 1 y 2 | Es el script con más tiempo de CPU de la página. El trabajo total del hilo principal sube de 342 ms (TC12) a 443 ms, pero **el TBT sigue en 0 ms** en las 3 corridas: no genera tareas largas que bloqueen la interacción. |
| **JavaScript sin usar** | *Reduce unused JavaScript*: 25,8 KiB de los 58,9 KiB de `chart.umd.js` (corrida 3) | Solo aparece en la corrida 3; en las corridas 1 y 2 la auditoría aprueba. El build UMD incluye todos los tipos de gráfico, escalas y plugins (tooltip, escala radial, escala de tiempo), aunque la app usa solo dona y barras. No tiene peso en el puntaje. |
| **Terceros** | jsDelivr: 104.934 B (Bootstrap CSS y JS más Chart.js) | En el TC12 jsDelivr servía solo Bootstrap. |
| **Impacto en LCP y CLS** | Ninguno observable | El elemento LCP no es un gráfico (sección 5.1, P1). Los canvas tienen alto fijo (`[data-grafico-contenedor]`, PR #149, B1) y no aparecen en *Layout shift culprits*. |

---

## 4. Capturas de evidencia

Reportes completos de la corrida mediana: [lighthouse-post-library-report.html](screenshots/historico/lighthouse-post-library-report.html) · [lighthouse-post-library-report.json](screenshots/historico/lighthouse-post-library-report.json)

### Resumen

![Resumen del reporte Lighthouse: Performance 96, Accessibility 97, Best Practices 92, SEO 100, con las métricas FCP 0,8 s, LCP 1,2 s, TBT 0 ms, CLS 0,061 y SI 1,0 s](screenshots/historico/lighthouse-post-library-summary.png)

### Performance

![Categoría Performance: métricas, insights, culpables del CLS (tfoot de la tabla de presupuesto 0,059 y header-actions 0,002) y 25,8 KiB de JavaScript sin usar en chart.umd.js](screenshots/historico/lighthouse-post-library-performance.png)

### Accessibility

![Categoría Accessibility: auditoría de contraste fallida con los botones Marcar pendiente y Eliminar de la tabla de invitados](screenshots/historico/lighthouse-post-library-accessibility.png)

### Best Practices

![Categoría Best Practices: error 404 en consola por favicon.ico y aviso de cookie del iframe de YouTube](screenshots/historico/lighthouse-post-library-best-practices.png)

### SEO

![Categoría SEO: 100, sin auditorías fallidas](screenshots/historico/lighthouse-post-library-seo.png)

---

## 5. Problemas encontrados

### 5.1. Performance (96 · cumple)

| # | Hallazgo | Detalle | Impacto | Issue |
|---|---|---|---|---|
| P1 | **LCP en "buena", pero en el límite** | La mediana del LCP es 1,15 s (TC12: 1,14 s); la corrida mediana (1,18 s) tiene un puntaje de 0,90, el mínimo de "buena". El elemento LCP es el mismo que en el TC11 y el TC12, `span#resumen-alerta-texto` (barra lateral del presupuesto). En la corrida 3, el desglose es 336 ms de *Time to first byte* y 525 ms de *Element render delay*. Chart.js no está en ese camino: se carga con `defer` y prioridad *Low*, y no aparece entre los recursos que bloquean el renderizado. | Medio: la librería no lo empeoró de forma apreciable (+0,01 s), pero el margen sigue siendo mínimo. El principal riesgo sigue siendo la cadena de CSS de #145. | [#145](https://github.com/carolabenvenuto-uces/planit/issues/145) (causa principal); sin issue propia |
| P2 | **Desplazamiento de diseño (CLS 0,061)** | Baja de 0,071 a 0,061. *Layout shift culprits* atribuye 0,059 al `<tfoot>` de la tabla de presupuesto (`form#form-presupuesto > div.table-wrapper > table.data-table > tfoot`) y 0,002 a `div.header-actions` del encabezado (por la fuente web Inter). En la corrida 1, el único culpable es el `<tfoot>` (0,065). **Los gráficos no aportan desplazamientos**: el alto fijo de los contenedores de la PR #149 (B1) cumple su objetivo. | Bajo: dentro del rango "bueno" (< 0,1). | [#150](https://github.com/carolabenvenuto-uces/planit/issues/150) |
| P3 | Cadena de CSS que bloquea el renderizado | *Render-blocking requests* estima 290 ms de ahorro (TC12: 500 ms): `@import` de Google Fonts (320 ms) y `bootstrap.min.css` (300 ms). *Font display* estima 50 ms (TC12: 390 ms). | Medio: es el principal riesgo para el LCP (P1). | [#145](https://github.com/carolabenvenuto-uces/planit/issues/145) |
| P4 | **JavaScript sin usar en Chart.js** (nuevo) | 25,8 KiB de 58,9 KiB de `chart.umd.js` sin usar, solo en la corrida 3 (sección 3.5). Reducirlo requiere registrar solo los componentes usados (`DoughnutController`, `BarController`, etc.) desde el build ESM, lo que implica un *bundler*; la PR #149 eligió el build UMD por CDN a propósito, sin *bundler* (spec-dev-libreria-externa.md, sección 2). | Muy bajo: la auditoría no tiene peso en el puntaje y el TBT sigue en 0 ms. | Sin issue (observación; decisión de diseño documentada) |
| P5 | Imágenes del catálogo y caché | Igual que en el TC12: ahorro estimado de 55 KiB en imágenes y 123 KiB de caché en visitas repetidas (`Cache-Control` de 10 minutos de GitHub Pages). | Muy bajo. La caché no es configurable desde el repositorio. | Sin issue |
| P6 | Animación no compuesta | *Avoid non-composited animations* marca `input#descuento-presupuesto` (transición de `border-*-color`), igual que en el TC12. No tiene relación con Chart.js. | Muy bajo (sin peso en el puntaje). | Sin issue |

### 5.2. Accessibility (97 · cumple)

| # | Hallazgo | Detalle | Impacto | Issue |
|---|---|---|---|---|
| A1 | **Contraste insuficiente en los botones de la tabla de invitados** | Sin cambios respecto del TC12: "Marcar pendiente" (#6c757d sobre #fafafa, 4,49:1) y "Eliminar" (#dc3545 sobre #fafafa, 4,33:1), en las filas de los invitados confirmados. Mínimo WCAG 2.1 AA (1.4.3): 4,5:1. | Es la única auditoría con peso que falla en la categoría (`color-contrast`). | [#140](https://github.com/carolabenvenuto-uces/planit/issues/140) |

> Los gráficos no agregan fallas de accesibilidad: los `<canvas>` tienen `role="img"` y `aria-label`, y el texto o la tabla que los acompaña queda como alternativa textual (PR #149).

### 5.3. Best Practices (92 · no cumple)

| # | Hallazgo | Detalle | Impacto | Issue |
|---|---|---|---|---|
| B1 | **Error 404 en la consola por `favicon.ico`** | Sin cambios: el navegador pide `https://carolabenvenuto-uces.github.io/favicon.ico` (raíz del dominio) y recibe 404. | Hace fallar `errors-in-console`. | [#142](https://github.com/carolabenvenuto-uces/planit/issues/142) |
| B2 | Aviso de cookies en el panel *Issues* | Sin cambios: lo genera el iframe de `www.youtube-nocookie.com/embed/5vi0UQDYNCw`. | Hace fallar `inspector-issues`. Proviene de un tercero. | [#156](https://github.com/carolabenvenuto-uces/planit/issues/156) |

> Best Practices obtiene el mismo puntaje que en el TC11 y el TC12 (92), por los mismos dos motivos. **Chart.js no agrega errores de consola** en ninguna de las tres corridas: el único error es el 404 del favicon.
>
> **Cálculo del puntaje** (reporte JSON de la corrida mediana): la categoría promedia 26 auditorías con peso 1 y fallan 2, `errors-in-console` (B1) e `inspector-issues` (B2): 24/26 = 0,92. Corregir cualquiera de las dos deja 25/26 ≈ 0,96, por encima del umbral de 95; corregir las dos, 100.

### 5.4. SEO (100 · cumple)

Sin auditorías fallidas.

---

## 6. Issues relacionadas

| Issue | Título | Categoría | Estado tras el TC13 | Rol responsable |
|---|---|---|---|---|
| [#140](https://github.com/carolabenvenuto-uces/planit/issues/140) | [A11y] Contraste insuficiente en botones "Marcar pendiente" y "Eliminar" de la tabla de invitados | Accessibility | Sigue abierta: la auditoría falla igual que en el TC12. | Desarrollador/a JS Librerías Externas |
| [#142](https://github.com/carolabenvenuto-uces/planit/issues/142) | [Best Practices] Error 404 en consola por falta de favicon | Best Practices | Sigue abierta: el 404 persiste. | Desarrollador/a JS Librerías Externas |
| [#145](https://github.com/carolabenvenuto-uces/planit/issues/145) | [Performance] Cadena de CSS que bloquea el renderizado (@import de Google Fonts) | Performance | Sigue abierta: el `@import` persiste y sigue siendo el principal riesgo para el LCP. | Desarrollador/a JS Librerías Externas |
| [#150](https://github.com/carolabenvenuto-uces/planit/issues/150) | [Dev Eventos+DOM] CLS de 0,068 por el tfoot de la tabla de presupuesto | Performance | Sigue abierta: el `<tfoot>` aporta 0,059 (TC12: 0,068). | Dev Eventos+DOM |
| [#156](https://github.com/carolabenvenuto-uces/planit/issues/156) | [Best Practices] Aviso de cookies del iframe de YouTube en el panel Issues | Best Practices | Abierta: el aviso persiste (hallazgo B2). Creada en la review de la PR #152. | Desarrollador/a JS Librerías Externas |

Las issues #141, #143 y #144, verificadas en el TC12, no cambian: SEO sigue en 100, el ahorro en imágenes sigue en 55 KiB y `label-content-name-mismatch` sigue aprobada.

---

## 7. Conclusiones

1. **Veredicto: NO PASA en Best Practices – sin regresión.** Con todas las features del parcial integradas, el sitio obtiene medianas de **96 / 97 / 92 / 100** (Performance / Accessibility / Best Practices / SEO) en modo Desktop, **las mismas que en el TC12**. Performance, Accessibility y SEO alcanzan el umbral de 95 (sección 2); **Best Practices (92) no lo alcanza**, por el 404 de `favicon.ico` (#142) y el aviso de cookies del iframe de YouTube ([#156](https://github.com/carolabenvenuto-uces/planit/issues/156)). Ninguna categoría baja y LCP, TBT y CLS mantienen su calificación, así que **no hay regresión** respecto del TC12 ni de la línea base del TC11: las dos causas ya estaban en el TC11 y Chart.js no agrega ninguna. Además, el LCP sigue en el límite de "buena".
2. **Costo de Chart.js:** suma 59,0 KiB transferidos (el 96 % del aumento de peso de la página, de 1305 a 1367 KiB) y unos 190 ms de CPU, pero se descarga con `defer` y en paralelo, no bloquea el renderizado y no genera tareas largas (TBT 0 ms). El LCP sube solo 0,01 s y el CLS baja de 0,071 a 0,061: el alto fijo de los gráficos evitó los desplazamientos que preveía el spec como riesgo post-librería.
3. **Observaciones:**
   - **Best Practices 92, igual que en el TC11 y el TC12:** el 404 de `favicon.ico` (#142) y el aviso de cookies del iframe de YouTube ([#156](https://github.com/carolabenvenuto-uces/planit/issues/156)). Chart.js no agrega errores de consola. Corregir cualquiera de las dos causas lleva la categoría a 96 (sección 5.3).
   - **LCP en el límite de "buena":** 1,15 s de mediana, con la corrida mediana en un puntaje de 0,90. El elemento LCP sigue siendo el texto de la alerta del resumen de presupuesto, no un gráfico; la causa principal sigue siendo la cadena de CSS de #145.
   - **JavaScript sin usar en `chart.umd.js`** (25,8 KiB, solo en una corrida): es el costo del build UMD completo por CDN que eligió la PR #149. No tiene peso en el puntaje.
   - **Accessibility 97 con `color-contrast`** fallando en los mismos botones que en el TC11 y el TC12 (#140).
4. **Limitaciones de la medición:** se usó el mismo comando, el mismo modo, la misma URL y la misma versión de Chrome (158.0.8127.38) que en el TC12. El `benchmarkIndex` de la máquina fue 3191,5 (TC12: 2545,5): la carga de la máquina varió entre ambas auditorías. Por eso se informa la mediana de tres corridas, y las diferencias de pocas centésimas en FCP, LCP y SI no se atribuyen a la librería.
