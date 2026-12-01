// Clases de la tienda: los productos (herencia y polimorfismo) y el carrito.

// [C6] clase base de todos los productos
class Producto {
  constructor({ id, nombre, precio, imagen, alt, stock, popularidad, destacado }) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
    this.imagen = imagen;
    this.alt = alt;
    this.stock = stock ?? 10; // [C1] ?? solo reemplaza null o undefined (un stock 0 se respeta)
    this.popularidad = popularidad ?? 0;
    this.destacado = destacado || false; // [C1] ||
    this.categoria = "general";
  }

  // [C7] cada subclase sobrescribe estos dos métodos
  precioFinal() {
    return redondear(this.precio);
  }

  descripcion() {
    return this.nombre;
  }
}

// [C6] método agregado directamente al prototipo: lo heredan Plato, Bebida y Combo
Producto.prototype.etiqueta = function () {
  // [C2] if / else if / else según el stock y la popularidad
  if (this.stock === 0) {
    return { texto: "Agotado", tipo: "agotado" };
  } else if (this.stock <= 3) {
    return { texto: `Últimas ${this.stock}`, tipo: "pocas" };
  } else if (this.popularidad >= 90) {
    return { texto: "Más pedido", tipo: "popular" };
  } else {
    return null;
  }
};

// [C6] subclases con extends y super
class Plato extends Producto {
  constructor(datos) {
    super(datos);
    this.categoria = "platos";
    this.acompanamiento = datos.acompanamiento;
    this.envase = datos.envase ?? 1;
  }

  // [C7] el plato suma el envase para llevar
  precioFinal() {
    return redondear(super.precioFinal() + this.envase);
  }

  descripcion() {
    return `Con ${this.acompanamiento}. Incluye envase para llevar (${formatearPrecio(this.envase)}).`;
  }
}

class Bebida extends Producto {
  static RECARGO_HELADA = 0.5; // hielo y vaso descartable

  constructor(datos) {
    super(datos);
    this.categoria = "bebidas";
    this.volumen = datos.volumen;
    this.helada = datos.helada ?? true;
  }

  // [C7] la bebida helada suma el hielo y el vaso descartable
  precioFinal() {
    return redondear(super.precioFinal() + (this.helada ? Bebida.RECARGO_HELADA : 0));
  }

  descripcion() {
    return `${this.volumen}${this.helada ? ", bien helada (incluye hielo y vaso)" : ""}.`;
  }
}

class Combo extends Producto {
  constructor(datos) {
    // el precio de lista del combo es la suma de sus partes
    const precio = sumarPrecios(...datos.componentes.map(({ producto, cantidad }) => producto.precioFinal() * cantidad));
    super({ ...datos, precio }); // [C4] spread para copiar los datos y agregar el precio
    this.categoria = "combos";
    this.componentes = datos.componentes;
    this.descuento = datos.descuento;
  }

  // [C7] el combo aplica su propio descuento sobre la suma de sus partes
  precioFinal() {
    return redondear(this.precio - crearDescuento(this.descuento)(this.precio));
  }

  descripcion() {
    const partes = this.componentes.map(({ producto, cantidad }) => `${cantidad} × ${producto.nombre}`);
    return `${partes.join(" + ")}. Ahorras ${this.descuento} %.`;
  }
}

// [C6] Las clases son otra forma de escribir prototipos. Con Object.create se arma un
// objeto que hereda de otro sin usar class, y Object.getPrototypeOf permite recorrer la cadena.
const extraBase = {
  mostrar() {
    return `${this.nombre}: ${formatearPrecio(this.precio)}`;
  },
};

const cremasExtra = Object.create(extraBase); // su prototipo es extraBase
cremasExtra.nombre = "Cremas extra (ají, mayonesa y huacatay)";
cremasExtra.precio = 1.5;

// devuelve los nombres de la cadena de prototipos: un combo da ["Combo", "Producto", "Object"]
function cadenaDe(objeto) {
  const nombres = [];
  let actual = Object.getPrototypeOf(objeto);
  // [C2] while hasta llegar al final de la cadena (null)
  while (actual !== null) {
    nombres.push(actual.constructor.name);
    actual = Object.getPrototypeOf(actual);
  }
  return nombres;
}

// [C5] el carrito encapsula su estado: desde afuera solo se usan sus métodos y getters
class Carrito {
  #items = new Map(); // [C7] Map: id del producto → { producto, cantidad }
  #cupon = ""; // códigos escritos por la persona, por ejemplo "TESELA10 BRASA5"
  #modalidad = "recojo";
  #catalogo;
  #cupones;
  #clave;

