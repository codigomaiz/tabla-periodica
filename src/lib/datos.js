import ELEMENTOS from "../data/elementos.json";

export { ELEMENTOS };
export const POR_SIMBOLO = Object.fromEntries(ELEMENTOS.map((e) => [e.sim.toLowerCase(), e]));

export const CATEGORIAS = [
  { id: "alcalino", nombre: "Metales alcalinos", color: "#f87171" },
  { id: "alcalinoterreo", nombre: "Alcalinotérreos", color: "#fb923c" },
  { id: "transicion", nombre: "Metales de transición", color: "#fbbf24" },
  { id: "postransicion", nombre: "Otros metales", color: "#a3e635" },
  { id: "metaloide", nombre: "Metaloides", color: "#34d399" },
  { id: "nometal", nombre: "No metales", color: "#22d3ee" },
  { id: "halogeno", nombre: "Halógenos", color: "#60a5fa" },
  { id: "gasnoble", nombre: "Gases nobles", color: "#a78bfa" },
  { id: "lantanido", nombre: "Lantánidos", color: "#f472b6" },
  { id: "actinido", nombre: "Actínidos", color: "#d6a77a" },
  { id: "desconocido", nombre: "Propiedades desconocidas", color: "#94a3b8" },
];
export const CAT = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c]));

export const ESTADOS = [
  { id: "solido", nombre: "Sólido", color: "#94a3b8" },
  { id: "liquido", nombre: "Líquido", color: "#38bdf8" },
  { id: "gas", nombre: "Gas", color: "#fbbf24" },
  { id: "desconocido", nombre: "Sin datos", color: "#475569" },
];
export const ESTADO = Object.fromEntries(ESTADOS.map((c) => [c.id, c]));

/** Estado físico a la temperatura T (kelvin, 1 atm). */
export function estadoA(e, T) {
  if (e.sublima) return T < e.ebullicion ? "solido" : "gas";
  if (e.fusion != null && T < e.fusion) return "solido";
  if (e.ebullicion != null && T >= e.ebullicion) return "gas";
  if (e.fusion != null) return "liquido";
  return "desconocido";
}

export const VISTAS = [
  { id: "familia", nombre: "Familias" },
  { id: "estado", nombre: "Estado físico" },
  { id: "en", nombre: "Electronegatividad", unidad: "escala de Pauling", dec: 2 },
  { id: "radio", nombre: "Radio atómico", unidad: "pm", dec: 0 },
  { id: "ionizacion", nombre: "Energía de ionización", corto: "Ionización", unidad: "kJ/mol", dec: 0 },
  { id: "masa", nombre: "Masa atómica", unidad: "u", dec: 2 },
  { id: "densidad", nombre: "Densidad", unidad: "g/cm³", dec: 2, log: true },
  { id: "fusion", nombre: "Punto de fusión", corto: "Fusión", unidad: "K", dec: 0 },
  { id: "ebullicion", nombre: "Punto de ebullición", corto: "Ebullición", unidad: "K", dec: 0 },
  { id: "vida", nombre: "Vida media", log: true },
];

const RAMPA = ["#2b2166", "#3f4aa8", "#2c80ad", "#27ab8e", "#8ad24c", "#f6e63c"].map(hex);
function hex(h) {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}
export function rampa(t) {
  const x = Math.min(0.9999, Math.max(0, t)) * (RAMPA.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const c = RAMPA[i].map((a, k) => Math.round(a + (RAMPA[i + 1][k] - a) * f));
  return `rgb(${c.join(",")})`;
}
export const RAMPA_CSS = `linear-gradient(90deg, ${[0, 0.2, 0.4, 0.6, 0.8, 1].map(rampa).join(",")})`;

/** Valor numérico de un elemento para una vista de mapa de calor. */
export function valorDe(e, vista) {
  const v = vista.id === "vida" ? e.vidaSeg : e[vista.id];
  return v == null ? null : v;
}
export function escala(vista) {
  const vals = ELEMENTOS.map((e) => valorDe(e, vista)).filter((v) => v != null);
  const f = vista.log ? Math.log10 : (v) => v;
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  return { min, max, t: (v) => (f(v) - f(min)) / (f(max) - f(min)) };
}

// ---------- formato ----------
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻" };
export const sup = (n) => String(n).replace(/[0-9-]/g, (d) => SUP[d]);
export const num = (v, dec = 2) =>
  v.toLocaleString("es-MX", { maximumFractionDigits: dec, minimumFractionDigits: 0 });
export const configBonita = (c) => c.replace(/([spdf])(\d+)/g, (_, l, n) => l + sup(n));
export const temp = (k) => `${num(k, 1)} K (${num(k - 273.15, 0)} °C)`;

const UNIDAD = { a: "años", d: "días", h: "horas", min: "minutos", s: "segundos", ms: "milisegundos" };
function cientifica(v) {
  const exp = Math.floor(Math.log10(v));
  const m = v / 10 ** exp;
  return `${num(m, 2)} × 10${sup(exp)}`;
}
export function vidaLarga(e) {
  if (!e.vida) return "Estable";
  const [v, u] = e.vida;
  const txt = v >= 1e5 ? cientifica(v) : num(v, 2);
  return `${e.z >= 103 ? "≈ " : ""}${txt} ${UNIDAD[u]}`;
}
export function vidaCorta(e) {
  if (!e.vida) return "estable";
  const [v, u] = e.vida;
  return v >= 1e4 ? `10${sup(Math.round(Math.log10(v)))} ${u}` : `${num(v, 1)} ${u}`;
}
export const isotopo = (e) => `${sup(e.A)}${e.sim}`;

export const normalizar = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
export function coincide(e, q) {
  if (!q) return true;
  if (/^\d+$/.test(q)) return String(e.z) === q;
  return normalizar(e.nombre).includes(q) || e.sim.toLowerCase() === q || (q.length > 1 && e.sim.toLowerCase().startsWith(q));
}

export const CAPA_LETRA = ["K", "L", "M", "N", "O", "P", "Q"];

/** Electrones de valencia (solo elementos representativos, bloques s y p). */
export function valencia(e) {
  if (e.z === 2) return 2;
  if (e.bloque === "s") return e.grupo;
  if (e.bloque === "p") return e.grupo - 10;
  return null;
}
