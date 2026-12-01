// Carta de La Tesela. Primero van los platos y las bebidas, porque los combos se arman con ellos.

// [C7] Map de categorías: clave → nombre y texto para los filtros
const CATEGORIAS = new Map([
  ["platos", { nombre: "Platos", detalle: "A la brasa y a la parrilla" }],
  ["combos", { nombre: "Combos", detalle: "Para compartir y ahorrar" }],
  ["bebidas", { nombre: "Bebidas", detalle: "Bien heladas" }],
]);

const platos = [
  new Plato({
    id: "pollo-cuarto",
    nombre: "¼ de pollo a la brasa",
    precio: 18.9,
    acompanamiento: "papas fritas, ensalada fresca y cremas",
    imagen: "img/pollo-cuarto.webp",
    alt: "Pollo entero dorado girando en el asador sobre la parrilla",
    stock: 25,
    popularidad: 95,
    destacado: true,
  }),
  new Plato({
    id: "pollo-medio",
    nombre: "½ pollo a la brasa",
    precio: 32.4,
    envase: 1.5,
    acompanamiento: "papas fritas familiares y ensalada",
    imagen: "img/pollo-medio.webp",
    alt: "Pollo asado con la piel tostada sobre la rejilla de una parrilla",
    stock: 15,
    popularidad: 88,
  }),
  new Plato({
    id: "brochetas",
    nombre: "Brochetas de pollo y verduras",
    precio: 23.9,
    acompanamiento: "papas doradas y ají de la casa",
    imagen: "img/brochetas.webp",
    alt: "Brochetas de pollo con pimiento asándose en fila sobre la parrilla",
    stock: 3,
    popularidad: 70,
  }),
  new Plato({
    id: "lomo-saltado",
    nombre: "Lomo saltado",
    precio: 28.9,
    acompanamiento: "arroz blanco y papas fritas",
    imagen: "img/lomo-saltado.webp",
    alt: "Trozos de carne con salsa oscura servidos sobre papas fritas onduladas",
    stock: 12,
    popularidad: 92,
    destacado: true,
  }),
  new Plato({
    id: "bife-parrilla",
    nombre: "Bife a la parrilla",
    precio: 37.4,
    envase: 1.5,
    acompanamiento: "papas fritas y ensalada",
    imagen: "img/bife-parrilla.webp",
    alt: "Bife a la parrilla con champiñones, papas fritas y pimiento rojo",
    stock: 5,
    popularidad: 64,
  }),
  new Plato({
    id: "anticuchos",
    nombre: "Anticuchos de la casa",
    precio: 21.9,
    acompanamiento: "papa dorada, choclo y ají de la casa",
    imagen: "img/anticuchos.webp",
    alt: "Brochetas de carne asada con verduras a la parrilla y pocillos de salsas",
    stock: 0,
    popularidad: 81,
  }),
];

const bebidas = [
  new Bebida({
    id: "chicha-morada",
    nombre: "Chicha morada",
    precio: 9.4,
    volumen: "1 litro",
    imagen: "img/chicha-morada.webp",
    alt: "Vaso alto con chicha morada y hielo",
    stock: 30,
    popularidad: 85,
  }),
  new Bebida({
    id: "limonada",
    nombre: "Limonada",
    precio: 8.4,
    volumen: "1 litro",
    imagen: "img/limonada.webp",
    alt: "Vaso de limonada con rodajas de limón sobre una tabla de madera",
    stock: 30,
    popularidad: 74,
  }),
  new Bebida({
    id: "agua-con-gas",
    nombre: "Agua con gas y limón",
    precio: 4,
    volumen: "600 ml",
    imagen: "img/agua-con-gas.webp",
    alt: "Rodajas de limón flotando en agua con gas",
    stock: 40,
    popularidad: 41,
  }),
];

// [C4] spread y find para armar los combos con productos que ya existen
const buscarProducto = (id) => [...platos, ...bebidas].find((producto) => producto.id === id);

const comboBrasaDos = new Combo({
  id: "combo-brasa-dos",
  nombre: "Combo Brasa para dos",
  componentes: [
    { producto: buscarProducto("pollo-medio"), cantidad: 1 },
    { producto: buscarProducto("chicha-morada"), cantidad: 1 },
  ],
  descuento: 10,
  imagen: "img/combo-brasa-dos.webp",
  alt: "Pollo asado trozado con brócoli, tomate y puré de papas",
  stock: 12,
  popularidad: 90,
  destacado: true,
});

const comboParrillero = new Combo({
  id: "combo-parrillero",
  nombre: "Combo Parrillero",
  componentes: [
    { producto: buscarProducto("bife-parrilla"), cantidad: 1 },
    { producto: buscarProducto("brochetas"), cantidad: 1 },
    { producto: buscarProducto("limonada"), cantidad: 2 },
  ],
  descuento: 12,
  imagen: "img/combo-parrillero.webp",
  alt: "Tabla de madera con carnes a la parrilla, papas fritas, pan y aceitunas",
  stock: 8,
  popularidad: 78,
});

// [C3] combo anidado: el familiar trae dos combos Brasa para dos (lo recorre contarUnidades)
const comboFamiliar = new Combo({
  id: "combo-familiar",
  nombre: "Combo Familiar",
  componentes: [
    { producto: comboBrasaDos, cantidad: 2 },
    { producto: buscarProducto("pollo-cuarto"), cantidad: 1 },
    { producto: buscarProducto("agua-con-gas"), cantidad: 2 },
  ],
  descuento: 15,
  imagen: "img/combo-familiar.webp",
  alt: "Bandeja grande con carnes y brochetas a la parrilla y ensaladas",
  stock: 6,
  popularidad: 86,
  destacado: true,
});

// [C4] el catálogo completo es un array de objetos
const CATALOGO = [...platos, comboBrasaDos, comboParrillero, comboFamiliar, ...bebidas];

// cupones que se pueden encadenar: "TESELA10 BRASA5"
const CUPONES = new Map([
  ["TESELA10", { tipo: "porcentaje", valor: 10, minimo: 0, detalle: "10 % de descuento" }],
  ["BRASA5", { tipo: "monto", valor: 5, minimo: 60, detalle: "S/ 5 menos en pedidos desde S/ 60" }],
  ["PARRILLA15", { tipo: "porcentaje", valor: 15, minimo: 120, detalle: "15 % en pedidos desde S/ 120" }],
]);

// la oferta del día vence a medianoche
const OFERTA_DEL_DIA = { productoId: "combo-brasa-dos" };

const HORARIO = { abre: 12, cierra: 23 };
