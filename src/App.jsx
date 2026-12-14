import { useCallback, useEffect, useMemo, useState } from "react";
import Tabla from "./components/Tabla";
import Detalle from "./components/Detalle";
import MasaMolar from "./components/MasaMolar";
import Examen from "./components/Examen";
import Texto from "./components/Texto";
import { ACERCA, PRIVACIDAD } from "./data/legales";
import { PAGINAS } from "./lib/paginas";
import logo from "./assets/consigue-tu-lugar.svg";
import { rutaDe, slug } from "./lib/slug";
import {
  CAT,
  CATEGORIAS,
  ELEMENTOS,
  ESTADO,
  ESTADOS,
  POR_SIMBOLO,
  RAMPA_CSS,
  VISTAS,
  coincide,
  escala,
  estadoA,
  normalizar,
  num,
  rampa,
  valorDe,
  vidaCorta,
} from "./lib/datos";

const POR_SLUG = Object.fromEntries(ELEMENTOS.map((e) => [slug(e.nombre), e]));
const TITULO = "Tabla Periódica interactiva con átomos en 3D";
const sinBarra = (c) => (c.length > 1 ? c.replace(/\/$/, "") : c);

/** Elemento abierto según la ruta /elemento/hierro. */
function elementoDe(camino) {
  const m = /^\/elemento\/([^/]+)$/.exec(decodeURIComponent(camino));
  return (m && POR_SLUG[m[1]]) || null;
}
/** Ruta inicial; convierte los enlaces antiguos (#Fe) a la ruta nueva. */
function caminoInicial() {
  const viejo = POR_SIMBOLO[decodeURIComponent(location.hash.slice(1)).toLowerCase()];
  if (viejo) history.replaceState(null, "", rutaDe(viejo));
  return sinBarra(location.pathname);
}

const TEMPERATURAS = [
  { k: 77, nombre: "Nitrógeno líquido" },
  { k: 298, nombre: "Ambiente" },
  { k: 373, nombre: "Agua hirviendo" },
  { k: 1811, nombre: "Hierro fundido" },
  { k: 5772, nombre: "Superficie del Sol" },
];

