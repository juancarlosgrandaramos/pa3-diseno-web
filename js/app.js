// Interfaz de La Tesela: arma cada página, maneja los eventos y conecta el carrito.

const carrito = new Carrito(CATALOGO, CUPONES);
const pagina = document.body.dataset.pagina; // [C8] dataset: "inicio", "carta" o "carrito"

const DURACION_TOAST = 3200;
const SALIDA_TOAST = 300;
const UMBRAL_COMPACTO = 40;
const UMBRAL_VOLVER_ARRIBA = 480;
const FASES = { 1: "captura", 2: "objetivo", 3: "burbujeo" };

const $ = (selector, raiz = document) => raiz.querySelector(selector); // [C3] función flecha
const $$ = (selector, raiz = document) => [...raiz.querySelectorAll(selector)];

// [C8] crea un elemento con clase y texto en una sola línea
function crear(etiqueta, clase = "", texto = "") {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto) elemento.textContent = texto; // [C8] textContent, nunca innerHTML con datos
  return elemento;
}

/* Elementos comunes: contador, toasts, scroll y panel de eventos */

function actualizarContador() {
  const cantidad = carrito.cantidad;
  for (const contador of $$(".contador-carrito")) {
    contador.textContent = cantidad;
    contador.classList.toggle("contador-carrito--vacio", cantidad === 0); // [C8] classList
  }
  $(".site-nav__carrito")?.setAttribute("aria-label", `Carrito, ${textoUnidades(cantidad)}`);
}

// [C8] temporizador: el toast se cierra solo con setTimeout
function mostrarToast(mensaje, tipo = "ok") {
  const toast = crear("p", `toast toast--${tipo}`, mensaje);
  $("#toasts").append(toast); // [C8] append
  setTimeout(() => {
    toast.classList.add("toast--saliendo");
    setTimeout(() => toast.remove(), SALIDA_TOAST); // [C8] remove
  }, DURACION_TOAST);
}

function agregarAlCarrito(id) {
  const { ok, mensaje } = carrito.agregar(id); // [C4] desestructuración
  mostrarToast(mensaje, ok ? "ok" : "error");
  if (ok) {
    actualizarContador();
    $(".contador-carrito")?.classList.add("contador-carrito--salto");
  }
}

// [C8] desplazamiento: header compacto, barra de progreso y botón "volver arriba"
function alDesplazar() {
  const y = window.scrollY;
  $(".site-header").classList.toggle("site-header--compacto", y > UMBRAL_COMPACTO);
  const recorrido = document.documentElement.scrollHeight - window.innerHeight;
  $("#progreso-lectura").value = recorrido > 0 ? Math.round((y / recorrido) * 100) : 0;
  $("#volver-arriba").classList.toggle("volver-arriba--visible", y > UMBRAL_VOLVER_ARRIBA);
}

// [C9] panel de eventos: muestra en vivo la fase de cada listener por el que pasa un clic
function registrarFase(evento, donde) {
  const panel = $("#panel-eventos");
  if (panel.hidden || evento.target.closest("#panel-eventos")) return;
  const fase = FASES[evento.eventPhase];
  const objetivo = evento.target;
  const nombre = `<${objetivo.tagName.toLowerCase()}${objetivo.className ? `.${String(objetivo.className).split(" ")[0]}` : ""}>`;
  const fila = crear("li", `panel-eventos__fila panel-eventos__fila--${fase}`);
  fila.append(crear("span", "panel-eventos__fase", fase), crear("span", "", `${donde} · ${nombre}`));
  $("#panel-eventos-lista").append(fila);
}

function alternarPanel() {
  const panel = $("#panel-eventos");
  panel.hidden = !panel.hidden;
  $("#abrir-panel").setAttribute("aria-expanded", String(!panel.hidden));
}

