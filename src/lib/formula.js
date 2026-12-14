import { ELEMENTOS } from "./datos";

const POR_SIM = Object.fromEntries(ELEMENTOS.map((e) => [e.sim, e]));
const SUB = "₀₁₂₃₄₅₆₇₈₉";

/** "Ca(OH)2" → "Ca(OH)₂" */
export const formulaBonita = (t) => t.replace(/(?<=[A-Za-z)\]])\d+/g, (d) => [...d].map((c) => SUB[c]).join(""));

/**
 * Analiza una fórmula química (con paréntesis e hidratos: CuSO4·5H2O) y devuelve su masa molar
 * y composición. Devuelve null si el texto está vacío y lanza Error con un mensaje para el usuario.
 */
export function analizarFormula(texto) {
  const limpio = texto.replace(/[₀-₉]/g, (d) => SUB.indexOf(d)).replace(/\s+/g, "");
  if (!limpio) return null;
  const total = new Map();
  const sumar = (mapa, sim, n) => mapa.set(sim, (mapa.get(sim) || 0) + n);

  for (const parte of limpio.split(/[·.*•]/)) {
    const [, coef, s] = /^(\d*)(.*)$/.exec(parte);
    if (!s) throw new Error("Falta una parte de la fórmula.");
    let i = 0;
    const numero = () => {
      const d = /^\d+/.exec(s.slice(i));
      if (!d) return 1;
      i += d[0].length;
      return +d[0];
    };
    const grupo = (cierre) => {
      const c = new Map();
      while (i < s.length) {
        const ch = s[i];
        if (ch === "(" || ch === "[") {
          i++;
          const interno = grupo(ch === "(" ? ")" : "]");
          const n = numero();
          for (const [k, v] of interno) sumar(c, k, v * n);
        } else if (ch === ")" || ch === "]") {
          if (ch !== cierre) throw new Error("Hay un paréntesis de cierre que no se abrió.");
          i++;
          return c;
        } else {
          const m = /^[A-Z][a-z]?/.exec(s.slice(i));
          if (!m) throw new Error(`No entiendo «${ch}». Los símbolos empiezan con mayúscula, por ejemplo NaCl.`);
          let sim = m[0];
          if (!POR_SIM[sim]) {
            if (POR_SIM[sim[0]]) sim = sim[0];
            else throw new Error(`«${sim}» no es un símbolo de la tabla periódica.`);
          }
          i += sim.length;
          sumar(c, sim, numero());
        }
      }
      if (cierre) throw new Error("Falta cerrar un paréntesis.");
      return c;
    };
    for (const [k, v] of grupo(null)) sumar(total, k, v * (coef ? +coef : 1));
  }

  const filas = [...total].filter(([, n]) => n > 0).map(([sim, n]) => ({ e: POR_SIM[sim], n, masa: n * POR_SIM[sim].masa }));
  if (!filas.length) return null;
  const masa = filas.reduce((a, f) => a + f.masa, 0);
  filas.forEach((f) => (f.porcentaje = (f.masa / masa) * 100));
  return { filas, masa };
}
