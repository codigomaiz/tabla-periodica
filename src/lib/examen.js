import { CAT, ELEMENTOS, configBonita, isotopo, valencia } from "./datos";

// Elementos que suelen aparecer en los exámenes de admisión.
const COMUNES = [...Array(20).keys()].map((i) => i + 1).concat([24, 25, 26, 27, 28, 29, 30, 33, 35, 36, 47, 50, 53, 54, 56, 78, 79, 80, 82, 92]);
const POOL = COMUNES.map((z) => ELEMENTOS[z - 1]);

const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
function mezclar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** Arma la pregunta mezclando la respuesta correcta con los distractores. */
function armar(pregunta, correcta, distractores, explicacion, elemento) {
  const opciones = mezclar([correcta, ...[...new Set(distractores)].filter((d) => d !== correcta).slice(0, 3)]);
  return { pregunta, opciones, correcta: opciones.indexOf(correcta), explicacion, elemento };
}
const otros = (e, n = 6, filtro = () => true) => mezclar(POOL.filter((x) => x !== e && filtro(x))).slice(0, n);
// Se dice "el elemento plata" para no depender del género del nombre (la plata, el oro).
const articulo = (e) => `elemento ${e.nombre.toLowerCase()} (${e.sim})`;
const el = (e) => `elemento ${e.nombre.toLowerCase()}`;

const GENERADORES = [
  function simbolo() {
    const e = azar(POOL);
    return armar(`¿Cuál es el símbolo del ${el(e)}?`, e.sim, otros(e).map((x) => x.sim), `El símbolo del ${el(e)} es ${e.sim}.`, e);
  },
  function nombre() {
    const e = azar(POOL);
    return armar(`¿A qué elemento corresponde el símbolo ${e.sim}?`, e.nombre, otros(e).map((x) => x.nombre), `${e.sim} es el símbolo del ${el(e)}.`, e);
  },
  function familia() {
    const familias = ["alcalino", "alcalinoterreo", "halogeno", "gasnoble", "transicion", "metaloide"];
    const e = azar(POOL.filter((x) => familias.includes(x.cat)));
    return armar(
      `¿A qué familia pertenece el ${articulo(e)}?`,
      CAT[e.cat].nombre,
      mezclar(familias.filter((f) => f !== e.cat)).map((f) => CAT[f].nombre),
      `El ${el(e)} está en el grupo ${e.grupo}: ${CAT[e.cat].nombre.toLowerCase()}.`,
      e
    );
  },
  function electronegatividad() {
    // cuatro elementos con electronegatividades bien separadas
    let grupo;
    do grupo = mezclar(POOL.filter((x) => x.en != null)).slice(0, 4).sort((a, b) => b.en - a.en);
    while (grupo[0].en - grupo[1].en < 0.25);
    return armar(
      "¿Cuál de estos elementos es el más electronegativo?",
      grupo[0].nombre,
      grupo.slice(1).map((x) => x.nombre),
      `La electronegatividad aumenta hacia la derecha y hacia arriba en la tabla. ${grupo.map((x) => `${x.sim}: ${x.en}`).join(", ")}.`,
      grupo[0]
    );
  },
  function radio() {
    let grupo;
    do grupo = mezclar(POOL.filter((x) => x.radio != null)).slice(0, 4).sort((a, b) => b.radio - a.radio);
    while (grupo[0].radio - grupo[1].radio < 20);
    return armar(
      "¿Cuál de estos elementos tiene el mayor radio atómico?",
      grupo[0].nombre,
      grupo.slice(1).map((x) => x.nombre),
      `El radio atómico aumenta hacia abajo y hacia la izquierda en la tabla. ${grupo.map((x) => `${x.sim}: ${x.radio} pm`).join(", ")}.`,
      grupo[0]
    );
  },
  function electronesValencia() {
    const e = azar(POOL.filter((x) => valencia(x) != null));
    const v = valencia(e);
    return armar(
      `¿Cuántos electrones de valencia tiene el ${articulo(e)}?`,
      String(v),
      mezclar([1, 2, 3, 4, 5, 6, 7, 8]).map(String),
      `El ${el(e)} está en el grupo ${e.grupo} y su configuración es ${configBonita(e.configCorta)}: tiene ${v} en su capa externa.`,
      e
    );
  },
  function configuracion() {
    const e = azar(POOL.filter((x) => x.z <= 36 && x.z > 2));
    const vecinos = [-2, -1, 1, 2, 3].map((d) => ELEMENTOS[e.z - 1 + d]).filter(Boolean);
    return armar(
      `¿Cuál es la configuración electrónica del ${el(e)} (Z = ${e.z})?`,
      configBonita(e.configCorta),
      mezclar(vecinos).map((x) => configBonita(x.configCorta)),
      `Con ${e.z} electrones, la configuración es ${configBonita(e.configCorta)}.`,
      e
    );
  },
  function neutrones() {
    const e = azar(POOL.filter((x) => x.z > 1));
    const n = e.A - e.z;
    return armar(
      `¿Cuántos neutrones tiene un átomo de ${isotopo(e)} (Z = ${e.z})?`,
      String(n),
      [e.A, e.z, n + 1, n - 1, e.A + e.z].filter((x) => x !== n).map(String),
      `Neutrones = número de masa − número atómico = ${e.A} − ${e.z} = ${n}.`,
      e
    );
  },
  function periodo() {
    const e = azar(POOL.filter((x) => x.z > 2));
    return armar(
      `¿En qué periodo de la tabla está el ${articulo(e)}, de configuración ${configBonita(e.configCorta)}?`,
      String(e.periodo),
      mezclar([1, 2, 3, 4, 5, 6, 7]).map(String),
      `El periodo coincide con el nivel de energía más alto ocupado: ${e.periodo}.`,
      e
    );
  },
];