function activarEventosGlobales() {
  window.addEventListener("scroll", alDesplazar, { passive: true });
  $("#volver-arriba").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  $("#abrir-panel").addEventListener("click", alternarPanel);
  $("#cerrar-panel").addEventListener("click", alternarPanel);
  $(".contador-carrito").addEventListener("animationend", (evento) => evento.target.classList.remove("contador-carrito--salto"));

  // [C9] captura en document: llega primero; aquí se limpia el panel y se escucha al objetivo
  document.addEventListener(
    "click",
    (evento) => {
      if ($("#panel-eventos").hidden || evento.target.closest("#panel-eventos")) return;
      $("#panel-eventos-lista").replaceChildren();
      registrarFase(evento, "document");
      evento.target.addEventListener("click", (e) => registrarFase(e, "elemento clicado"), { once: true });
    },
    { capture: true },
  );
  // [C9] burbujeo en document: llega al final, salvo que alguien haya llamado a stopPropagation
  document.addEventListener("click", (evento) => registrarFase(evento, "document"));

  // [C8] teclado: "/" enfoca el buscador y "E" abre el panel de eventos
  document.addEventListener("keydown", (evento) => {
    const escribiendo = evento.target.matches("input, textarea, select");
    if (escribiendo || evento.ctrlKey || evento.metaKey || evento.altKey) return;
    if (evento.key === "/" && $("#buscador")) {
      evento.preventDefault();
      $("#buscador").focus();
    } else if (evento.key === "e" || evento.key === "E") {
      alternarPanel();
    }
  });
}

/* Tarjetas de producto (inicio y carta) */

function crearTarjeta(producto) {
  const tarjeta = crear("article", "tarjeta");
  tarjeta.dataset.id = producto.id; // [C8] dataset
  tarjeta.dataset.tipo = cadenaDe(producto)[0]; // "Plato", "Combo" o "Bebida", leído del prototipo

  const figura = crear("figure", "tarjeta__figura");
  const imagen = crear("img", "tarjeta__img");
  Object.assign(imagen, { src: producto.imagen, alt: producto.alt, width: 800, height: 600, loading: "lazy" });
  figura.append(imagen);

  const etiqueta = producto.etiqueta(); // [C6] método heredado del prototipo
  if (etiqueta) figura.append(crear("span", `insignia insignia--${etiqueta.tipo}`, etiqueta.texto));

  const favorito = crear("button", "tarjeta__favorito", "♡");
  favorito.type = "button";
  favorito.setAttribute("aria-label", `Guardar ${producto.nombre} en favoritos`);
  favorito.setAttribute("aria-pressed", "false");
  // [C9] stopPropagation: el clic en favorito no sube hasta la grilla
  favorito.addEventListener("click", (evento) => {
    evento.stopPropagation();
    const activo = favorito.classList.toggle("tarjeta__favorito--activo");
    favorito.textContent = activo ? "♥" : "♡";
    favorito.setAttribute("aria-pressed", String(activo));
    registrarFase(evento, "favorito: stopPropagation, ya no burbujea");
  });
  figura.append(favorito);

  const cuerpo = crear("div", "tarjeta__cuerpo");
  const categoria = CATEGORIAS.get(producto.categoria); // [C7] Map de categorías
  cuerpo.append(
    crear("p", "tarjeta__categoria", categoria?.nombre ?? "Carta"),
    crear("h3", "tarjeta__titulo", producto.nombre),
    // [C7] polimorfismo: se llama al mismo método sin saber si es plato, combo o bebida
    crear("p", "tarjeta__descripcion", producto.descripcion()),
  );
  if (producto.componentes) {
    cuerpo.append(crear("p", "tarjeta__nota", `Trae ${textoUnidades(contarUnidades(producto))} en total`));
  }

  const pie = crear("div", "tarjeta__pie");
  const precio = crear("p", "precio");
  precio.append(crear("span", "precio__actual", formatearPrecio(producto.precioFinal())));
  // [C1] comparación: solo los combos tienen un precio de lista mayor al final
  if (producto.precio > producto.precioFinal()) {
    precio.append(crear("s", "precio__antes", formatearPrecio(producto.precio)));
  }
  const boton = crear("button", "boton boton--primario boton--chico", producto.stock === 0 ? "Agotado" : "Agregar");
  boton.type = "button";
  boton.dataset.accion = "agregar";
  boton.disabled = producto.stock === 0;
  boton.setAttribute("aria-label", `Agregar ${producto.nombre} al carrito`);
  pie.append(precio, boton);
  cuerpo.append(pie);

  tarjeta.append(figura, cuerpo);
  return tarjeta;
}

