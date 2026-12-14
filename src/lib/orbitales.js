// Geometría compartida por los dos modelos del átomo.
// Modelo de Bohr: capas circulares de radio radioCapa(n).
// Modelo cuántico: nube de puntos muestreada de |Y_lm|² (forma angular real de cada orbital)
// con una distribución radial tipo gamma centrada en la capa n. Los tamaños no están a escala.

export const R0 = 1.5;
export const DR = 0.8;
export const radioCapa = (n) => R0 + (n - 1) * DR;

export const COLOR_SUBNIVEL = { s: "#7dd3fc", p: "#f472b6", d: "#fbbf24", f: "#a3e635" };
export const COLOR_ORBITAL = ["#7dd3fc", "#f472b6", "#fbbf24", "#a3e635", "#c084fc", "#fb923c", "#34d399"];

// Armónicos esféricos reales (sin normalizar) sobre un vector unitario (x, y, z).
const ANGULAR = {
  s: [() => 1],
  p: [(x, y, z) => z, (x) => x, (x, y) => y],
  d: [
    (x, y, z) => 3 * z * z - 1,
    (x, y, z) => x * z,
    (x, y, z) => y * z,
    (x, y) => x * y,
    (x, y) => x * x - y * y,
  ],
  f: [
    (x, y, z) => z * (5 * z * z - 3),
    (x, y, z) => x * (5 * z * z - 1),
    (x, y, z) => y * (5 * z * z - 1),
    (x, y, z) => z * (x * x - y * y),
    (x, y, z) => x * y * z,
    (x, y) => x * (x * x - 3 * y * y),
    (x, y) => y * (3 * x * x - y * y),
  ],
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function direccion(r) {
  const z = 2 * r() - 1;
  const a = 2 * Math.PI * r();
  const s = Math.sqrt(1 - z * z);
  return [s * Math.cos(a), s * Math.sin(a), z];
}

// Máximo de f² para el muestreo por rechazo.
const MAXIMO = {};
{
  const r = rng(7);
  for (const l in ANGULAR) {
    MAXIMO[l] = ANGULAR[l].map((f) => {
      let m = 0;
      for (let i = 0; i < 4000; i++) {
        const v = f(...direccion(r)) ** 2;
        if (v > m) m = v;
      }
      return m * 1.05;
    });
  }
}

/** "1s2 2s2 2p6" → [{ id: "1s", n: 1, l: "s", e: 2 }, …] */
export function subniveles(config) {
  return config.split(" ").map((t) => {
    const m = /^(\d)([spdf])(\d+)$/.exec(t);
    return { id: m[1] + m[2], n: +m[1], l: m[2], e: +m[3] };
  });
}

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/**
 * Nube electrónica. `solo` = id de un subnivel para aislarlo (cada orbital con su color).
 * Devuelve arreglos listos para BufferGeometry.
 */
export function nubeElectronica(config, solo = null, orbital = null, presupuesto = 120000) {
  const subs = subniveles(config).filter((s) => !solo || s.id === solo);
  // Regla de Hund: primero un electrón por orbital, después se aparean.
  const ocupacionDe = (s, m) => {
    if (solo && orbital != null && m !== orbital) return 0;
    const n = ANGULAR[s.l].length;
    return (m < Math.min(s.e, n) ? 1 : 0) + (m < s.e - n ? 1 : 0);
  };
  const electrones = subs.reduce((a, s) => a + ANGULAR[s.l].reduce((b, _, m) => b + ocupacionDe(s, m), 0), 0);
  const porElectron = Math.floor(Math.min(solo ? 20000 : 8000, presupuesto / electrones));
  const total = electrones * porElectron;
  const pos = new Float32Array(total * 3);
  const anillo = new Float32Array(total * 3);
  const color = new Float32Array(total * 3);
  const azar = new Float32Array(total);
  const r = rng(electrones * 131 + (solo ? 17 : 0) + (orbital ?? 9) * 7);
  let i = 0;

  for (const s of subs) {
    const orbitales = ANGULAR[s.l];
    const k = 4 * s.n + 8; // forma de la gamma radial (más alto = capa más definida)
    const theta = (radioCapa(s.n) * 0.8) / (k - 1); // moda un poco dentro del radio de la capa
    orbitales.forEach((f, m) => {
      const ocupacion = ocupacionDe(s, m);
      const c = rgb(solo ? COLOR_ORBITAL[m] : COLOR_SUBNIVEL[s.l]);
      const max = MAXIMO[s.l][m];
      for (let p = 0; p < ocupacion * porElectron; p++) {
        let d;
        do d = direccion(r);
        while (r() * max > f(...d) ** 2);
        let prod = 1;
        for (let j = 0; j < k; j++) prod *= 1 - r();
        const rad = -theta * Math.log(prod);
        // z matemático → eje vertical (y) de la escena
        pos[i * 3] = d[0] * rad;
        pos[i * 3 + 1] = d[2] * rad;
        pos[i * 3 + 2] = d[1] * rad;
        const a = 2 * Math.PI * r();
        const R = radioCapa(s.n);
        anillo[i * 3] = R * Math.cos(a);
        anillo[i * 3 + 1] = 0;
        anillo[i * 3 + 2] = R * Math.sin(a);
        color.set(c, i * 3);
        azar[i] = r();
        i++;
      }
    });
  }
  return { pos, anillo, color, azar, total };
}

/** Posiciones de los nucleones dentro de una esfera (secuencia de baja discrepancia). */
export function nucleo(z, n) {
  const total = z + n;
  const tam = 0.13;
  const R = total === 1 ? 0 : tam * Math.cbrt(total) * 0.95;
  const r = rng(z * 977 + n);
  // exactamente z protones, repartidos al azar
  const esProton = Array.from({ length: total }, (_, i) => i < z);
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [esProton[i], esProton[j]] = [esProton[j], esProton[i]];
  }
  const puntos = [];
  for (let i = 0; i < total; i++) {
    const u = (0.5 + i * 0.8191725134) % 1;
    const v = (0.5 + i * 0.6710436067) % 1;
    const w = (0.5 + i * 0.5497004779) % 1;
    const rad = R * Math.cbrt(u);
    const cz = 1 - 2 * v;
    const s = Math.sqrt(1 - cz * cz);
    const a = 2 * Math.PI * w;
    puntos.push({ x: rad * s * Math.cos(a), y: rad * cz, z: rad * s * Math.sin(a), proton: esProton[i] });
  }
  return { puntos, tam, R: R + tam };
}