// Preguntas fijas de modelos atómicos y números cuánticos (temario de estructura atómica).
const TEORIA = [
  ["¿Qué modelo describe al átomo como una esfera de carga positiva con los electrones incrustados?", "Thomson", ["Dalton", "Rutherford", "Bohr"], "Es el modelo del pudín con pasas de Thomson (1904)."],
  ["¿Qué modelo considera al átomo una esfera maciza e indivisible?", "Dalton", ["Thomson", "Rutherford", "Bohr"], "Dalton (1803) no contemplaba partículas subatómicas."],
  ["El experimento de la lámina de oro llevó a Rutherford a proponer la existencia de…", "el núcleo atómico", ["el electrón", "los orbitales", "los niveles de energía"], "Algunas partículas alfa rebotaban: la masa y la carga positiva están concentradas en un núcleo diminuto."],
  ["¿Quién propuso que los electrones giran en órbitas con niveles de energía fijos?", "Bohr", ["Rutherford", "Thomson", "Schrödinger"], "Bohr (1913) cuantizó la energía de las órbitas para explicar el espectro del hidrógeno."],
  ["En el modelo cuántico, un orbital es…", "la región donde es más probable encontrar un electrón", ["la trayectoria circular de un electrón", "una capa con energía fija", "el núcleo del átomo"], "En el modelo cuántico no hay trayectorias, solo probabilidad de encontrar al electrón."],
  ["¿Cuántos electrones caben como máximo en un orbital?", "2", ["1", "6", "8"], "Por el principio de exclusión de Pauli: dos electrones con espines opuestos."],
  ["¿Qué número cuántico indica el nivel de energía del electrón?", "n (principal)", ["l (secundario)", "m (magnético)", "s (espín)"], "El número cuántico principal n indica el nivel; l la forma del orbital, m su orientación y s el giro."],
  ["¿Cuántos orbitales tiene un subnivel p?", "3", ["1", "5", "7"], "s tiene 1 orbital, p tiene 3, d tiene 5 y f tiene 7."],
  ["¿Cuántos electrones caben como máximo en un subnivel d?", "10", ["2", "6", "14"], "Un subnivel d tiene 5 orbitales con 2 electrones cada uno."],
  ["La regla de Hund establece que los electrones de un mismo subnivel…", "ocupan primero orbitales distintos antes de aparearse", ["se aparean en cuanto pueden", "llenan primero el nivel más alto", "tienen los mismos cuatro números cuánticos"], "Es el principio de máxima multiplicidad: primero un electrón por orbital, con el mismo espín."],
  ["¿Qué partícula subatómica determina el número atómico de un elemento?", "El protón", ["El neutrón", "El electrón", "El fotón"], "El número atómico Z es la cantidad de protones en el núcleo."],
  ["Dos isótopos de un mismo elemento se diferencian en su número de…", "neutrones", ["protones", "electrones", "orbitales"], "Tienen el mismo número atómico pero distinta masa."],
];

/** Una ronda: 3 preguntas de teoría y 7 generadas a partir de la tabla. */
export function nuevaRonda() {
  const teoria = mezclar(TEORIA).slice(0, 3).map(([p, c, d, x]) => armar(p, c, d, x));
  const datos = mezclar(GENERADORES).slice(0, 7).map((g) => g());
  return mezclar([...teoria, ...datos]);
}