function renderizarGrilla(grilla, productos) {
  const fragmento = document.createDocumentFragment();
  // [C2] for clásico para pintar cada tarjeta
  for (let i = 0; i < productos.length; i++) {
    fragmento.append(crearTarjeta(productos[i]));
  }
  $$(".tarjeta:not(.tarjeta--skeleton)", grilla).forEach((tarjeta) => tarjeta.remove());
  grilla.append(fragmento);
}

// [C9] delegación: un solo listener en la grilla atiende a todas las tarjetas por burbujeo
function activarGrilla(grilla) {
  grilla.addEventListener("click", (evento) => {
    registrarFase(evento, `#${grilla.id} (delegación)`);
    const tarjeta = evento.target.closest(".tarjeta");
    if (!tarjeta || tarjeta.classList.contains("tarjeta--skeleton")) return;
    if (evento.target.closest("[data-accion='agregar']")) {
      agregarAlCarrito(tarjeta.dataset.id);
    } else {
      tarjeta.classList.toggle("tarjeta--abierta");
    }
  });
  // [C9] el mismo contenedor también escucha en fase de captura
  grilla.addEventListener("click", (evento) => registrarFase(evento, `#${grilla.id} (capture: true)`), { capture: true });
}

/* Inicio: oferta del día y destacados */

function iniciarInicio() {
  const oferta = CATALOGO.find((producto) => producto.id === OFERTA_DEL_DIA.productoId);
  $("#oferta-img").src = oferta.imagen;
  $("#oferta-img").alt = oferta.alt;
  $("#oferta-nombre").textContent = oferta.nombre;
  $("#oferta-descripcion").textContent = oferta.descripcion();
  $("#oferta-precio").textContent = formatearPrecio(oferta.precioFinal());
  $("#oferta-antes").textContent = formatearPrecio(oferta.precio);
  $("#oferta-agregar").addEventListener("click", () => agregarAlCarrito(oferta.id));

  // [C8] setInterval: cuenta regresiva hasta medianoche
  const reloj = $("#cuenta-regresiva");
  const tick = () => {
    const ahora = new Date();
    const medianoche = new Date(ahora);
    medianoche.setHours(24, 0, 0, 0);
    const restantes = Math.floor((medianoche - ahora) / 1000);
    reloj.textContent = formatearTiempo(restantes);
    reloj.setAttribute("datetime", `PT${restantes}S`);
    if (restantes <= 0) {
      clearInterval(intervalo);
      reloj.textContent = "Oferta terminada";
    }
  };
  const intervalo = setInterval(tick, 1000);
  tick();

  const hora = new Date().getHours();
  const abierto = hora >= HORARIO.abre && hora < HORARIO.cierra; // [C1] operadores lógicos
  $("#estado-local").textContent = abierto ? `Abierto ahora, hasta las ${HORARIO.cierra}:00` : `Abrimos a las ${HORARIO.abre}:00`;
  $("#estado-local").classList.toggle("estado-local--cerrado", !abierto);

  const grilla = $("#destacados");
  renderizarGrilla(grilla, CATALOGO.filter((producto) => producto.destacado)); // [C4] filter
  activarGrilla(grilla);
}

/* Carta: buscador, filtros y orden */

// [C2] switch para elegir cómo ordenar
function ordenar(lista, criterio) {
  const copia = [...lista]; // [C4] spread: sort no debe desordenar el catálogo original
  switch (criterio) {
    case "precio-asc":
      return copia.sort((a, b) => a.precioFinal() - b.precioFinal());
    case "precio-desc":
      return copia.sort((a, b) => b.precioFinal() - a.precioFinal());
    case "nombre":
      return copia.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    case "popularidad":
    default:
      return copia.sort((a, b) => b.popularidad - a.popularidad);
  }
}