  constructor(catalogo, cupones, clave = "la-tesela:carrito") {
    this.#catalogo = catalogo;
    this.#cupones = cupones;
    this.#clave = clave;
    this.#cargar();
  }

  // [C5] métodos públicos: agregar, quitar, actualizar y vaciar
  agregar(id, cantidad = 1) {
    const producto = this.#catalogo.find((p) => p.id === id); // [C4] find
    if (!producto) {
      return { ok: false, mensaje: "Ese producto ya no está en la carta." };
    }
    const actual = this.#items.get(id)?.cantidad ?? 0;
    // [C2] validación del stock antes de agregar
    if (producto.stock === 0) {
      return { ok: false, mensaje: `${producto.nombre} está agotado por hoy.` };
    } else if (actual + cantidad > producto.stock) {
      return { ok: false, mensaje: `Solo quedan ${producto.stock} de ${producto.nombre}.` };
    }
    this.#items.set(id, { producto, cantidad: actual + cantidad });
    this.#guardar();
    return { ok: true, mensaje: `${producto.nombre} se agregó a tu pedido.` };
  }

  quitar(id) {
    const habia = this.#items.delete(id);
    this.#guardar();
    return habia;
  }

  actualizar(id, cantidad) {
    const item = this.#items.get(id);
    if (!item) return false;
    if (cantidad <= 0) return this.quitar(id);
    item.cantidad = Math.min(cantidad, item.producto.stock);
    this.#guardar();
    return true;
  }

  vaciar() {
    this.#items.clear();
    this.#cupon = "";
    this.#guardar();
  }

  aplicarCupon(texto) {
    this.#cupon = texto.toUpperCase().trim();
    this.#guardar();
    return this.resumen.cupones;
  }

  quitarCupon() {
    this.#cupon = "";
    this.#guardar();
  }

  set modalidad(valor) {
    this.#modalidad = valor === "delivery" ? "delivery" : "recojo";
    this.#guardar();
  }

  get modalidad() {
    return this.#modalidad;
  }

  // [C5] getters: items, cantidad, unidades, subtotal, total y resumen
  // copia de los ítems para que nadie modifique el Map interno
  get items() {
    return [...this.#items.values()];
  }

  get cantidad() {
    return this.items.reduce((total, { cantidad }) => total + cantidad, 0); // [C4] reduce
  }

  // cuenta también lo que viene dentro de cada combo
  get unidades() {
    return this.items.reduce((total, { producto, cantidad }) => total + contarUnidades(producto, cantidad), 0);
  }

  get tieneCombos() {
    return this.items.some(({ producto }) => producto.categoria === "combos"); // [C4] some
  }

  get subtotal() {
    // [C7] precioFinal() responde distinto según sea plato, bebida o combo
    return sumarRecursivo(this.items.map(({ producto, cantidad }) => producto.precioFinal() * cantidad));
  }

  get total() {
    return this.resumen.total;
  }

  get resumen() {
    const subtotal = this.subtotal;
    const porMonto = descuentoPorMonto(subtotal);
    const descuentoMonto = crearDescuento(porMonto.porcentaje)(subtotal);
    const codigos = this.#cupon.split(/[\s,+]+/).filter(Boolean);
    const cupones = aplicarCupones(redondear(subtotal - descuentoMonto), codigos, this.#cupones);
    const envio = calcularEnvio(subtotal, this.#modalidad);
    const total = redondear(Math.max(subtotal - descuentoMonto - cupones.descuento, 0) + envio);
    return { subtotal, porMonto, descuentoMonto, cupones, envio, total, ...desglosarIgv(total) };
  }

  // [C5] método privado: solo el carrito decide cuándo guardar
  #guardar() {
    const datos = {
      items: [...this.#items].map(([id, { cantidad }]) => [id, cantidad]),
      cupon: this.#cupon,
      modalidad: this.#modalidad,
    };
    try {
      localStorage.setItem(this.#clave, JSON.stringify(datos));
    } catch {
      // sin almacenamiento (modo privado o bloqueado): el carrito vive solo en esta página
    }
  }

  #cargar() {
    try {
      const datos = JSON.parse(localStorage.getItem(this.#clave));
      // [C1] typeof null es "object", por eso se revisa null primero
      if (datos === null || typeof datos !== "object") return;
      // [C2] for...of sobre lo guardado
      for (const [id, cantidad] of datos.items ?? []) {
        const producto = this.#catalogo.find((p) => p.id === id);
        if (producto && cantidad > 0) this.#items.set(id, { producto, cantidad });
      }
      this.#cupon = datos.cupon ?? "";
      this.#modalidad = datos.modalidad ?? "recojo";
    } catch {
      // si lo guardado está dañado se empieza con el carrito vacío
    }
  }
}
