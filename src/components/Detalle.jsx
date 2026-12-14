import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import {
  CAPA_LETRA,
  CAT,
  ELEMENTOS,
  ESTADO,
  configBonita,
  estadoA,
  isotopo,
  num,
  sup,
  temp,
  valencia,
  vidaLarga,
} from "../lib/datos";
import { MODELOS } from "../lib/modelos";
import { oxidacionTexto } from "../data/oxidacion";
import { COLOR_ORBITAL, COLOR_SUBNIVEL, subniveles } from "../lib/orbitales";
import { TEXTOS } from "../data/textos";

const Atomo3D = lazy(() => import("./Atomo3D"));

const NOMBRE_ORBITAL = {
  s: ["s"],
  p: ["pz", "px", "py"],
  d: ["dz²", "dxz", "dyz", "dxy", "dx²−y²"],
  f: ["fz³", "fxz²", "fyz²", "fz(x²−y²)", "fxyz", "fx(x²−3y²)", "fy(3x²−y²)"],
};

const NUM_ORBITALES = { s: 1, p: 3, d: 5, f: 7 };

/** Números cuánticos del electrón diferencial (convención escolar: m de −l a +l, primero espín +½). */
function diferencial(e) {
  const t = subniveles(e.config).at(-1);
  const l = "spdf".indexOf(t.l);
  const orbitales = 2 * l + 1;
  const primeraVuelta = t.e <= orbitales;
  const m = -l + (primeraVuelta ? t.e - 1 : t.e - orbitales - 1);
  const signo = (v) => (v < 0 ? `−${-v}` : v > 0 ? `+${v}` : "0");
  return `n = ${t.n} · l = ${l} · m = ${signo(m)} · s = ${primeraVuelta ? "+½" : "−½"}`;
}

/** Cajas con flechas (regla de Hund) para los subniveles después del gas noble. */
function DiagramaOrbital({ e }) {
  const partes = e.configCorta.split(" ");
  const nucleoGas = partes[0].startsWith("[") ? partes.shift() : null;
  const subs = subniveles(partes.join(" "));
  const texto = subs
    .map((s) => `${s.id}: ${s.e} de ${NUM_ORBITALES[s.l] * 2} electrones`)
    .join(", ");
  return (
    <div className="diagrama" role="img" aria-label={`Diagrama de orbitales. ${nucleoGas ? `Núcleo de gas noble ${nucleoGas}. ` : ""}${texto}`}>
      {nucleoGas && <span className="gas">{nucleoGas}</span>}
      {subs.map((s) => {
        const n = NUM_ORBITALES[s.l];
        return (
          <div key={s.id} className="sub" style={{ "--s": COLOR_SUBNIVEL[s.l] }}>
            <div className="cajas">
              {Array.from({ length: n }, (_, m) => (
                <span key={m}>
                  {m < Math.min(s.e, n) ? "↑" : ""}
                  {m < s.e - n ? "↓" : ""}
                </span>
              ))}
            </div>
            <small>{s.id}</small>
          </div>
        );
      })}
    </div>
  );
}