function iniciarCarta() {
  const estado = { texto: "", categoria: "todas", orden: "popularidad" };
  const grilla = $("#grilla-productos");
  const buscador = $("#buscador");
  const filtros = $("#filtros");

  // [C2] for...of sobre el Map de categorías para crear los botones de filtro
  for (const [clave, { nombre }] of CATEGORIAS) {
    const boton = crear("button", "filtro", nombre);
    boton.type = "button";
    boton.dataset.categoria = clave;
    boton.setAttribute("aria-pressed", "false");
    filtros.append(boton);
  }

  const aplicar = () => {
    const texto = normalizar(estado.texto);
    const filtrados = CATALOGO.filter((producto) => estado.categoria === "todas" || producto.categoria === estado.categoria).filter(
      (producto) => normalizar(`${producto.nombre} ${producto.descripcion()}`).includes(texto), // [C4] includes
    );
    const lista = ordenar(filtrados, estado.orden);
    renderizarGrilla(grilla, lista);
    $("#sin-resultados").hidden = lista.length > 0;
    $("#conteo").textContent = `Mostrando ${lista.length} de ${CATALOGO.length} productos`;
  };

  // [C8] keyup: filtra en vivo mientras se escribe
  buscador.addEventListener("keyup", (evento) => {
    // [C8] Escape limpia el buscador
    if (evento.key === "Escape") buscador.value = "";
    if (buscador.value === ultimaBusqueda) return;
    ultimaBusqueda = buscador.value;
    estado.texto = buscador.value;
    aplicar();
  });
  buscador.addEventListener("search", () => {
    estado.texto = buscador.value;
    aplicar();
  });

  filtros.addEventListener("click", (evento) => {
    const boton = evento.target.closest(".filtro");
    if (!boton) return;
    estado.categoria = boton.dataset.categoria;
    for (const filtro of $$(".filtro", filtros)) {
      filtro.setAttribute("aria-pressed", String(filtro === boton));
    }
    aplicar();
  });

  $("#orden").addEventListener("change", (evento) => {
    estado.orden = evento.target.value;
    aplicar();
  });

  // [C3] arguments: promedio recibe todos los precios como argumentos sueltos
  $("#promedio").textContent = formatearPrecio(promedio(...CATALOGO.map((producto) => producto.precioFinal()))); // [C4] map

  activarGrilla(grilla);
  aplicar();
}

/* Carrito: lista editable, cupones, resumen y formulario */

function crearItemCarrito({ producto, cantidad }) {
  const item = crear("li", "item");
  item.dataset.id = producto.id;

  const imagen = crear("img", "item__img");
  Object.assign(imagen, { src: producto.imagen, alt: producto.alt, width: 800, height: 600 });

  const info = crear("div", "item__info");
  info.append(crear("h3", "item__nombre", producto.nombre), crear("p", "item__descripcion", producto.descripcion()));
  info.append(crear("p", "item__unitario", `${formatearPrecio(producto.precioFinal())} c/u`));

  const control = crear("div", "cantidad");
  const restar = crear("button", "cantidad__boton", "−");
  restar.type = "button";
  restar.dataset.accion = "restar";
  restar.setAttribute("aria-label", `Quitar uno de ${producto.nombre}`);
  const campo = crear("input", "cantidad__campo");
  Object.assign(campo, { type: "number", min: 1, max: producto.stock, value: cantidad, inputMode: "numeric" });
  campo.setAttribute("aria-label", `Cantidad de ${producto.nombre}`);
  const sumar = crear("button", "cantidad__boton", "+");
  sumar.type = "button";
  sumar.dataset.accion = "sumar";
  sumar.setAttribute("aria-label", `Agregar uno más de ${producto.nombre}`);
  control.append(restar, campo, sumar);

  const total = crear("p", "item__total", formatearPrecio(producto.precioFinal() * cantidad));
  const quitar = crear("button", "item__quitar", "Quitar");
  quitar.type = "button";
  quitar.dataset.accion = "quitar";

  item.append(imagen, info, control, total, quitar);
  return item;
}

function filaResumen(etiqueta, valor, clase = "") {
  const fila = crear("div", `resumen__fila ${clase}`.trim());
  fila.append(crear("dt", "", etiqueta), crear("dd", "", valor));
  return fila;
}

