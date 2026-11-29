/*
 * PlanIT - Fachada de video de YouTube (Issue #156, RC10).
 *
 * El iframe de youtube-nocookie.com dejaba cookies de terceros apenas cargaba la
 * página y hacía fallar las auditorías third-party-cookies e inspector-issues de
 * Lighthouse (Best Practices). Con esta fachada, index.html solo trae una miniatura
 * local y un enlace a YouTube (alternativa sin JavaScript). Este módulo cambia el
 * enlace por un botón accesible y recién crea el iframe cuando la persona hace clic,
 * así que antes del clic no se pide ningún recurso de youtube.com,
 * youtube-nocookie.com, ytimg.com ni googlevideo.com.
 *
 * Marcado esperado (ver #taller-video en index.html):
 *   <div class="video-fachada" data-video-fachada
 *        data-video-id="<id de 11 caracteres>" data-video-titulo="<título>">
 *     <a class="video-fachada__control" href="https://www.youtube.com/watch?v=...">
 *       <img class="video-fachada__miniatura" ...>
 *       <span class="video-fachada__icono" aria-hidden="true">...</span>
 *       <span class="video-fachada__texto">Ver el video en YouTube</span>
 *     </a>
 *   </div>
 *
 * Script clásico (sin módulos ES), igual que el resto de js/: expone sus funciones
 * como globales para js/script.js y para la suite de Jasmine.
 */

/** Origen del reproductor embebido (modo de privacidad mejorada de YouTube). */
const ORIGEN_EMBED_YOUTUBE = "https://www.youtube-nocookie.com";

/** Permisos del iframe: los mismos que tenía el embed original. */
const PERMISOS_IFRAME_YOUTUBE =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

/** Formato de un ID de video de YouTube: 11 caracteres [A-Za-z0-9_-]. */
const PATRON_ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;

/**
 * Indica si un valor tiene el formato de un ID de video de YouTube. Evita armar
 * una URL con datos inesperados del atributo data-video-id.
 * @param {string} id - Valor a validar.
 * @returns {boolean} true si es un ID válido.
 */
function esIdVideoYoutubeValido(id) {
    return typeof id === "string" && PATRON_ID_YOUTUBE.test(id);
}

/**
 * Arma la URL del reproductor embebido con reproducción automática: el usuario ya
 * pidió ver el video al hacer clic, así que no hace falta un segundo clic.
 * @param {string} id - ID del video (11 caracteres).
 * @returns {string} URL https://www.youtube-nocookie.com/embed/<id>?autoplay=1
 * @throws {Error} Si el ID no tiene el formato esperado.
 */
function construirUrlEmbedYoutube(id) {
    if (!esIdVideoYoutubeValido(id)) {
        throw new Error("ID de video de YouTube inválido.");
    }
    const url = new URL("/embed/" + id, ORIGEN_EMBED_YOUTUBE);
    url.searchParams.set("autoplay", "1");
    return url.toString();
}

/**
 * Crea el iframe del reproductor (sin insertarlo en el DOM).
 * @param {string} id - ID del video.
 * @param {string} titulo - Título accesible del iframe.
 * @returns {HTMLIFrameElement} iframe listo para insertar.
 */
function crearIframeVideo(id, titulo) {
    const iframe = document.createElement("iframe");
    iframe.className = "video-fachada__iframe";
    iframe.src = construirUrlEmbedYoutube(id);
    iframe.title = titulo;
    iframe.setAttribute("allow", PERMISOS_IFRAME_YOUTUBE);
    iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    iframe.allowFullscreen = true;
    return iframe;
}

/**
 * Reemplaza el control de la fachada (botón o enlace) por el iframe y le pasa el
 * foco, para que quien navega con teclado siga dentro del reproductor.
 * @param {HTMLElement} contenedor - Nodo con [data-video-fachada].
 * @returns {HTMLIFrameElement|null} iframe creado, o null si los datos no son válidos
 *   o el video ya estaba activo.
 */
function activarVideoFachada(contenedor) {
    if (!contenedor || contenedor.dataset.videoActivo === "true") return null;

    const id = contenedor.dataset.videoId;
    if (!esIdVideoYoutubeValido(id)) return null;

    const titulo = contenedor.dataset.videoTitulo || "Video de YouTube";
    const iframe = crearIframeVideo(id, titulo);
    const control = contenedor.querySelector(".video-fachada__control");

    if (control) {
        control.replaceWith(iframe);
    } else {
        contenedor.appendChild(iframe);
    }
    contenedor.dataset.videoActivo = "true";
    iframe.focus();
    return iframe;
}

/**
 * Convierte el enlace de la fachada (alternativa sin JS) en un botón accesible
 * "Reproducir video: <título>" que crea el iframe al hacer clic. La miniatura y el
 * ícono se mueven al botón, así el tamaño de la caja no cambia (sin CLS).
 * Si el ID no es válido, deja el enlace como está.
 * @param {HTMLElement} contenedor - Nodo con [data-video-fachada].
 * @returns {HTMLButtonElement|null} Botón creado, o null si no se preparó.
 */
function prepararVideoFachada(contenedor) {
    if (!contenedor || contenedor.dataset.videoPreparado === "true") return null;
    if (!esIdVideoYoutubeValido(contenedor.dataset.videoId)) return null;

    const titulo = contenedor.dataset.videoTitulo || "Video de YouTube";
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "video-fachada__control";
    boton.setAttribute("aria-label", "Reproducir video: " + titulo);

    const enlace = contenedor.querySelector("a.video-fachada__control");
    if (enlace) {
        enlace.querySelectorAll(".video-fachada__miniatura, .video-fachada__icono")
            .forEach((nodo) => boton.appendChild(nodo));
        enlace.replaceWith(boton);
    } else {
        contenedor.appendChild(boton);
    }

    boton.addEventListener("click", () => activarVideoFachada(contenedor));
    contenedor.dataset.videoPreparado = "true";
    return boton;
}

/**
 * Prepara todas las fachadas de video del documento (o de una raíz dada).
 * @param {ParentNode} [raiz=document] - Nodo donde buscar [data-video-fachada].
 * @returns {number} Cantidad de fachadas preparadas.
 */
function configurarFachadasVideo(raiz = document) {
    let preparadas = 0;
    raiz.querySelectorAll("[data-video-fachada]").forEach((contenedor) => {
        if (prepararVideoFachada(contenedor)) preparadas += 1;
    });
    return preparadas;
}
