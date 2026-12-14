import { useState } from "react";
import { nuevaRonda } from "../lib/examen";
import { SITIO_CURSOS } from "../data/legales";
import { rutaDe } from "../lib/slug";

export default function Examen({ enlace }) {
  const [ronda, setRonda] = useState(nuevaRonda);
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState(null);
  const [aciertos, setAciertos] = useState(0);
  const fin = i >= ronda.length;
  const p = ronda[i];

  const responder = (k) => {
    if (elegida != null) return;
    setElegida(k);
    if (k === p.correcta) setAciertos((a) => a + 1);
  };
  const siguiente = () => {
    setElegida(null);
    setI(i + 1);
  };
  const reiniciar = () => {
    setRonda(nuevaRonda());
    setI(0);
    setElegida(null);
    setAciertos(0);
  };

  if (fin) {
    const total = ronda.length;
    const mensaje =
      aciertos === total ? "¡Perfecto!" : aciertos >= total * 0.8 ? "¡Muy bien!" : aciertos >= total * 0.6 ? "Vas por buen camino." : "A repasar la tabla.";
    return (
      <main className="herramienta examen">
        <h1>Resultado</h1>
        <p className="marcador">
          <b>{aciertos}</b> de {total}
        </p>
        <p className="entrada">{mensaje} Cada ronda trae preguntas distintas.</p>
        <button type="button" className="boton principal" onClick={reiniciar}>
          Otra ronda
        </button>
        <a className="promo" href={SITIO_CURSOS} target="_blank" rel="noopener">
          <b>¿Te preparas para la UNAM o el IPN?</b>
          <span>
            En Consigue tu lugar hay guías y exámenes de práctica de todas las materias. <i aria-hidden="true">→</i>
          </span>
        </a>
      </main>
    );
  }

  return (
    <main className="herramienta examen">
      <h1>Modo examen</h1>
      <p className="progreso">
        Pregunta {i + 1} de {ronda.length} · {aciertos} {aciertos === 1 ? "acierto" : "aciertos"}
        <span className="barra" style={{ "--p": `${(i / ronda.length) * 100}%` }} />
      </p>
      <h2 className="pregunta">{p.pregunta}</h2>
      <div className="opciones">
        {p.opciones.map((o, k) => {
          const estado = elegida == null ? "" : k === p.correcta ? " bien" : k === elegida ? " mal" : " resto";
          return (
            <button key={o} type="button" className={`opcion${estado}`} disabled={elegida != null} onClick={() => responder(k)}>
              <span aria-hidden="true">{"ABCD"[k]}</span> {o}
              {elegida != null && k === p.correcta && <span className="sr"> (respuesta correcta)</span>}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {elegida != null && (
          <div className="retro">
            <p>
              <b>{elegida === p.correcta ? "Correcto." : "Incorrecto."}</b> {p.explicacion}
            </p>
            <p className="retro-acciones">
              <button type="button" className="boton principal" onClick={siguiente} autoFocus>
                {i + 1 < ronda.length ? "Siguiente" : "Ver resultado"}
              </button>
              {p.elemento && <a {...enlace(rutaDe(p.elemento))}>Ver la ficha de {p.elemento.sim}</a>}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
