import { useMemo, useState } from "react";
import { num } from "../lib/datos";
import { analizarFormula, formulaBonita } from "../lib/formula";
import { rutaDe } from "../lib/slug";

const EJEMPLOS = ["H2O", "NaCl", "H2SO4", "Ca(OH)2", "C6H12O6", "CuSO4·5H2O"];

export default function MasaMolar({ enlace }) {
  const [texto, setTexto] = useState("H2SO4");
  const r = useMemo(() => {
    try {
      return { ok: analizarFormula(texto) };
    } catch (e) {
      return { error: e.message };
    }
  }, [texto]);

  return (
    <main className="herramienta">
      <h1>Calculadora de masa molar</h1>
      <p className="entrada">
        Escribe una fórmula química y obtén su masa molar y su composición porcentual. Respeta mayúsculas y minúsculas:
        CO es monóxido de carbono y Co es cobalto.
      </p>

      <label className="campo">
        <span>Fórmula</span>
        <input
          value={texto}
          onChange={(ev) => setTexto(ev.target.value)}
          placeholder="Ej. Ca(OH)2"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false"
          aria-describedby="formula-estado"
        />
      </label>
      <div className="chips">
        {EJEMPLOS.map((f) => (
          <button key={f} type="button" className="chip plano" aria-pressed={texto === f} onClick={() => setTexto(f)}>
            {formulaBonita(f)}
          </button>
        ))}
      </div>

      <div id="formula-estado" aria-live="polite">
        {r.error && <p className="aviso">{r.error}</p>}
        {r.ok && (
          <>
            <p className="resultado">
              <span>{formulaBonita(texto.replace(/\s+/g, ""))}</span>
              <b>{num(r.ok.masa, 3)}</b> g/mol
            </p>
            <div className="tabla-ancha">
              <table className="desglose">
                <thead>
                  <tr>
                    <th>Elemento</th>
                    <th>Átomos</th>
                    <th>Masa atómica</th>
                    <th>Subtotal</th>
                    <th>% en masa</th>
                  </tr>
                </thead>
                <tbody>
                  {r.ok.filas.map((f) => (
                    <tr key={f.e.sim}>
                      <td>
                        <a {...enlace(rutaDe(f.e))}>
                          <b>{f.e.sim}</b> {f.e.nombre}
                        </a>
                      </td>
                      <td>{f.n}</td>
                      <td>{num(f.e.masa, 3)}</td>
                      <td>{num(f.masa, 3)}</td>
                      <td>
                        <span className="barra" style={{ "--p": `${f.porcentaje}%` }} />
                        {num(f.porcentaje, 2)} %
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="nota">Un mol de esta sustancia tiene una masa de {num(r.ok.masa, 3)} gramos.</p>
          </>
        )}
      </div>
    </main>
  );
}