function Dato({ nombre, children }) {
  return (
    <div className="dato">
      <dt>{nombre}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function Detalle({ e, onCerrar, onIr }) {
  const [modo, setModo] = useState("bohr");
  const [solo, setSolo] = useState(null);
  const [orbital, setOrbital] = useState(0);
  const [repetir, setRepetir] = useState(0);
  const contador = useRef();
  const alProgreso = useCallback((n, total) => {
    if (contador.current)
      contador.current.textContent = n < total ? `${n.toLocaleString("es-MX")} mediciones` : "";
  }, []);
  const cerrar = useRef();
  const cat = CAT[e.cat];
  const subs = subniveles(e.config);
  const anterior = ELEMENTOS[e.z - 2];
  const siguiente = ELEMENTOS[e.z];
  const textos = TEXTOS[e.z];
  const neutrones = e.A - e.z;

  useEffect(() => setSolo(null), [e.z]);
  useEffect(() => {
    cerrar.current?.focus();
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "");
  }, []);
  useEffect(() => {
    const tecla = (ev) => {
      if (ev.key === "Escape") onCerrar();
      if (ev.key === "ArrowLeft" && anterior) onIr(anterior);
      if (ev.key === "ArrowRight" && siguiente) onIr(siguiente);
    };
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, [anterior, siguiente, onCerrar, onIr]);

  const soloSub = solo && subs.find((s) => s.id === solo);
  const modelo = MODELOS.find((m) => m.id === modo);
  const val = valencia(e);

  return (
    <div className="detalle" role="dialog" aria-modal="true" aria-label={e.nombre} style={{ "--c": cat.color }}>
      <header className="detalle-barra">
        <button ref={cerrar} type="button" className="boton" onClick={onCerrar}>
          <span aria-hidden="true">←</span> Tabla
        </button>
        <nav className="vecinos" aria-label="Elemento anterior y siguiente">
          <button type="button" className="boton" disabled={!anterior} onClick={() => onIr(anterior)}>
            <span aria-hidden="true">‹</span> {anterior ? `${anterior.z} ${anterior.sim}` : "—"}
          </button>
          <button type="button" className="boton" disabled={!siguiente} onClick={() => onIr(siguiente)}>
            {siguiente ? `${siguiente.z} ${siguiente.sim}` : "—"} <span aria-hidden="true">›</span>
          </button>
        </nav>
      </header>

      <div className="detalle-cuerpo">
        <section className="visor" aria-label="Modelo del átomo en 3D">
          <div className="visor-lienzo">
            <Suspense fallback={<p className="cargando">Cargando átomo…</p>}>
              <Atomo3D
                el={e}
                modo={modo}
                solo={solo}
                orbital={orbital}
                color={cat.color}
                repetir={repetir}
                alProgreso={alProgreso}
              />
            </Suspense>
          </div>

          <div className="selector" role="group" aria-label="Modelo atómico">
            {MODELOS.map((m) => (
              <button key={m.id} type="button" aria-pressed={modo === m.id} onClick={() => setModo(m.id)}>
                {m.nombre} <small>{m.anio}</small>
              </button>
            ))}
          </div>

          {modo !== "dalton" && (
            <ul className="particulas">
              {modo === "thomson" ? (
                <li className="positiva">
                  Carga positiva <b>+{e.z}</b>
                </li>
              ) : (
                <>
                  <li className="proton">
                    Protones <b>{e.z}</b>
                  </li>
                  <li className="neutron">
                    Neutrones <b>{neutrones}</b>
                  </li>
                </>
              )}
              <li className="electron">
                Electrones <b>{e.z}</b>
              </li>
            </ul>
          )}

          <div className="visor-pie">
            {modo === "bohr" && (
              <>
                <p className="capas">
                  {e.capas.map((n, k) => (
                    <span key={k}>
                      {CAPA_LETRA[k]} <b>{n}</b>
                    </span>
                  ))}
                </p>
              </>
            )}
            {modo === "cuantico" && (
              <>
                <div className="subniveles" role="group" aria-label="Subniveles">
                  <button type="button" aria-pressed={!solo} onClick={() => setSolo(null)}>
                    Todos
                  </button>
                  {subs.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={solo === s.id}
                      style={{ "--s": COLOR_SUBNIVEL[s.l] }}
                      onClick={() => {
                        setSolo(solo === s.id ? null : s.id);
                        setOrbital(0);
                      }}
                    >
                      {s.id}
                      {sup(s.e)}
                    </button>
                  ))}
                </div>
                {soloSub ? (
                  <div className="subniveles orbitales" role="group" aria-label="Orbitales del subnivel">
                    {NOMBRE_ORBITAL[soloSub.l].map(
                      (nom, m) =>
                        m < soloSub.e && (
                          <button
                            key={nom}
                            type="button"
                            aria-pressed={orbital === m}
                            style={{ "--s": COLOR_ORBITAL[m] }}
                            onClick={() => setOrbital(m)}
                          >
                            {soloSub.n}
                            {nom}
                          </button>
                        )
                    )}
                    {soloSub.e > 1 && soloSub.l !== "s" && (
                      <button type="button" aria-pressed={orbital === null} onClick={() => setOrbital(null)}>
                        Juntos
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="leyenda-sub">
                    {["s", "p", "d", "f"]
                      .filter((l) => subs.some((s) => s.l === l))
                      .map((l) => (
                        <span key={l} style={{ "--s": COLOR_SUBNIVEL[l] }}>
                          orbitales {l}
                        </span>
                      ))}
                  </p>
                )}
              </>
            )}
            <p className="modelo-titulo">
              <b>{modelo.titulo}</b> · {modelo.nombre}, {modelo.anio}
            </p>
            {modo === "cuantico" && (
              <>
                <p className="nota clave">
                  <b>Los puntos no son electrones.</b> El {e.nombre.toLowerCase()} tiene {e.z}{" "}
                  {e.z === 1 ? "electrón" : "electrones"}; cada punto marca un lugar donde podría aparecer uno si lo
                  midieras. Donde hay más puntos, es más probable encontrarlo.
                </p>
                <p className="formar">
                  <button type="button" className="boton" onClick={() => setRepetir((n) => n + 1)}>
                    <span aria-hidden="true">▶</span> Ver cómo se forma la nube
                  </button>
                  <span ref={contador} className="contador" aria-live="off" />
                </p>
              </>
            )}
            {modo !== "cuantico" && <p className="nota">{modelo.explica}</p>}
            {modelo.falla && (
              <p className="nota falla">
                <b>Limitación:</b> {modelo.falla}
              </p>
            )}
            {modo === "cuantico" && (
              <p className="nota">
                Toca un subnivel para ver la forma de cada orbital. Las formas son reales; los tamaños no están a escala.
              </p>
            )}
          </div>
        </section>

        <section className="ficha">
          <div className="ficha-cabeza">
            <div className="ficha-simbolo">
              <span className="z">{e.z}</span>
              <span className="sim">{e.sim}</span>
            </div>
            <div>
              <h2>{e.nombre}</h2>
              <p className="ficha-cat">{cat.nombre}</p>
              <p className="ficha-masa">
                Masa atómica <b>{num(e.masa, 4)} u</b>
              </p>
            </div>
          </div>

          <dl className="datos">
            <Dato nombre="Estado a 25 °C">{ESTADO[estadoA(e, 298.15)].nombre}</Dato>
            <Dato nombre="Grupo · Periodo · Bloque">
              {e.grupo} · {e.periodo} · {e.bloque}
            </Dato>
            <Dato nombre="Punto de fusión">
              {e.sublima ? "Sublima" : e.fusion != null ? temp(e.fusion) : "Sin datos"}
            </Dato>
            <Dato nombre={e.sublima ? "Punto de sublimación" : "Punto de ebullición"}>
              {e.ebullicion != null ? temp(e.ebullicion) : "Sin datos"}
            </Dato>
            <Dato nombre="Densidad">{e.densidad != null ? `${num(e.densidad, 5)} g/cm³` : "Sin datos"}</Dato>
            <Dato nombre="Electronegatividad">{e.en != null ? num(e.en, 2) : "Sin datos"}</Dato>
            <Dato nombre="Radio atómico">{e.radio != null ? `${e.radio} pm` : "Sin datos"}</Dato>
            <Dato nombre="Energía de ionización">
              {e.ionizacion != null ? `${num(e.ionizacion, 1)} kJ/mol` : "Sin datos"}
            </Dato>
            <Dato nombre="Configuración electrónica">
              {configBonita(e.configCorta)} {e.configPredicha && <small>(predicha)</small>}
            </Dato>
            <Dato nombre="Electrones de valencia">{val ?? <small>Variable (bloque {e.bloque})</small>}</Dato>
            <Dato nombre="Estados de oxidación comunes">{oxidacionTexto(e.z)}</Dato>
            <Dato nombre="Electrón diferencial">{diferencial(e)}</Dato>
            <Dato nombre="Electrones por capa">{e.capas.join(" · ")}</Dato>
            <Dato nombre={e.vida ? "Isótopo más estable" : "Isótopo más abundante"}>
              {isotopo(e)} <small>({e.z} p⁺, {neutrones} n⁰)</small>
            </Dato>
            <Dato nombre="Vida media">{vidaLarga(e)}</Dato>
          </dl>

          <div className="bloque-diagrama">
            <h3>Diagrama de orbitales</h3>
            <DiagramaOrbital e={e} />
            <p className="nota">
              Cada caja es un orbital y cada flecha un electrón. Por la regla de Hund, los orbitales de un subnivel se
              ocupan primero de uno en uno.
            </p>
          </div>

          {textos && (
            <div className="textos">
              <article>
                <h3>Propiedades y usos</h3>
                <p>{textos.usos}</p>
              </article>
              <article>
                <h3>¿Dónde se encuentra?</h3>
                <p>{textos.naturaleza}</p>
              </article>
              <article>
                <h3>En el cuerpo humano</h3>
                <p>{textos.cuerpo}</p>
              </article>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
