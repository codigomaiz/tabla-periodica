import { memo } from "react";
import { CAT, CAPA_LETRA, ELEMENTOS, configBonita, num } from "../lib/datos";
import { rutaDe } from "../lib/slug";

const Celda = memo(function Celda({ e, p, onHover, onSelect }) {
  return (
    <a
      href={rutaDe(e)}
      className={`celda ${p.clase}${p.tenue ? " tenue" : ""}`}
      style={{ gridColumn: e.x + 1, gridRow: e.y + 1, "--c": p.color, "--fg": p.fg }}
      onMouseEnter={() => onHover(e.z)}
      onFocus={() => onHover(e.z)}
      onClick={(ev) => {
        // Con Ctrl/Cmd o botón central se deja al navegador abrir la página en otra pestaña.
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
        ev.preventDefault();
        onSelect(e);
      }}
      aria-label={`${e.nombre}, número atómico ${e.z}`}
    >
      <span className="z">{e.z}</span>
      <span className="sim">{e.sim}</span>
      <span className="pie">{p.valor ?? e.nombre}</span>
    </a>
  );
});

/** Diagrama de Bohr plano para la vista previa. */
export function BohrPlano({ capas }) {
  const max = 46;
  const paso = (max - 8) / Math.max(capas.length, 3);
  return (
    <svg viewBox="-50 -50 100 100" className="bohr-plano" aria-hidden="true">
      <circle r="4" className="nuc" />
      {capas.map((n, k) => {
        const r = 8 + paso * (k + 1);
        return (
          <g key={k}>
            <circle r={r} className="orb" />
            {Array.from({ length: n }, (_, i) => {
              const a = (i / n) * Math.PI * 2 - Math.PI / 2;
              return <circle key={i} cx={r * Math.cos(a)} cy={r * Math.sin(a)} r={n > 18 ? 1.1 : 1.5} className="ele" />;
            })}
          </g>
        );
      })}
    </svg>
  );
}

function Previa({ e }) {
  const cat = CAT[e.cat];
  return (
    <div className="previa" style={{ "--c": cat.color }} aria-live="polite">
      <div className="previa-ficha">
        <span className="z">{e.z}</span>
        <span className="masa">{num(e.masa, 3)}</span>
        <span className="sim">{e.sim}</span>
      </div>
      <div className="previa-info">
        <h2>{e.nombre}</h2>
        <p className="previa-cat">{cat.nombre}</p>
        <p className="previa-config">{configBonita(e.configCorta)}</p>
        <p className="previa-capas">
          {e.capas.map((n, k) => (
            <span key={k}>
              {CAPA_LETRA[k]} <b>{n}</b>
            </span>
          ))}
        </p>
      </div>
      <BohrPlano capas={e.capas} />
    </div>
  );
}

export default function Tabla({ presentacion, previa, onHover, onSelect }) {
  return (
    <div className="tabla-scroll">
      <div className="tabla-contenedor">
        <div className="tabla" role="group" aria-label="Tabla periódica de los elementos">
          {Array.from({ length: 18 }, (_, g) => (
            <span key={g} className="rotulo" style={{ gridColumn: g + 2, gridRow: 1 }} title={`Grupo ${g + 1}`}>
              {g + 1}
            </span>
          ))}
          {Array.from({ length: 7 }, (_, p) => (
            <span key={p} className="rotulo" style={{ gridColumn: 1, gridRow: p + 2 }} title={`Periodo ${p + 1}`}>
              {p + 1}
            </span>
          ))}
          <div className="previa-celda">
            <Previa e={previa} />
          </div>
          <span className="hueco" style={{ gridColumn: 4, gridRow: 7, "--c": CAT.lantanido.color }}>
            57–71
          </span>
          <span className="hueco" style={{ gridColumn: 4, gridRow: 8, "--c": CAT.actinido.color }}>
            89–103
          </span>
          <span className="serie" style={{ gridRow: 10, "--c": CAT.lantanido.color }}>
            Lantánidos
          </span>
          <span className="serie" style={{ gridRow: 11, "--c": CAT.actinido.color }}>
            Actínidos
          </span>
          {ELEMENTOS.map((e) => (
            <Celda key={e.z} e={e} p={presentacion[e.z]} onHover={onHover} onSelect={onSelect} />
          ))}
        </div>
      </div>
    </div>
  );
}