export default function App() {
  const [vistaId, setVistaId] = useState("familia");
  const [filtro, setFiltro] = useState(null);
  const [T, setT] = useState(298);
  const [busqueda, setBusqueda] = useState("");
  const [previaZ, setPreviaZ] = useState(1);
  const [camino, setCamino] = useState(caminoInicial);
  const sel = elementoDe(camino);
  const pagina = PAGINAS[camino];

  const vista = VISTAS.find((v) => v.id === vistaId);
  const q = normalizar(busqueda);

  useEffect(() => {
    const alCambiar = () => setCamino(sinBarra(location.pathname));
    addEventListener("popstate", alCambiar);
    return () => removeEventListener("popstate", alCambiar);
  }, []);
  useEffect(() => {
    document.title = sel
      ? `${sel.nombre} (${sel.sim}) · Tabla Periódica`
      : pagina
        ? `${pagina.titulo} · Tabla Periódica`
        : TITULO;
  }, [sel, pagina]);
  useEffect(() => {
    scrollTo(0, 0);
  }, [pagina]);

  const navegar = useCallback((a, reemplazar) => {
    history[reemplazar ? "replaceState" : "pushState"](null, "", a);
    setCamino(a);
  }, []);
  const abrir = useCallback((e) => navegar(rutaDe(e)), [navegar]);
  const ir = useCallback((e) => navegar(rutaDe(e), true), [navegar]);
  const cerrar = useCallback(() => navegar("/"), [navegar]);
  /** Atributos para un enlace interno: URL real, pero sin recargar la página. */
  const enlace = useCallback(
    (a) => ({
      href: a,
      onClick: (ev) => {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
        ev.preventDefault();
        navegar(a);
      },
    }),
    [navegar]
  );
  const cambiarVista = (id) => {
    setVistaId(id);
    setFiltro(null);
  };

  const esc = useMemo(() => (vista.unidad || vista.log ? escala(vista) : null), [vista]);

  const { presentacion, conteo } = useMemo(() => {
    const p = {};
    const conteo = {};
    for (const e of ELEMENTOS) {
      const busca = !coincide(e, q);
      if (vista.id === "familia") {
        p[e.z] = { clase: "tinte", color: CAT[e.cat].color, tenue: busca || (filtro && filtro !== e.cat) };
      } else if (vista.id === "estado") {
        const s = estadoA(e, T);
        conteo[s] = (conteo[s] || 0) + 1;
        p[e.z] = { clase: "tinte", color: ESTADO[s].color, tenue: busca || (filtro && filtro !== s) };
      } else {
        const v = valorDe(e, vista);
        if (vista.id === "vida" && v == null) p[e.z] = { clase: "tinte", color: "#2dd4bf", valor: "estable", tenue: busca };
        else if (v == null) p[e.z] = { clase: "sin-dato", valor: "—", tenue: busca };
        else {
          const t = esc.t(v);
          p[e.z] = {
            clase: "lleno",
            color: rampa(t),
            fg: t > 0.5 ? "#0a0e18" : "#ffffff",
            valor: vista.id === "vida" ? vidaCorta(e) : num(v, vista.dec),
            tenue: busca,
          };
        }
      }
    }
    return { presentacion: p, conteo };
  }, [vista, filtro, T, q, esc]);

  const encontrados = q ? ELEMENTOS.filter((e) => coincide(e, q)) : [];
  const previa = (q && encontrados.length === 1 ? encontrados[0] : null) || ELEMENTOS[previaZ - 1];

  return (
    <>
      <div className="pagina" inert={sel ? true : undefined}>
        <div className="tope">
          <a className="cortesia" href="https://consiguetulugar.com/" target="_blank" rel="noopener">
            <span className="cortesia-de">Una cortesía de</span>
            <img src={logo} alt="Consigue tu lugar" width="846" height="439" />
            <span className="cortesia-lema">
              Prepárate para tu examen de admisión a la UNAM y al IPN <b aria-hidden="true">→</b>
            </span>
          </a>
          <nav className="menu" aria-label="Secciones">
            <a {...enlace("/")} aria-current={!pagina ? "page" : undefined}>
              Tabla periódica
            </a>
            {Object.entries(PAGINAS)
              .filter(([, p]) => p.menu && !p.oculta)
              .map(([a, p]) => (
                <a key={a} {...enlace(a)} aria-current={pagina === p ? "page" : undefined}>
                  {p.menu}
                </a>
              ))}
          </nav>
        </div>

        {pagina?.id === "masa-molar" && <MasaMolar enlace={enlace} />}
        {pagina?.id === "examen" && <Examen enlace={enlace} />}
        {pagina?.id === "acerca" && <Texto doc={ACERCA} />}
        {pagina?.id === "privacidad" && <Texto doc={PRIVACIDAD} />}

        {!pagina && (
        <main>
        <header className="cabecera">
          <div>
            <h1>
              Tabla <span>Periódica</span>
            </h1>
            <p>Toca un elemento para ver su átomo en 3D.</p>
          </div>
          <form
            className="buscador"
            role="search"
            onSubmit={(ev) => {
              ev.preventDefault();
              if (encontrados.length) abrir(encontrados[0]);
            }}
          >
            <input
              type="search"
              value={busqueda}
              onChange={(ev) => setBusqueda(ev.target.value)}
              placeholder="Buscar: hierro, Fe, 26…"
              aria-label="Buscar elemento por nombre, símbolo o número"
            />
            {q && (
              <span className="buscador-cuenta" aria-live="polite">
                {encontrados.length === 0 ? "Sin resultados" : encontrados.length === 1 ? "Enter para abrir" : `${encontrados.length} elementos`}
              </span>
            )}
          </form>
        </header>

        <div className="vistas" role="group" aria-label="Colorear la tabla por">
          {VISTAS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={v.id === vistaId}
              title={v.corto ? v.nombre : undefined}
              onClick={() => cambiarVista(v.id)}
            >
              {v.corto ?? v.nombre}
            </button>
          ))}
        </div>

        <div className="contexto">
          {vista.id === "familia" && (
            <div className="chips">
              {CATEGORIAS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="chip"
                  style={{ "--c": c.color }}
                  aria-pressed={filtro === c.id}
                  onClick={() => setFiltro(filtro === c.id ? null : c.id)}
                >
                  {c.nombre}
                </button>
              ))}
            </div>
          )}

          {vista.id === "estado" && (
            <div className="termometro">
              <label htmlFor="temperatura">
                Temperatura{" "}
                <b>
                  {num(T, 0)} K · {num(T - 273.15, 0)} °C
                </b>
              </label>
              <input id="temperatura" type="range" min="0" max="6000" step="1" value={T} onChange={(ev) => setT(+ev.target.value)} />
              <div className="chips">
                {TEMPERATURAS.map((t) => (
                  <button key={t.k} type="button" className="chip plano" aria-pressed={T === t.k} onClick={() => setT(t.k)}>
                    {t.nombre}
                  </button>
                ))}
              </div>
              <div className="chips">
                {ESTADOS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="chip"
                    style={{ "--c": s.color }}
                    aria-pressed={filtro === s.id}
                    onClick={() => setFiltro(filtro === s.id ? null : s.id)}
                  >
                    {s.nombre} <b>{conteo[s.id] || 0}</b>
                  </button>
                ))}
              </div>
            </div>
          )}

          {esc && (
            <div className="gradiente">
              <span>{vista.id === "vida" ? "Más corta" : `${num(esc.min, vista.dec)}`}</span>
              <i style={{ background: RAMPA_CSS }} />
              <span>{vista.id === "vida" ? "Más larga" : `${num(esc.max, vista.dec)}`}</span>
              <em>
                {vista.id === "vida"
                  ? "Vida media del isótopo más estable (a = años). Los elementos en verde tienen isótopos estables."
                  : `${vista.nombre} en ${vista.unidad}${vista.log ? " · escala logarítmica" : ""}`}
              </em>
            </div>
          )}
        </div>

        <Tabla presentacion={presentacion} previa={previa} onHover={setPreviaZ} onSelect={abrir} />

        </main>
        )}

        <footer className="creditos">
          <p className="pie-enlaces">
            <a {...enlace("/acerca")}>Acerca de</a>
            <a {...enlace("/privacidad")}>Aviso de privacidad</a>
          </p>
          Datos numéricos: Periodic-Table-JSON (CC BY-SA 3.0). Los valores de los elementos superpesados son estimaciones.
        </footer>
      </div>

      {sel && <Detalle e={sel} onCerrar={cerrar} onIr={ir} />}
    </>
  );
}
