// Funciones de apoyo de La Tesela: dinero, descuentos, cupones, tiempos y números de pedido.
// Aquí están juntos los distintos tipos de función que pide el curso.

// [C1] valores y tipos: number, string, boolean, null y undefined
const IGV = 0.18;
const MONEDA = "S/";
const ENVIO_DELIVERY = 6;
const MINIMO_ENVIO_GRATIS = 80;
let ultimoPedido = null; // null: todavía no se confirmó ningún pedido
let ultimaBusqueda; // undefined: la persona aún no escribió nada en el buscador

// [C1] redondeo a 2 decimales (Number.EPSILON evita que 1.005 se redondee para abajo)
const redondear = (monto) => Math.round((monto + Number.EPSILON) * 100) / 100;

// [C3] declaración de función normal
function formatearPrecio(monto) {
  // [C1] template literal
  return `${MONEDA} ${redondear(monto).toFixed(2)}`;
}

// [C1] el IGV ya viene incluido en los precios: aquí se separa la base del impuesto
const desglosarIgv = (total) => {
  const base = redondear(total / (1 + IGV));
  return { base, igv: redondear(total - base) };
};

// [C1] typeof para convertir lo que llega de un input o de localStorage
function aNumero(valor, porDefecto = 0) {
  const numero = typeof valor === "number" ? valor : Number.parseFloat(valor);
  return Number.isFinite(numero) ? numero : porDefecto;
}

// [C3] expresión de función
const textoUnidades = function (cantidad) {
  // [C1] comparación estricta y operador ternario
  return cantidad === 1 ? "1 producto" : `${cantidad} productos`;
};

// [C3] parámetros rest: suma cualquier cantidad de precios
const sumarPrecios = (...precios) => precios.reduce((total, precio) => total + precio, 0);

// [C3] el objeto arguments solo existe en funciones clásicas; las flechas no lo tienen
function promedio() {
  if (arguments.length === 0) return 0;
  let suma = 0;
  // [C2] for clásico
  for (let i = 0; i < arguments.length; i++) {
    suma += arguments[i];
  }
  return redondear(suma / arguments.length);
}

// [C3] valores por defecto en los parámetros
function calcularEnvio(subtotal, modalidad = "recojo", minimoGratis = MINIMO_ENVIO_GRATIS) {
  if (modalidad !== "delivery" || subtotal === 0) return 0;
  return subtotal >= minimoGratis ? 0 : ENVIO_DELIVERY;
}

// [C2] if / else if / else: descuento automático según el monto del pedido
function descuentoPorMonto(subtotal) {
  if (subtotal >= 150) {
    return { porcentaje: 8, texto: "8 % por pedidos desde S/ 150" };
  } else if (subtotal >= 100) {
    return { porcentaje: 5, texto: "5 % por pedidos desde S/ 100" };
  } else {
    return { porcentaje: 0, texto: "Desde S/ 100 tienes 5 % de descuento" };
  }
}

// [C3] orden superior: devuelve una función que recuerda el porcentaje (closure)
function crearDescuento(porcentaje) {
  return (monto) => redondear((monto * porcentaje) / 100);
}

// [C2] while: aplica varios cupones seguidos, cada uno sobre lo que va quedando
function aplicarCupones(monto, codigos, cupones) {
  let restante = monto;
  let i = 0;
  const aplicados = [];
  const rechazados = [];
  while (i < codigos.length && restante > 0) {
    const codigo = codigos[i];
    const cupon = cupones.get(codigo);
    // [C1] && evita leer cupon.minimo si el código no existe
    if (cupon && monto >= cupon.minimo && !aplicados.includes(codigo)) {
      const rebaja = cupon.tipo === "porcentaje" ? crearDescuento(cupon.valor)(restante) : Math.min(cupon.valor, restante);
      restante = redondear(restante - rebaja);
      aplicados.push(codigo);
    } else {
      rechazados.push(codigo);
    }
    i++;
  }
  return { descuento: redondear(monto - restante), aplicados, rechazados };
}

// [C3] recursiva: cuenta platos y bebidas aunque un combo tenga otros combos dentro
function contarUnidades(producto, cantidad = 1) {
  if (!producto.componentes) return cantidad; // caso base: plato o bebida
  return producto.componentes.reduce(
    (total, { producto: parte, cantidad: veces }) => total + contarUnidades(parte, veces * cantidad),
    0,
  );
}

// [C3] recursiva: suma una lista de montos sin usar bucles
function sumarRecursivo(montos) {
  if (montos.length === 0) return 0;
  const [primero, ...resto] = montos; // [C4] desestructuración con rest
  return redondear(primero + sumarRecursivo(resto));
}

// [C3] "función creciente" (Eloquent JavaScript, cap. 3).
// Al principio armaba el número de pedido con "000" + numero y recortaba el texto.
// Cuando la cuenta regresiva necesitó lo mismo con 2 dígitos ya lo estaba copiando,
// así que lo generalicé: recibe el número y el ancho, y sirve para los dos casos.
function rellenarCeros(numero, ancho) {
  let texto = String(numero);
  while (texto.length < ancho) {
    texto = `0${texto}`;
  }
  return texto;
}

// [C2] do...while: genera un número de pedido y lo vuelve a sacar si ya se usó
function generarNumeroPedido(usados) {
  let codigo;
  do {
    const numero = Math.floor(Math.random() * 9999) + 1; // [C1] operadores aritméticos
    codigo = `#${rellenarCeros(numero, 4)}`;
  } while (usados.includes(codigo)); // [C4] includes
  return codigo;
}

// segundos a "HH:MM:SS" para la cuenta regresiva
const formatearTiempo = (segundos) => {
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  const resto = segundos % 60; // [C1] módulo
  return [horas, minutos, resto].map((parte) => rellenarCeros(parte, 2)).join(":");
};

// texto en minúsculas y sin tildes, para que "limon" encuentre "Limonada"
const normalizar = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
