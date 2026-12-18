/* Plataforma para amantes del arte · Flujo JTBD-01 «Descubrir y reservar».
   JavaScript sin dependencias: monta las piezas compartidas (Nav/Cabecera,
   Nav/Compra, diálogo de cancelar) y la lógica de cada pantalla. */
(function () {
  "use strict";

  const ICONOS = "assets/icons/";
  const movil = window.matchMedia("(max-width: 767px)");
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ------------------------------------------------------------
     Estado de la reserva (sessionStorage)
     ------------------------------------------------------------ */
  const TARIFAS = {
    reducida: { nombre: "Reducida", precio: 5, condiciones: "Estudiantes, mayores de 65 y desempleados" },
    general: { nombre: "General", precio: 8, condiciones: "Entrada completa a la exposición" },
    menores: { nombre: "Menores de 12", precio: 0, condiciones: "Con una persona adulta" },
  };
  const FRANJAS = [
    { hora: "10:00", plazas: 0 },
    { hora: "10:30", plazas: 2 },
    { hora: "11:00", plazas: 6 },
    { hora: "11:30", plazas: 12 },
    { hora: "12:00", plazas: 8 },
    { hora: "12:30", plazas: 14 },
    { hora: "17:00", plazas: 20 },
    { hora: "17:30", plazas: 4 },
    { hora: "18:00", plazas: 10 },
    { hora: "18:30", plazas: 16 },
  ];
  const METODOS = {
    tarjeta: "Tarjeta",
    bizum: "Bizum",
    wallet: "Apple Pay o Google Pay",
  };
  const DEFECTO = {
    dia: 14, hora: "11:00", tarifa: "reducida", cantidad: 2,
    nombre: "Lucía López", email: "lucia@correo.es", metodo: "tarjeta",
  };
  const estado = Object.assign({}, DEFECTO, leer());

  function leer() {
    try { return JSON.parse(sessionStorage.getItem("reserva")) || {}; } catch (e) { return {}; }
  }
  function guardar() {
    try { sessionStorage.setItem("reserva", JSON.stringify(estado)); } catch (e) { /* sin almacenamiento */ }
  }

  /* Junio de 2026: el día 1 es lunes. Hoy = 10 de junio (como en el diseño). */
  const HOY = 10;
  const DIAS_MES = 30;
  const INAUGURACIONES = [5, 20, 27];
  const DIAS_LARGO = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
  const DIAS_CORTO = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const DIAS_LETRA = ["L", "M", "X", "J", "V", "S", "D"];
  const diaSemana = (d) => (d - 1) % 7;
  const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const franjaActual = () => FRANJAS.find((f) => f.hora === estado.hora);
  const tarifaActual = () => TARIFAS[estado.tarifa];
  const total = () => tarifaActual().precio * estado.cantidad;
  const euros = (n) => (n === 0 ? "Gratis" : `${n} €`);
  const fechaCorta = () => `${DIAS_CORTO[diaSemana(estado.dia)]} ${estado.dia} jun`;
  const fechaLarga = () => `${fechaCorta()} 2026`;
  const textoEntradas = () => `${estado.cantidad} × ${tarifaActual().nombre}`;

  /* ------------------------------------------------------------
     Nav/Cabecera (escritorio y móvil) + Menú · Móvil
     ------------------------------------------------------------ */
  const SECCIONES = [
    { id: "exposiciones", nombre: "Exposiciones", href: "index.html" },
    { id: "artistas", nombre: "Artistas" },
    { id: "obras", nombre: "Obras" },
    { id: "sedes", nombre: "Sedes" },
    { id: "comunidad", nombre: "Comunidad" },
  ];

  function montarCabecera() {
    const destino = $("#cabecera");
    if (!destino) return;
    const actual = destino.dataset.actual || "exposiciones";
    const item = (s) => {
      const cur = s.id === actual ? ' aria-current="page"' : "";
      const interior = `<span>${s.nombre}</span><span class="nav-item__subrayado" aria-hidden="true"></span>`;
      return s.href
        ? `<li><a class="nav-item" href="${s.href}"${cur}>${interior}</a></li>`
        : `<li><span class="nav-item nav-item--sin-enlace"${cur} title="Próximamente">${interior}</span></li>`;
    };
    const chevron = `<img class="menu-movil__chevron" src="${ICONOS}chevron-right.svg" width="20" height="20" alt="">`;
    const itemMovil = (s) => {
      const cur = s.id === actual ? ' aria-current="page"' : "";
      return s.href
        ? `<li><a class="menu-movil__seccion" href="${s.href}"${cur}><span>${s.nombre}</span>${chevron}</a></li>`
        : `<li><span class="menu-movil__seccion menu-movil__seccion--sin-enlace"${cur}><span>${s.nombre}</span>${chevron}</span></li>`;
    };
    const seccionesMovil = SECCIONES.concat([{ id: "planifica", nombre: "Planifica tu visita" }]);

    destino.outerHTML = `
      <header class="cabecera">
        <div class="cabecera__barra">
          <div class="cabecera__equilibrio" aria-hidden="true"></div>
          <a class="logo" href="index.html" aria-label="Inicio">LOGOTIPO</a>
          <div class="cabecera__acciones">
            <span class="cabecera__icono" role="img" aria-label="Buscar"><img src="${ICONOS}search.svg" width="24" height="24" alt=""></span>
            <span class="cabecera__icono" role="img" aria-label="Mensajes"><img src="${ICONOS}mensajes.svg" width="24" height="24" alt=""></span>
            <span class="cabecera__icono" role="img" aria-label="Mi cuenta"><img src="${ICONOS}mi-cuenta.svg" width="24" height="24" alt=""></span>
          </div>
        </div>
        <nav aria-label="Principal">
          <ul class="cabecera__nav">${SECCIONES.map(item).join("")}</ul>
        </nav>
      </header>
      <header class="cabecera-movil">
        <div class="cabecera-movil__barra">
          <a class="logo" href="index.html" aria-label="Inicio">LOGOTIPO</a>
          <div style="display:flex">
            <span class="boton-icono" role="img" aria-label="Buscar"><img src="${ICONOS}search-movil.svg" width="24" height="24" alt=""></span>
            <span class="boton-icono" role="img" aria-label="Mi cuenta"><img src="${ICONOS}mi-cuenta.svg" width="24" height="24" alt=""></span>
            <button class="boton-icono" type="button" id="abrir-menu" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu-movil">
              <img src="${ICONOS}menu.svg" width="24" height="24" alt="">
            </button>
          </div>
        </div>
      </header>
      <div class="menu-movil" id="menu-movil" role="dialog" aria-modal="true" aria-label="Menú">
        <div class="menu-movil__panel">
          <div class="cabecera-movil__barra">
            <a class="logo" href="index.html" aria-label="Inicio">LOGOTIPO</a>
            <div style="display:flex">
              <span class="boton-icono" role="img" aria-label="Buscar"><img src="${ICONOS}search-movil.svg" width="24" height="24" alt=""></span>
              <span class="boton-icono" role="img" aria-label="Mi cuenta"><img src="${ICONOS}mi-cuenta.svg" width="24" height="24" alt=""></span>
              <button class="boton-icono" type="button" id="cerrar-menu" aria-label="Cerrar menú">
                <img src="${ICONOS}close-24.svg" width="24" height="24" alt="">
              </button>
            </div>
          </div>
          <nav aria-label="Secciones"><ul class="menu-movil__secciones">${seccionesMovil.map(itemMovil).join("")}</ul></nav>
          <ul class="menu-movil__cuenta" aria-label="Tu cuenta">
            <li><span class="menu-movil__cuenta-item">
              <span class="menu-movil__etiqueta">
                <span class="avatar avatar--s" aria-hidden="true">LC</span>
                <span class="menu-movil__textos"><span class="menu-movil__titulo">Mi cuenta</span><span class="t-muted c-sec">Visitas, reseñas y amigos</span></span>
              </span>${chevron}
            </span></li>
            <li><span class="menu-movil__cuenta-item">
              <span class="menu-movil__etiqueta">
                <img src="${ICONOS}mensajes.svg" width="24" height="24" alt="">
                <span class="menu-movil__textos"><span class="menu-movil__titulo">Mensajes</span><span class="t-muted c-sec">2 sin leer</span></span>
              </span>${chevron}
            </span></li>
          </ul>
        </div>
      </div>`;

    const abrir = $("#abrir-menu");
    const menu = $("#menu-movil");
    const cerrar = $("#cerrar-menu");
    const cerrarMenu = () => {
      menu.classList.remove("is-open");
      abrir.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      abrir.focus();
    };
    abrir.addEventListener("click", () => {
      menu.classList.add("is-open");
      abrir.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      cerrar.focus();
    });
    cerrar.addEventListener("click", cerrarMenu);
    menu.addEventListener("click", (e) => { if (e.target === menu) cerrarMenu(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) cerrarMenu();
    });
  }

  /* ------------------------------------------------------------
     Nav/Compra (pasos + ✕) y Diálogo de confirmación
     ------------------------------------------------------------ */
  function montarNavCompra() {
    const destino = $("#nav-compra");
    if (!destino) return;
    const paso = Number(destino.dataset.paso); // 2, 3, 4 o 5 (= confirmación)
    const pasos = [
      { etiqueta: "Exposición", detalle: "Ciudades invisibles" },
      { etiqueta: "Fecha y hora", detalle: `${fechaCorta()} · ${estado.hora}` },
      { etiqueta: "Entradas", detalle: textoEntradas() },
      { etiqueta: "Datos y pago", detalle: paso === 5 ? `Pagado · ${total()} €` : "" },
    ];
    const html = pasos.map((p, i) => {
      const n = i + 1;
      const tipo = n < paso ? "completado" : n === paso ? "actual" : "pendiente";
      const indicador = tipo === "completado"
        ? `<img src="${ICONOS}paso-hecho.svg" width="14" height="14" alt="">`
        : n;
      const conector = n < 4 ? '<span class="paso__conector"></span>' : "";
      const detalle = tipo === "completado" && p.detalle ? `<span class="paso__detalle">${p.detalle}</span>` : "";
      const estadoSr = tipo === "completado" ? "completado" : tipo === "actual" ? "paso actual" : "pendiente";
      return `<li class="paso paso--${tipo}"${tipo === "actual" ? ' aria-current="step"' : ""}>
          <span class="paso__pista"><span class="paso__indicador" aria-hidden="true">${indicador}</span>${conector}</span>
          <span style="display:flex;flex-direction:column"><span class="paso__etiqueta">${p.etiqueta}<span class="sr-only">, ${estadoSr}</span></span>${detalle}</span>
        </li>`;
    }).join("");

    const esConfirmacion = paso === 5;
    destino.outerHTML = `
      <header class="nav-compra">
        <div class="nav-compra__equilibrio" aria-hidden="true"></div>
        <span class="nav-compra__titulo t-small t-mayus c-sec">Reserva de entradas</span>
        <ol class="progreso" aria-label="Pasos de la reserva">${html}</ol>
        <button class="nav-compra__cerrar" type="button" id="cerrar-compra"
          aria-label="${esConfirmacion ? "Cerrar" : "Cancelar la reserva"}">✕</button>
      </header>`;

    const botonCerrar = $("#cerrar-compra");
    if (esConfirmacion) {
      botonCerrar.addEventListener("click", () => { location.href = "index.html"; });
      return;
    }

    document.body.insertAdjacentHTML("beforeend", `
      <div class="dialogo-fondo" id="dialogo-cancelar">
        <div class="dialogo" role="alertdialog" aria-modal="true" aria-labelledby="dialogo-titulo" aria-describedby="dialogo-texto">
          <span class="dialogo__tirador" aria-hidden="true"></span>
          <button class="dialogo__cerrar" type="button" data-cerrar-dialogo aria-label="Cerrar">✕</button>
          <h2 class="dialogo__titulo t-h4" id="dialogo-titulo">¿Seguro que quiere cancelar su compra?</h2>
          <p class="t-p c-sec" id="dialogo-texto">Si sale ahora, se liberan las entradas que tenía reservadas y no se le cobrará nada.</p>
          <div class="dialogo__acciones">
            <a class="boton boton--outline" href="exposicion.html">Sí, quiero cancelar mi compra</a>
            <button class="boton boton--primario" type="button" data-cerrar-dialogo>No, continuar con la compra</button>
          </div>
        </div>
      </div>`);
    const fondo = $("#dialogo-cancelar");
    const cerrarDialogo = () => {
      fondo.classList.remove("is-open");
      document.body.style.overflow = "";
      botonCerrar.focus();
    };
    botonCerrar.addEventListener("click", () => {
      fondo.classList.add("is-open");
      document.body.style.overflow = "hidden";
      $("[data-cerrar-dialogo].boton", fondo).focus();
    });
    $$("[data-cerrar-dialogo]", fondo).forEach((b) => b.addEventListener("click", cerrarDialogo));
    fondo.addEventListener("click", (e) => { if (e.target === fondo) cerrarDialogo(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && fondo.classList.contains("is-open")) cerrarDialogo();
    });
  }

  /* Pinta datos del estado en cualquier [data-estado="clave"] */
  function pintarEstado() {
    const valores = {
      fecha: `${fechaLarga()} · ${estado.hora}`,
      fechaSola: fechaLarga(),
      horaEntrada: `${estado.hora} · válida 30 min`,
      entradas: textoEntradas(),
      entradasPrecio: `${textoEntradas()} (${euros(tarifaActual().precio)})`,
      total: `${total()} €`,
      nombre: estado.nombre,
      email: estado.email,
      contexto: `Ciudades invisibles · ${fechaCorta()} · ${estado.hora} · Galería Central`,
      contextoCorto: `Ciudades invisibles · ${fechaCorta()} · ${estado.hora}`,
      resumenPlegable: `${fechaCorta()} · ${estado.hora} · ${textoEntradas()} · ${total()} €`,
      resumenConfirmacion: `«Ciudades invisibles» · ${DIAS_LARGO[diaSemana(estado.dia)]} ${estado.dia} jun, ${estado.hora} · ${estado.cantidad} ${estado.cantidad === 1 ? "entrada" : "entradas"}. Te hemos enviado la entrada a ${estado.email}.`,
    };
    $$("[data-estado]").forEach((el) => {
      const v = valores[el.dataset.estado];
      if (v !== undefined) el.textContent = v;
    });
  }

  /* ------------------------------------------------------------
     01 · Portada
     ------------------------------------------------------------ */
  function initPortada() {
    const panel = $("#filtros");
    const tarjetas = $$(".expo");
    const ordenTextos = {
      precio: "Precio: de menor a mayor",
      cierre: "Cierre: las que acaban antes",
      recientes: "Más recientes",
    };

    // Acordeones
    $$(".filtro-seccion__cabecera", panel).forEach((cab) => {
      cab.addEventListener("click", () => {
        const abierta = cab.getAttribute("aria-expanded") === "true";
        cab.setAttribute("aria-expanded", String(!abierta));
        $("#" + cab.getAttribute("aria-controls")).hidden = abierta;
      });
    });

    function aplicar() {
      const marcadas = (grupo) => $$(`input[name="${grupo}"]:checked`, panel).map((i) => i.value);
      const disp = marcadas("disponibilidad");
      const ciudades = marcadas("ciudad");
      const tipos = marcadas("tipo");
      const precios = marcadas("precio");
      const orden = ($('input[name="orden"]:checked', panel) || {}).value || "precio";

      let visibles = 0;
      tarjetas.forEach((t) => {
        const ok = (!disp.length || disp.includes(t.dataset.grupo))
          && (!ciudades.length || ciudades.includes(t.dataset.ciudad))
          && (!tipos.length || tipos.includes(t.dataset.tipo))
          && (!precios.length || precios.includes(t.dataset.precio));
        t.hidden = !ok;
        if (ok) visibles++;
      });
      $$(".grupo").forEach((g) => {
        const n = $$(".expo:not([hidden])", g).length;
        g.hidden = n === 0;
        $(".grupo__numero", g).textContent = `${n} ${n === 1 ? "exposición" : "exposiciones"}`;
      });
      $("#sin-resultados").hidden = visibles !== 0;

      const ciudadTxt = ciudades.length === 1 ? ` en ${ciudades[0]}` : "";
      $("#numero-resultados").textContent = `${visibles} ${visibles === 1 ? "exposición" : "exposiciones"}${ciudadTxt}`;
      $("#texto-orden").textContent = `Ordenado por ${ordenTextos[orden].charAt(0).toLowerCase()}${ordenTextos[orden].slice(1)}`;
      $("#ver-resultados").textContent = `Ver ${visibles} resultados`;

      // Cabeceras de sección: contador + resumen
      $$(".filtro-seccion", panel).forEach((sec) => {
        const ins = $$("input:checked", sec);
        const cont = $(".contador", sec);
        const res = $(".filtro-seccion__resumen", sec);
        const etiquetas = ins.map((i) => i.dataset.etiqueta);
        if (cont) { cont.textContent = ins.length; cont.hidden = ins.length === 0; }
        if (res) { res.textContent = etiquetas.join(", "); res.hidden = ins.length === 0; }
      });

      // Etiquetas activas (panel y barra móvil)
      const activas = $$('input[type="checkbox"]:checked', panel);
      const tag = (i) => `<span class="etiqueta-activa">${i.dataset.etiqueta}
          <button class="etiqueta-activa__quitar" type="button" data-quitar="${i.id}" aria-label="Quitar filtro: ${i.dataset.etiqueta}">
            <img src="${ICONOS}close.svg" width="16" height="16" alt=""></button></span>`;
      $("#filtros-activos").innerHTML = activas.map(tag).join("");
      $("#filtros-activos").hidden = activas.length === 0;
      $("#barra-etiquetas").innerHTML = activas.map(tag).join("");
      const nFiltros = activas.length;
      $("#contador-filtros").textContent = nFiltros;
      $("#contador-filtros").hidden = nFiltros === 0;
      $("#boton-filtros").setAttribute("aria-label", `Filtros, ${nFiltros} aplicados`);

      ajustarTarjetasMovil();
    }

    panel.addEventListener("change", aplicar);
    document.addEventListener("click", (e) => {
      const q = e.target.closest("[data-quitar]");
      if (!q) return;
      const input = document.getElementById(q.dataset.quitar);
      input.checked = false;
      aplicar();
    });
    $$("[data-borrar-todo]").forEach((b) => b.addEventListener("click", () => {
      $$('input[type="checkbox"]', panel).forEach((i) => { i.checked = false; });
      aplicar();
    }));

    // Panel de filtros móvil: se reutiliza el mismo panel
    const hogar = panel.parentElement;
    const siguiente = panel.nextElementSibling;
    const movilPanel = $("#filtros-movil");
    const botonFiltros = $("#boton-filtros");
    const abrirFiltros = () => {
      $(".filtros-movil__cuerpo", movilPanel).appendChild(panel);
      movilPanel.classList.add("is-open");
      botonFiltros.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      $("#cerrar-filtros").focus();
    };
    const cerrarFiltros = () => {
      hogar.insertBefore(panel, siguiente);
      movilPanel.classList.remove("is-open");
      botonFiltros.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      botonFiltros.focus();
    };
    botonFiltros.addEventListener("click", abrirFiltros);
    $("#cerrar-filtros").addEventListener("click", cerrarFiltros);
    $("#ver-resultados").addEventListener("click", cerrarFiltros);

    // Exposiciones que aún no han abierto: «Avisarme cuando abra»
    $$("[data-avisar]").forEach((b) => b.addEventListener("click", () => {
      const activo = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(activo));
      b.textContent = activo ? "Te avisaremos ✓" : "Avisarme cuando abra";
    }));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && movilPanel.classList.contains("is-open")) cerrarFiltros();
    });

    // Tarjetas: la tarjeta entera lleva a la ficha; las fechas despliegan/pliegan en móvil
    tarjetas.forEach((t) => {
      t.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) return;
        location.href = "exposicion.html";
      });
      $(".expo__fechas", t).addEventListener("click", () => {
        if (!movil.matches) return;
        const condensada = t.classList.toggle("expo--condensada");
        t.classList.toggle("expo--extendida", !condensada);
        $(".expo__fechas", t).setAttribute("aria-expanded", String(!condensada));
      });
    });

    // Móvil: primera tarjeta extendida, el resto condensadas
    function ajustarTarjetasMovil() {
      const primera = tarjetas.find((t) => !t.hidden);
      tarjetas.forEach((t) => {
        const condensar = movil.matches && t !== primera;
        t.classList.toggle("expo--condensada", condensar);
        t.classList.toggle("expo--extendida", movil.matches && !condensar);
        $(".expo__fechas", t).setAttribute("aria-expanded", String(!condensar));
      });
    }
    movil.addEventListener("change", () => {
      if (!movil.matches && movilPanel.classList.contains("is-open")) cerrarFiltros();
      ajustarTarjetasMovil();
    });

    aplicar();
  }

  /* ------------------------------------------------------------
     02 · Ficha de la exposición
     ------------------------------------------------------------ */
  function initFicha() {
    pintarEstado();
  }

  /* ------------------------------------------------------------
     03 · Fecha y hora
     ------------------------------------------------------------ */
  function initFecha() {
    const dias = $("#dias");
    const semana = $("#semana-movil");
    const franjas = $("#franjas");

    function botonDia(d) {
      const pasado = d < HOY;
      const clases = ["dia"];
      if (d === HOY) clases.push("dia--hoy");
      const punto = INAUGURACIONES.includes(d)
        ? `<img class="dia__punto" src="${ICONOS}inauguracion.svg" width="4" height="4" alt="">` : "";
      const etiqueta = `${mayus(DIAS_LARGO[diaSemana(d)])} ${d} de junio${d === HOY ? ", hoy" : ""}${INAUGURACIONES.includes(d) ? ", inaugura una exposición" : ""}`;
      return `<button type="button" class="${clases.join(" ")}" data-dia="${d}" aria-label="${etiqueta}"
        aria-pressed="${d === estado.dia}" ${pasado ? "disabled" : ""}><span>${d}</span>${punto}${d === HOY ? '<span class="dia__hoy" aria-hidden="true">Hoy</span>' : ""}</button>`;
    }

    /* Mes completo (escritorio) y pista de semanas con scroll horizontal (móvil).
       Se pintan una vez; al elegir día solo se actualiza aria-pressed, para no
       perder la posición del scroll. */
    const pista = $("#pista-semanas");
    const NUM_SEMANAS = Math.ceil(DIAS_MES / 7);
    dias.innerHTML = Array.from({ length: DIAS_MES }, (_, i) => botonDia(i + 1)).join("");
    pista.innerHTML = Array.from({ length: NUM_SEMANAS }, (_, s) => {
      const celdas = Array.from({ length: 7 }, (_, i) => {
        const d = s * 7 + i + 1;
        if (d <= DIAS_MES) return botonDia(d);
        const julio = d - DIAS_MES; // la exposición cierra el 30 jun
        return `<button type="button" class="dia dia--fuera" disabled
          aria-label="${mayus(DIAS_LARGO[i])} ${julio} de julio, la exposición ya ha cerrado"><span>${julio}</span></button>`;
      }).join("");
      const ini = s * 7 + 1;
      const fin = Math.min(ini + 6, DIAS_MES);
      return `<div class="semana-movil__semana" role="group" aria-label="Semana del ${ini} al ${fin} de junio">${celdas}</div>`;
    }).join("");

    const anterior = $("#semana-anterior");
    const siguiente = $("#semana-siguiente");
    const semanaVisible = () => Math.round(pista.scrollLeft / pista.clientWidth);
    function actualizarFlechas() {
      const i = semanaVisible();
      anterior.disabled = i <= 0;
      siguiente.disabled = i >= NUM_SEMANAS - 1;
      const ini = i * 7 + 1;
      $("#semana-rango").textContent = `Semana del ${ini} al ${Math.min(ini + 6, DIAS_MES)} de junio`;
    }
    function irASemana(i, suave) {
      pista.scrollTo({ left: i * pista.clientWidth, behavior: suave ? "smooth" : "auto" });
    }
    anterior.addEventListener("click", () => irASemana(semanaVisible() - 1, true));
    siguiente.addEventListener("click", () => irASemana(semanaVisible() + 1, true));
    let espera;
    pista.addEventListener("scroll", () => { clearTimeout(espera); espera = setTimeout(actualizarFlechas, 80); });
    const centrarSeleccion = () => { irASemana(Math.floor((estado.dia - 1) / 7), false); actualizarFlechas(); };
    window.addEventListener("resize", centrarSeleccion);
    requestAnimationFrame(centrarSeleccion);

    function pintar() {
      $$("[data-dia]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.dia) === estado.dia)));

      const f = franjaActual();
      if (!f || f.plazas === 0) estado.hora = FRANJAS.find((x) => x.plazas > 0).hora;
      franjas.innerHTML = FRANJAS.map((fr) => {
        const completa = fr.plazas === 0;
        const pocas = fr.plazas > 0 && fr.plazas <= 4;
        const tarde = Number(fr.hora.slice(0, 2)) >= 14;
        const texto = completa ? "Completa" : pocas ? `Quedan ${fr.plazas}` : `${fr.plazas} plazas`;
        const clases = ["franja"];
        if (pocas) clases.push("franja--pocas");
        if (tarde) clases.push("franja--tarde");
        return `<button type="button" class="${clases.join(" ")}" data-hora="${fr.hora}"
          aria-pressed="${fr.hora === estado.hora}" ${completa ? "disabled" : ""}
          aria-label="${fr.hora}, ${texto}"><span class="franja__hora">${fr.hora}</span><span class="franja__plazas">${texto}</span></button>`;
      }).join("");

      if (Number(estado.hora.slice(0, 2)) >= 14 && !franjas.classList.contains("is-todas")) {
        franjas.classList.add("is-todas");
        $("#ver-tarde").textContent = "Ver solo las de la mañana";
        $("#ver-tarde").setAttribute("aria-expanded", "true");
      }
      const nombre = `${mayus(DIAS_LARGO[diaSemana(estado.dia)])} ${estado.dia} de junio`;
      $("#titulo-horas").textContent = movil.matches
        ? `${mayus(DIAS_LARGO[diaSemana(estado.dia)])} ${estado.dia} jun · horas de entrada`
        : `${nombre} · horas de entrada`;
      guardar();
      pintarEstado();
      $("#resumen-entradas").textContent = "Por elegir";
      $("#resumen-total").textContent = "—";
      $("#total-movil").textContent = "—";
    }

    document.addEventListener("click", (e) => {
      const d = e.target.closest("[data-dia]");
      if (d && !d.disabled) { estado.dia = Number(d.dataset.dia); pintar(); return; }
      const h = e.target.closest("[data-hora]");
      if (h && !h.disabled) { estado.hora = h.dataset.hora; pintar(); }
    });
    $("#ver-mes").addEventListener("click", (e) => {
      const mes = $(".mes");
      const abierto = mes.classList.toggle("is-expandido");
      semana.hidden = abierto;
      if (!abierto) centrarSeleccion();
      e.currentTarget.textContent = abierto ? "Ver solo esta semana" : "Ver mes completo";
      e.currentTarget.setAttribute("aria-expanded", String(abierto));
    });
    $("#ver-tarde").addEventListener("click", (e) => {
      const todas = franjas.classList.toggle("is-todas");
      e.currentTarget.textContent = todas ? "Ver solo las de la mañana" : "Ver horas de la tarde";
      e.currentTarget.setAttribute("aria-expanded", String(todas));
    });
    movil.addEventListener("change", pintar);
    pintar();
  }

  /* ------------------------------------------------------------
     04 · Entradas
     ------------------------------------------------------------ */
  function initEntradas() {
    const max = () => (franjaActual() || { plazas: 6 }).plazas;
    const menos = $("#menos");
    const mas = $("#mas");

    function pintar() {
      estado.cantidad = Math.min(Math.max(estado.cantidad, 1), max());
      $(`input[name="tarifa"][value="${estado.tarifa}"]`).checked = true;
      $("#cantidad").textContent = estado.cantidad;
      menos.disabled = estado.cantidad <= 1;
      mas.disabled = estado.cantidad >= max();
      $("#quedan").textContent = `Quedan ${max()} plazas a las ${estado.hora}`;
      guardar();
      pintarEstado();
    }
    $$('input[name="tarifa"]').forEach((i) => i.addEventListener("change", () => { estado.tarifa = i.value; pintar(); }));
    menos.addEventListener("click", () => { estado.cantidad--; pintar(); });
    mas.addEventListener("click", () => { estado.cantidad++; pintar(); });
    pintar();
  }

  /* ------------------------------------------------------------
     05 · Datos y pago (y 05b · Pago rechazado)
     ------------------------------------------------------------ */
  function initPago() {
    const form = $("#form-pago");
    const nombre = $("#nombre");
    const email = $("#email");
    const rechazado = new URLSearchParams(location.search).get("pago") === "rechazado";
    const reglas = {
      nombre: (v) => v.trim().length >= 3 || "Escribe tu nombre y apellidos.",
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Escribe un email válido, por ejemplo nombre@correo.es.",
    };

    function validar(input, mostrar) {
      const campo = input.closest(".campo");
      const r = reglas[input.id](input.value);
      const ok = r === true;
      campo.classList.toggle("campo--correcto", ok);
      campo.classList.toggle("campo--error", !ok && mostrar);
      input.setAttribute("aria-invalid", String(!ok && mostrar));
      $(".campo__mensaje span:last-child", campo).textContent = ok ? "" : r;
      return ok;
    }

    nombre.value = estado.nombre;
    email.value = estado.email;
    $(`input[name="metodo"][value="${estado.metodo}"]`).checked = true;
    [nombre, email].forEach((i) => {
      validar(i, false);
      i.addEventListener("input", () => validar(i, i.closest(".campo").classList.contains("campo--error")));
      i.addEventListener("blur", () => validar(i, true));
    });

    function marcarRechazo(activo) {
      $("#aviso-rechazo").hidden = !activo;
      $("#pago-tarjeta").classList.toggle("pago--error", activo);
      $("#error-tarjeta").hidden = !activo;
    }
    marcarRechazo(rechazado);
    if (rechazado) {
      document.title = "No se ha podido completar el pago · Reserva";
      // Cuenta atrás real de los 15 minutos que se guardan las entradas
      const reloj = $("#cuenta-atras");
      let quedan = 15 * 60;
      const pintarReloj = () => {
        const m = Math.floor(quedan / 60);
        const s = String(quedan % 60).padStart(2, "0");
        reloj.textContent = quedan > 0
          ? `Te quedan ${m}:${s} para pagar`
          : "Se ha acabado el tiempo: vuelve a elegir la hora para reservar.";
      };
      pintarReloj();
      const intervalo = setInterval(() => { quedan--; pintarReloj(); if (quedan <= 0) clearInterval(intervalo); }, 1000);
    }

    $$('input[name="metodo"]').forEach((i) => i.addEventListener("change", () => {
      estado.metodo = i.value;
      if (i.value !== "tarjeta") marcarRechazo(false);
      guardar();
    }));
    $("#cambiar-metodo").addEventListener("click", () => {
      marcarRechazo(false);
      const bizum = $('input[name="metodo"][value="bizum"]');
      bizum.checked = true;
      bizum.dispatchEvent(new Event("change"));
      bizum.focus();
    });

    function pagar() {
      const ok = [nombre, email].map((i) => validar(i, true)).every(Boolean);
      if (!ok) { $(".campo--error input").focus(); return; }
      estado.nombre = nombre.value.trim();
      estado.email = email.value.trim();
      guardar();
      location.href = "reserva-confirmacion.html";
    }
    form.addEventListener("submit", (e) => { e.preventDefault(); pagar(); });
    $("#reintentar").addEventListener("click", pagar);
    $("#pagar-movil").addEventListener("click", pagar);
    pintarEstado();
  }

  /* ------------------------------------------------------------
     06 · Confirmación
     ------------------------------------------------------------ */
  const QR_MODULOS = [
    [48,0],[48,8],[56,8],[48,16],[48,24],[56,32],[48,40],[8,48],[16,48],[24,48],[40,48],[56,48],[64,48],[72,48],
    [96,48],[104,48],[8,56],[16,56],[40,56],[48,56],[64,56],[72,56],[88,56],[96,56],[48,64],[56,64],[64,64],[80,64],
    [96,64],[104,64],[56,72],[80,72],[88,72],[96,72],[104,72],[48,80],[56,80],[88,80],[96,80],[104,80],[48,88],[64,88],
    [72,88],[80,88],[88,88],[104,88],[48,96],[56,104],[64,104],[72,104],[80,104],[88,104],
  ];
  function initConfirmacion() {
    const qr = $("#qr");
    qr.innerHTML = QR_MODULOS.map(([x, y]) => `<span style="left:${x}px;top:${y}px;width:8px;height:8px"></span>`).join("")
      + [[0, 0], [72, 0], [0, 72]].map(([x, y]) =>
        `<span class="qr__marca" style="left:${x}px;top:${y}px"></span><span style="left:${x + 12}px;top:${y + 12}px;width:16px;height:16px"></span>`).join("");

    const inicio = `202606${String(estado.dia).padStart(2, "0")}T${estado.hora.replace(":", "")}00`;
    const [h, m] = estado.hora.split(":").map(Number);
    const finMin = h * 60 + m + 90;
    const fin = `202606${String(estado.dia).padStart(2, "0")}T${String(Math.floor(finMin / 60)).padStart(2, "0")}${String(finMin % 60).padStart(2, "0")}00`;
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: "Ciudades invisibles · Galería Central",
      dates: `${inicio}/${fin}`,
      ctz: "Europe/Madrid",
      location: "Galería Central, Calle del Prado, 21, 28014 Madrid",
      details: `${textoEntradas()} · Localizador PLV-7K3Q9`,
    });
    $("#calendario").href = `https://calendar.google.com/calendar/render?${params}`;
    $("#descargar").addEventListener("click", () => window.print());
    pintarEstado();
  }

  /* ------------------------------------------------------------
     Arranque
     ------------------------------------------------------------ */
  montarCabecera();
  montarNavCompra();
  const pagina = document.body.dataset.pagina;
  ({
    portada: initPortada,
    ficha: initFicha,
    fecha: initFecha,
    entradas: initEntradas,
    pago: initPago,
    confirmacion: initConfirmacion,
  }[pagina] || (() => {}))();
})();
