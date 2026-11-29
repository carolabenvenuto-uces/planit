/**
 * Crea, actualiza y destruye los gráficos de Chart.js de la aplicación.
 * No conoce el dominio (Presupuesto, Proveedor, etc.): solo recibe un <canvas>
 * y una configuración de Chart.js ya armada por el controlador (js/script.js).
 *
 * No guarda un registro propio: el gráfico de cada canvas se busca con
 * Chart.getChart(canvas), el registro de Chart.js 4 por elemento. Así dos canvas
 * sin id (o con el mismo id) no comparten clave ni se pisan entre sí (#154).
 */
var GraficoService = {
    /**
     * Crea el gráfico de un canvas, o lo reemplaza si ya existía.
     * @param {HTMLCanvasElement} canvas - Elemento destino.
     * @param {Object} config - Configuración de Chart.js (type, data, options).
     * @returns {Chart|null} Instancia creada, o null si no hay canvas, Chart.js no
     *   cargó o la librería lanzó al crear el gráfico (el error se informa en consola).
     */
    renderizar(canvas, config) {
        if (!canvas || typeof Chart === "undefined") return null;
        this.destruir(canvas);
        try {
            return new Chart(canvas, config);
        } catch (error) {
            // Un fallo de la librería no debe cortar el flujo del controlador
            // (por ejemplo, la persistencia que sigue al recálculo del presupuesto).
            console.error("GraficoService: no se pudo crear el gráfico.", error);
            // Chart.js registra la instancia antes de procesar la configuración:
            // si falló a mitad de camino, se libera para no dejar el canvas tomado.
            try { this.destruir(canvas); } catch (errorLimpieza) { /* el canvas ya no tiene un gráfico usable */ }
            return null;
        }
    },

    /**
     * Destruye el gráfico asociado a un canvas, si existe.
     * @param {HTMLCanvasElement} canvas - Elemento a liberar.
     */
    destruir(canvas) {
        if (!canvas || typeof Chart === "undefined") return;
        const existente = Chart.getChart(canvas);
        if (existente) existente.destroy();
    }
};
