import { ACTUALIZADO, SITIO_CURSOS } from "../data/legales";

/** Página informativa (acerca de, aviso de privacidad). */
export default function Texto({ doc }) {
  return (
    <main className="herramienta texto">
      <h1>{doc.titulo}</h1>
      {doc.secciones.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.p.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </section>
      ))}
      <p>
        <a href={SITIO_CURSOS} target="_blank" rel="noopener">
          Ir a Consigue tu lugar
        </a>
      </p>
      <p className="nota">Última actualización: {ACTUALIZADO}.</p>
    </main>
  );
}
