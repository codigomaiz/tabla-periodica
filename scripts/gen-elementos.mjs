// Genera src/data/elementos.json a partir de PeriodicTableJSON (Bowserinator, CC BY-SA 3.0).
// Uso: node scripts/gen-elementos.mjs <ruta a PeriodicTableJSON.json>
import { readFileSync, writeFileSync } from "node:fs";

const src = JSON.parse(readFileSync(process.argv[2], "utf8")).elements;

const NOMBRES = `Hidrógeno Helio Litio Berilio Boro Carbono Nitrógeno Oxígeno Flúor Neón Sodio Magnesio Aluminio Silicio Fósforo Azufre Cloro Argón Potasio Calcio Escandio Titanio Vanadio Cromo Manganeso Hierro Cobalto Níquel Cobre Zinc Galio Germanio Arsénico Selenio Bromo Kriptón Rubidio Estroncio Itrio Circonio Niobio Molibdeno Tecnecio Rutenio Rodio Paladio Plata Cadmio Indio Estaño Antimonio Telurio Yodo Xenón Cesio Bario Lantano Cerio Praseodimio Neodimio Prometio Samario Europio Gadolinio Terbio Disprosio Holmio Erbio Tulio Iterbio Lutecio Hafnio Tantalio Wolframio Renio Osmio Iridio Platino Oro Mercurio Talio Plomo Bismuto Polonio Astato Radón Francio Radio Actinio Torio Protactinio Uranio Neptunio Plutonio Americio Curio Berkelio Californio Einstenio Fermio Mendelevio Nobelio Lawrencio Rutherfordio Dubnio Seaborgio Bohrio Hasio Meitnerio Darmstatio Roentgenio Copernicio Nihonio Flerovio Moscovio Livermorio Teneso Oganesón`.split(
  " "
);

// Isótopo más abundante (o más estable si es radiactivo): número másico A.
const A = [
  1, 4, 7, 9, 11, 12, 14, 16, 19, 20, 23, 24, 27, 28, 31, 32, 35, 40, 39, 40, 45, 48, 51, 52, 55, 56, 59, 58, 63, 64,
  69, 74, 75, 80, 79, 84, 85, 88, 89, 90, 93, 98, 98, 102, 103, 106, 107, 114, 115, 120, 121, 130, 127, 132, 133, 138,
  139, 140, 141, 142, 145, 152, 153, 158, 159, 164, 165, 166, 169, 174, 175, 180, 181, 184, 187, 192, 193, 195, 197,
  202, 205, 208, 209, 209, 210, 222, 223, 226, 227, 232, 231, 238, 237, 244, 243, 247, 247, 251, 252, 257, 258, 259,
  266, 267, 268, 269, 270, 269, 278, 281, 282, 285, 286, 289, 290, 293, 294, 294,
];

// Vida media del isótopo anterior: [valor, unidad]. Unidades: a (años), d, h, min, s, ms.
// Sin entrada = estable. Los valores de los superpesados (Z ≥ 103) son aproximados.
const VIDA = {
  43: [4.2e6, "a"], 49: [4.4e14, "a"], 52: [7.9e20, "a"], 61: [17.7, "a"], 75: [4.1e10, "a"],
  83: [2.0e19, "a"], 84: [125, "a"], 85: [8.1, "h"], 86: [3.82, "d"], 87: [22, "min"], 88: [1600, "a"],
  89: [21.8, "a"], 90: [1.4e10, "a"], 91: [32760, "a"], 92: [4.47e9, "a"], 93: [2.14e6, "a"],
  94: [8.0e7, "a"], 95: [7370, "a"], 96: [1.56e7, "a"], 97: [1380, "a"], 98: [898, "a"],
  99: [472, "d"], 100: [100.5, "d"], 101: [51.5, "d"], 102: [58, "min"], 103: [11, "h"],
  104: [1.3, "h"], 105: [28, "h"], 106: [14, "min"], 107: [61, "s"], 108: [16, "s"], 109: [4.5, "s"],
  110: [12.7, "s"], 111: [100, "s"], 112: [28, "s"], 113: [9.5, "s"], 114: [1.9, "s"], 115: [0.65, "s"],
  116: [57, "ms"], 117: [51, "ms"], 118: [0.7, "ms"],
};
const SEG = { a: 31557600, d: 86400, h: 3600, min: 60, s: 1, ms: 0.001 };

const CAT = {
  "alkali metal": "alcalino",
  "alkaline earth metal": "alcalinoterreo",
  "transition metal": "transicion",
  "post-transition metal": "postransicion",
  metalloid: "metaloide",
  "diatomic nonmetal": "nometal",
  "polyatomic nonmetal": "nometal",
  "noble gas": "gasnoble",
  lanthanide: "lantanido",
  actinide: "actinido",
};
const FASE = { Solid: "solido", Liquid: "liquido", Gas: "gas" };

// Correcciones puntuales (K, a 1 atm). sub = sublima (pasa de sólido a gas).
const FIX = {
  6: { melt: null, boil: 3915, sub: true },
  15: { boil: 553.7 },
  33: { melt: null, boil: 887, sub: true },
};

function descubridor(s) {
  if (!s) return null;
  if (/BC|Ancient|before|Middle East|unknown|Prehistoric/i.test(s)) return "Conocido desde la antigüedad";
  return s.replace(/ and /g, " y ").replace(/&/g, "y");
}

const out = src
  .filter((e) => e.number <= 118)
  .map((e) => {
    const z = e.number;
    let cat = CAT[e.category] || "desconocido";
    if ([9, 17, 35, 53, 85].includes(z)) cat = "halogeno";
    const f = FIX[z] || {};
    const r = e.atomic_radii || {};
    const vida = VIDA[z] || null;
    return {
      z,
      sim: e.symbol,
      nombre: NOMBRES[z - 1],
      masa: e.atomic_mass,
      cat,
      grupo: e.group,
      periodo: e.period,
      bloque: e.block,
      x: e.xpos,
      y: e.ypos,
      capas: e.shells,
      config: e.electron_configuration,
      configCorta: e.electron_configuration_semantic.replace("*", ""),
      configPredicha: e.electron_configuration_semantic.startsWith("*"),
      fase: FASE[e.phase],
      fusion: "melt" in f ? f.melt : e.melt,
      ebullicion: "boil" in f ? f.boil : e.boil,
      sublima: !!f.sub,
      densidad: e.density_g_cm3 ?? e.density ?? null,
      en: e.electronegativity_pauling,
      ionizacion: e.ionization_energies?.[0] ?? null,
      radio: r.empirical?.[0] ?? r.calculated?.[0] ?? null,
      descubridor: descubridor(e.discovered_by),
      A: A[z - 1],
      vida, // null = estable
      vidaSeg: vida ? vida[0] * SEG[vida[1]] : null,
    };
  });

if (out.length !== 118 || A.length !== 118 || NOMBRES.length !== 118) throw new Error("conteo incorrecto");
writeFileSync(new URL("../src/data/elementos.json", import.meta.url), JSON.stringify(out));
console.log("ok", out.length);