// [C10] el carrito se vuelve a pintar con cada cambio: el total se actualiza en vivo
function renderizarCarrito() {
  const lista = $("#lista-carrito");
  const vacio = carrito.cantidad === 0;
  $("#carrito-vacio").hidden = !vacio;
  $("#carrito-lleno").hidden = vacio;

  lista.replaceChildren();
  // [C2] for...of sobre los ítems del carrito
  for (const item of carrito.items) {
    lista.append(crearItemCarrito(item));
  }

  const resumen = carrito.resumen;
  const { cupones } = resumen;
  const filas = [
    filaResumen("Subtotal", formatearPrecio(resumen.subtotal)),
    filaResumen(resumen.porMonto.texto, resumen.descuentoMonto > 0 ? `− ${formatearPrecio(resumen.descuentoMonto)}` : formatearPrecio(0), "resumen__fila--descuento"),
  ];
  if (cupones.aplicados.length > 0) {
    filas.push(filaResumen(`Cupón ${cupones.aplicados.join(" + ")}`, `− ${formatearPrecio(cupones.descuento)}`, "resumen__fila--descuento"));
  }
  filas.push(
    filaResumen(carrito.modalidad === "delivery" ? "Envío (gratis desde S/ 80)" : "Recojo en tienda", resumen.envio === 0 ? "Gratis" : formatearPrecio(resumen.envio)),
    filaResumen("Total", formatearPrecio(resumen.total), "resumen__fila--total"),
    filaResumen(`Incluye IGV (${IGV * 100} %)`, formatearPrecio(resumen.igv), "resumen__fila--igv"),
  );
  $("#resumen-filas").replaceChildren(...filas);
  $("#resumen-unidades").textContent = `${textoUnidades(carrito.unidades)} contando lo que traen los combos${carrito.tieneCombos ? "" : " (no llevas combos)"}.`;
  $("#cupon-aplicado").textContent = cupones.aplicados.length > 0 ? `Aplicado: ${cupones.aplicados.join(", ")}` : "";
  $("#quitar-cupon").hidden = cupones.aplicados.length === 0;
  actualizarContador();
}

// [C10] agregar, quitar y cambiar cantidades desde la lista
// [C8] Enter en la cantidad confirma el cambio
function activarListaCarrito() {
  const lista = $("#lista-carrito");
  lista.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-accion]");
    if (!boton) return;
    const { id } = boton.closest(".item").dataset;
    const actual = carrito.items.find(({ producto }) => producto.id === id)?.cantidad ?? 0;
    if (boton.dataset.accion === "sumar") {
      const { ok, mensaje } = carrito.agregar(id);
      if (!ok) mostrarToast(mensaje, "error");
    } else if (boton.dataset.accion === "restar") {
      carrito.actualizar(id, actual - 1);
    } else {
      carrito.quitar(id);
      mostrarToast("Producto quitado del pedido.", "info");
    }
    renderizarCarrito();
  });
  const cambiarCantidad = (campo) => {
    carrito.actualizar(campo.closest(".item").dataset.id, Math.trunc(aNumero(campo.value, 1)));
    renderizarCarrito();
  };
  lista.addEventListener("change", (evento) => {
    if (evento.target.matches(".cantidad__campo")) cambiarCantidad(evento.target);
  });
  lista.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" && evento.target.matches(".cantidad__campo")) {
      evento.preventDefault();
      cambiarCantidad(evento.target);
    }
  });
}

// [C10] cupón de descuento (se pueden encadenar varios)
function activarCupon() {
  $("#form-cupon").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const texto = $("#cupon").value;
    if (!texto.trim()) {
      mostrarToast("Escribe un cupón, por ejemplo TESELA10.", "error");
      return;
    }
    const { aplicados, rechazados } = carrito.aplicarCupon(texto);
    if (aplicados.length > 0) mostrarToast(`Cupón aplicado: ${aplicados.join(" + ")}`);
    if (rechazados.length > 0) mostrarToast(`No se pudo aplicar: ${rechazados.join(", ")}`, "error");
    renderizarCarrito();
  });
  $("#quitar-cupon").addEventListener("click", () => {
    carrito.quitarCupon();
    $("#cupon").value = "";
    renderizarCarrito();
  });
}

// [C10] validación del formulario: cada regla devuelve el mensaje de error o "" si está bien
const REGLAS = {
  nombre: (valor) => (valor.trim().length >= 3 ? "" : "Escribe tu nombre (mínimo 3 letras)."),
  celular: (valor) => (/^9\d{8}$/.test(valor) ? "" : "El celular tiene 9 dígitos y empieza con 9."),
  correo: (valor) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor) ? "" : "Revisa el correo, por ejemplo nombre@correo.com."),
  direccion: (valor) => (carrito.modalidad !== "delivery" || valor.trim().length >= 8 ? "" : "Para delivery necesitamos la dirección completa."),
  hora: (valor) => (valor ? "" : "Elige a qué hora lo quieres."),
  pago: (valor) => (valor ? "" : "Elige cómo vas a pagar."),
};

