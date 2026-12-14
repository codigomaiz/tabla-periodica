// Evolución histórica de los modelos atómicos.
export const MODELOS = [
  {
    id: "dalton",
    nombre: "Dalton",
    anio: 1803,
    titulo: "Esfera sólida",
    explica:
      "El átomo es una esfera maciza e indivisible, y los átomos de un mismo elemento son iguales entre sí. Explicó la conservación de la masa y las proporciones definidas en los compuestos.",
    falla: "No contempla partículas con carga: no puede explicar la electricidad ni los electrones.",
  },
  {
    id: "thomson",
    nombre: "Thomson",
    anio: 1904,
    titulo: "Pudín con pasas",
    explica:
      "Tras descubrir el electrón, Thomson propuso una esfera de carga positiva con los electrones incrustados, de modo que el átomo es neutro. Fue el primer modelo con partículas subatómicas.",
    falla: "No explica por qué algunas partículas alfa rebotan al atravesar una lámina de oro.",
  },
  {
    id: "rutherford",
    nombre: "Rutherford",
    anio: 1911,
    titulo: "Modelo nuclear o planetario",
    explica:
      "Casi toda la masa y toda la carga positiva están en un núcleo diminuto; los electrones giran a su alrededor y el átomo es casi todo espacio vacío. Aquí las órbitas pueden tener cualquier radio.",
    falla:
      "Un electrón que gira debería perder energía y caer al núcleo, y el modelo no explica los espectros de líneas. El neutrón se descubrió hasta 1932.",
  },
  {
    id: "bohr",
    nombre: "Bohr",
    anio: 1913,
    titulo: "Niveles de energía",
    explica:
      "Los electrones solo ocupan órbitas de energía fija (capas K, L, M…) y emiten o absorben luz al saltar entre ellas. Explica el espectro del hidrógeno y sirve para contar los electrones de la capa externa, en amarillo.",
    falla: "Solo es exacto para el hidrógeno: no predice los espectros de átomos con muchos electrones ni la forma de las moléculas.",
  },
  {
    id: "cuantico",
    nombre: "Cuántico",
    anio: 1926,
    titulo: "Nube electrónica (Schrödinger)",
    explica:
      "No hay órbitas: de un electrón solo se puede saber qué tan probable es encontrarlo en cada lugar. Esa región de probabilidad es el orbital. Es el modelo vigente y el que explica la configuración electrónica y el enlace químico.",
    falla: null,
  },
];
