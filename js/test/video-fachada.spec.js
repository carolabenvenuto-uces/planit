/*
 * Suite de la fachada del video de YouTube (js/utils/videoFachada.js, Issue #156).
 *
 * Cada spec arma un sandbox con el mismo marcado que #taller-video de index.html,
 * construido con createElement. El sandbox NO se inserta en el documento: así el
 * iframe que se crea al hacer clic nunca llega a cargar youtube-nocookie.com y la
 * corrida no hace pedidos de red a YouTube (run-jasmine.js cuenta los errores de
 * consola como falla).
 */
describe("Fachada del video de YouTube (Issue #156)", function () {
    const ID_VIDEO = "5vi0UQDYNCw";
    const TITULO = "Visita al taller: La Cacharra Cerámica";
    const DOMINIOS_YOUTUBE = /youtube\.com|youtube-nocookie\.com|ytimg\.com|googlevideo\.com/;

    /**
     * Crea el contenedor de la fachada tal como está en index.html (enlace con
     * miniatura, ícono y texto), sin insertarlo en el documento.
     * @param {string} [id=ID_VIDEO] - Valor de data-video-id.
     * @returns {HTMLDivElement} Contenedor [data-video-fachada].
     */
    function crearFachada(id = ID_VIDEO) {
        const contenedor = document.createElement("div");
        contenedor.className = "video-fachada";
        contenedor.setAttribute("data-video-fachada", "");
        contenedor.dataset.videoId = id;
        contenedor.dataset.videoTitulo = TITULO;

        const enlace = document.createElement("a");
        enlace.className = "video-fachada__control";
        enlace.href = "https://www.youtube.com/watch?v=" + id;

        const miniatura = document.createElement("img");
        miniatura.className = "video-fachada__miniatura";
        miniatura.src = "../../assets/img/taller-video-miniatura.jpg";
        miniatura.alt = "";
        miniatura.width = 640;
        miniatura.height = 360;

        const icono = document.createElement("span");
        icono.className = "video-fachada__icono";
        icono.setAttribute("aria-hidden", "true");

        const texto = document.createElement("span");
        texto.className = "video-fachada__texto";
        texto.textContent = "Ver en YouTube";

        enlace.append(miniatura, icono, texto);
        contenedor.appendChild(enlace);
        return contenedor;
    }

    /**
     * Devuelve las URLs de los recursos que pediría el sandbox (src de img/iframe/script).
     * @param {HTMLElement} raiz - Nodo a recorrer.
     * @returns {string[]} URLs encontradas.
     */
    function urlsDeRecursos(raiz) {
        return Array.from(raiz.querySelectorAll("[src]")).map(function (nodo) { return nodo.src; });
    }

    let contenedor;

    beforeEach(function () {
        contenedor = crearFachada();
    });

    describe("antes del clic", function () {
        it("sin JS (enlace original) no hay iframe y el enlace lleva al video en YouTube", function () {
            const enlace = contenedor.querySelector("a.video-fachada__control");

            expect(contenedor.querySelector("iframe")).toBeNull();
            expect(enlace.href).toBe("https://www.youtube.com/watch?v=" + ID_VIDEO);
            expect(enlace.textContent.trim()).toBe("Ver en YouTube");
        });

        it("después de preparar la fachada no hay iframe ni recursos de dominios de YouTube", function () {
            const boton = prepararVideoFachada(contenedor);

            expect(boton).not.toBeNull();
            expect(contenedor.querySelector("iframe")).toBeNull();
            expect(contenedor.querySelector("a")).toBeNull();
            urlsDeRecursos(contenedor).forEach(function (url) {
                expect(url).not.toMatch(DOMINIOS_YOUTUBE);
            });
        });

        it("el botón tiene nombre accesible \"Reproducir video: <título>\" y es un <button type=button>", function () {
            const boton = prepararVideoFachada(contenedor);

            expect(boton.tagName).toBe("BUTTON");
            expect(boton.type).toBe("button");
            expect(boton.getAttribute("aria-label")).toBe("Reproducir video: " + TITULO);
        });

        it("la miniatura local y el ícono se mueven al botón, con width y height", function () {
            const boton = prepararVideoFachada(contenedor);
            const miniatura = boton.querySelector(".video-fachada__miniatura");

            expect(miniatura).not.toBeNull();
            expect(miniatura.getAttribute("src")).toContain("assets/img/taller-video-miniatura.jpg");
            expect(miniatura.getAttribute("width")).toBe("640");
            expect(miniatura.getAttribute("height")).toBe("360");
            expect(boton.querySelector(".video-fachada__icono")).not.toBeNull();
        });

        it("configurarFachadasVideo prepara cada fachada una sola vez", function () {
            const raiz = document.createElement("div");
            raiz.appendChild(contenedor);

            expect(configurarFachadasVideo(raiz)).toBe(1);
            expect(configurarFachadasVideo(raiz)).toBe(0);
            expect(raiz.querySelectorAll("button.video-fachada__control").length).toBe(1);
        });
    });

    describe("al hacer clic", function () {
        it("crea el iframe de youtube-nocookie.com con autoplay, title, allow y sin el botón", function () {
            const boton = prepararVideoFachada(contenedor);
            boton.click();

            const iframes = contenedor.querySelectorAll("iframe");
            expect(iframes.length).toBe(1);
            const iframe = iframes[0];
            expect(iframe.src).toBe("https://www.youtube-nocookie.com/embed/" + ID_VIDEO + "?autoplay=1");
            expect(iframe.title).toBe(TITULO);
            expect(iframe.getAttribute("allow")).toContain("autoplay");
            expect(iframe.getAttribute("allow")).toContain("encrypted-media");
            expect(iframe.getAttribute("referrerpolicy")).toBe("strict-origin-when-cross-origin");
            expect(iframe.allowFullscreen).toBeTrue();
            expect(contenedor.querySelector("button")).toBeNull();
        });

        it("un segundo intento de activación no duplica el iframe", function () {
            prepararVideoFachada(contenedor).click();

            expect(activarVideoFachada(contenedor)).toBeNull();
            expect(contenedor.querySelectorAll("iframe").length).toBe(1);
        });
    });

    describe("datos inválidos", function () {
        it("con un data-video-id inválido deja el enlace y no crea botón ni iframe", function () {
            const invalido = crearFachada("x\" onload=\"alert(1)");

            expect(prepararVideoFachada(invalido)).toBeNull();
            expect(activarVideoFachada(invalido)).toBeNull();
            expect(invalido.querySelector("a.video-fachada__control")).not.toBeNull();
            expect(invalido.querySelector("iframe")).toBeNull();
        });

        it("construirUrlEmbedYoutube rechaza IDs que no tienen 11 caracteres válidos", function () {
            expect(function () { construirUrlEmbedYoutube("../evil"); }).toThrowError(/inválido/);
            expect(construirUrlEmbedYoutube(ID_VIDEO))
                .toBe("https://www.youtube-nocookie.com/embed/" + ID_VIDEO + "?autoplay=1");
        });
    });
});