function validarCampo(campo) {
  const regla = REGLAS[campo.name];
  if (!regla) return true;
  const mensaje = regla(campo.value);
  const error = $(`#${campo.id}-error`);
  error.textContent = mensaje;
  campo.setAttribute("aria-invalid", String(mensaje !== ""));
  campo.closest(".campo").classList.toggle("campo--error", mensaje !== "");
  return mensaje === "";
}

function activarFormulario() {
  const form = $("#form-pedido");
  const campos = $$("input[name], select[name], textarea[name]", form).filter((campo) => REGLAS[campo.name]);

  // [C8] foco: al entrar se muestra la ayuda y al salir se valida el campo
  for (const campo of campos) {
    campo.addEventListener("focus", () => campo.closest(".campo").classList.add("campo--activo"));
    campo.addEventListener("blur", () => {
      campo.closest(".campo").classList.remove("campo--activo");
      if (campo.value) validarCampo(campo);
    });
  }

  for (const opcion of $$("input[name='modalidad']", form)) {
    opcion.checked = opcion.value === carrito.modalidad;
    opcion.addEventListener("change", () => {
      carrito.modalidad = opcion.value;
      $("#campo-direccion").hidden = carrito.modalidad !== "delivery";
      renderizarCarrito();
    });
  }
  $("#campo-direccion").hidden = carrito.modalidad !== "delivery";

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (carrito.cantidad === 0) {
      mostrarToast("Tu pedido está vacío. Agrega algo de la carta.", "error");
      return;
    }
    const resultados = campos.map(validarCampo); // [C4] map
    const terminos = $("#terminos");
    $("#terminos-error").textContent = terminos.checked ? "" : "Acepta las condiciones para confirmar.";
    terminos.setAttribute("aria-invalid", String(!terminos.checked));
    if (resultados.includes(false) || !terminos.checked) {
      mostrarToast("Revisa los campos marcados en rojo.", "error");
      (campos.find((campo) => campo.getAttribute("aria-invalid") === "true") ?? terminos).focus();
      return;
    }
    confirmarPedido(new FormData(form));
  });
}

function leerHistorial() {
  try {
    return JSON.parse(localStorage.getItem("la-tesela:pedidos")) ?? [];
  } catch {
    return [];
  }
}

// [C10] confirmación con número de pedido (#0042)
function confirmarPedido(datos) {
  const historial = leerHistorial();
  const numero = generarNumeroPedido(historial.map((pedido) => pedido.numero));
  const { total } = carrito.resumen;
  ultimoPedido = { numero, total, nombre: datos.get("nombre"), hora: datos.get("hora"), modalidad: carrito.modalidad };
  try {
    localStorage.setItem("la-tesela:pedidos", JSON.stringify([...historial, ultimoPedido]));
  } catch {
    // sin almacenamiento el pedido igual se confirma en pantalla
  }

  $("#confirmacion-numero").textContent = numero;
  $("#confirmacion-detalle").textContent = `${ultimoPedido.nombre}, tu pedido de ${formatearPrecio(total)} estará listo a las ${ultimoPedido.hora} para ${
    ultimoPedido.modalidad === "delivery" ? "enviarlo a tu dirección" : "recogerlo en tienda"
  }.`;
  carrito.vaciar();
  renderizarCarrito();
  $("#carrito-vacio").hidden = true;
  $("#form-pedido").reset();
  $("#confirmacion").hidden = false;
  $("#confirmacion").focus();
  mostrarToast(`Pedido ${numero} confirmado.`);
}

function iniciarCarrito() {
  $("#cremas-extra").textContent = cremasExtra.mostrar(); // [C6] método heredado con Object.create
  activarListaCarrito();
  activarCupon();
  activarFormulario();
  renderizarCarrito();
}

/* Arranque */

// [C8] carga: DOMContentLoaded arma la página y load quita el skeleton
document.addEventListener("DOMContentLoaded", () => {
  activarEventosGlobales();
  actualizarContador();
  alDesplazar();
  if (pagina === "inicio") iniciarInicio();
  else if (pagina === "carta") iniciarCarta();
  else if (pagina === "carrito") iniciarCarrito();
});

window.addEventListener("load", () => {
  $$(".tarjeta--skeleton").forEach((skeleton) => skeleton.remove());
  document.body.classList.remove("cargando");
});
