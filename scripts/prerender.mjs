// Después de `vite build`: genera una página HTML por elemento (dist/elemento/<nombre>.html)
// con su título, descripción y contenido legible sin JavaScript, además de sitemap.xml y robots.txt.
// La app de React reemplaza ese contenido al cargar.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { TEXTOS } from "../src/data/textos.js";
import { rutaDe } from "../src/lib/slug.js";
import { SITIO } from "../sitio.config.js";
import { PAGINAS } from "../src/lib/paginas.js";
import { ACERCA, PRIVACIDAD, ACTUALIZADO } from "../src/data/legales.js";
import { oxidacionTexto } from "../src/data/oxidacion.js";

const dist = new URL("../dist/", import.meta.url);
const ELEMENTOS = JSON.parse(readFileSync(new URL("../src/data/elementos.json", import.meta.url), "utf8"));
const base = readFileSync(new URL("index.html", dist), "utf8");
if (!base.includes("<!--contenido-->") || !/<!--seo-->[\s\S]*<!--\/seo-->/.test(base))
  throw new Error("index.html perdió los marcadores <!--seo--> o <!--contenido-->");

const CATEGORIA = {
  alcalino: "Metal alcalino",
  alcalinoterreo: "Metal alcalinotérreo",
  transicion: "Metal de transición",
  postransicion: "Metal del bloque p",
  metaloide: "Metaloide",
  nometal: "No metal",
  halogeno: "Halógeno",
  gasnoble: "Gas noble",
  lantanido: "Lantánido",
  actinido: "Actínido",
  desconocido: "Propiedades desconocidas",
};
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const config = (c) => c.replace(/([spdf])(\d+)/g, (_, l, n) => l + [...n].map((d) => SUP[d]).join(""));
const num = (v, dec = 2) => v.toLocaleString("es-MX", { maximumFractionDigits: dec });
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cortar = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)) + "…");

function pagina({ titulo, descripcion, ruta, contenido, noindex }) {
  const url = SITIO + ruta;
  const seo = `<meta name="description" content="${esc(descripcion)}" />
    <title>${esc(titulo)}</title>
    <link rel="canonical" href="${url}" />${noindex ? '\n    <meta name="robots" content="noindex" />' : ""}
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="es_MX" />
    <meta property="og:site_name" content="Tabla Periódica" />
    <meta property="og:title" content="${esc(titulo)}" />
    <meta property="og:description" content="${esc(descripcion)}" />
    <meta property="og:url" content="${url}" />`;
  return base.replace(/<!--seo-->[\s\S]*<!--\/seo-->/, seo).replace("<!--contenido-->", contenido);
}

const cortesia = `<p>Una cortesía de <a href="https://consiguetulugar.com/">Consigue tu lugar</a>: prepárate para tu examen de admisión a la UNAM y al IPN.</p>`;

// ---- portada ----
writeFileSync(
  new URL("index.html", dist),
  pagina({
    titulo: "Tabla Periódica interactiva con átomos en 3D",
    descripcion:
      "Tabla periódica interactiva en español con los 118 elementos y sus átomos en 3D: modelos de Dalton, Thomson, Rutherford, Bohr y cuántico, configuración electrónica y propiedades periódicas.",
    ruta: "/",
    contenido: `<main class="estatico">
<h1>Tabla Periódica interactiva</h1>
<p>Los 118 elementos químicos con su átomo en 3D (modelos de Dalton, Thomson, Rutherford, Bohr y cuántico), configuración electrónica, diagrama de orbitales y propiedades periódicas.</p>
<p><a href="/masa-molar">Calculadora de masa molar</a> · <a href="/acerca">Acerca de</a> · <a href="/privacidad">Aviso de privacidad</a></p>
<ul>
${ELEMENTOS.map((e) => `<li><a href="${rutaDe(e)}">${e.z}. ${esc(e.nombre)} (${e.sim})</a></li>`).join("\n")}
</ul>
${cortesia}
</main>`,
  })
);

// ---- una página por elemento ----
mkdirSync(new URL("elemento/", dist), { recursive: true });
for (const e of ELEMENTOS) {
  const t = TEXTOS[e.z];
  const ant = ELEMENTOS[e.z - 2];
  const sig = ELEMENTOS[e.z];
  const datos = [
    ["Número atómico", e.z],
    ["Masa atómica", `${num(e.masa, 4)} u`],
    ["Familia", CATEGORIA[e.cat]],
    ["Grupo, periodo y bloque", `${e.grupo}, ${e.periodo}, ${e.bloque}`],
    ["Configuración electrónica", config(e.configCorta)],
    ["Electrones por capa", e.capas.join(", ")],
    ["Estados de oxidación comunes", oxidacionTexto(e.z)],
    e.en != null && ["Electronegatividad (Pauling)", num(e.en)],
    e.fusion != null && ["Punto de fusión", `${num(e.fusion, 1)} K`],
    e.ebullicion != null && [e.sublima ? "Punto de sublimación" : "Punto de ebullición", `${num(e.ebullicion, 1)} K`],
    e.densidad != null && ["Densidad", `${num(e.densidad, 5)} g/cm³`],
  ].filter(Boolean);
  const html = pagina({
    titulo: `${e.nombre} (${e.sim}): número atómico ${e.z}, configuración y átomo en 3D`,
    descripcion: cortar(
      `${e.nombre} (${e.sim}), número atómico ${e.z}, configuración electrónica ${config(e.configCorta)}. ${t.usos}`,
      158
    ),
    ruta: rutaDe(e),
    contenido: `<article class="estatico">
<p><a href="/">← Tabla periódica</a></p>
<h1>${esc(e.nombre)} (${e.sim})</h1>
<p>${CATEGORIA[e.cat]} · número atómico ${e.z}</p>
<dl>
${datos.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("\n")}
</dl>
<h2>Propiedades y usos</h2>
<p>${esc(t.usos)}</p>
<h2>¿Dónde se encuentra?</h2>
<p>${esc(t.naturaleza)}</p>
<h2>En el cuerpo humano</h2>
<p>${esc(t.cuerpo)}</p>
<p>${ant ? `<a href="${rutaDe(ant)}">← ${esc(ant.nombre)}</a>` : ""} ${sig ? `<a href="${rutaDe(sig)}">${esc(sig.nombre)} →</a>` : ""}</p>
${cortesia}
</article>`,
  });
  writeFileSync(new URL(`.${rutaDe(e)}.html`, dist), html);
}

// ---- herramientas y páginas informativas ----
const DOCS = { acerca: ACERCA, privacidad: PRIVACIDAD };
for (const [ruta, p] of Object.entries(PAGINAS)) {
  const doc = DOCS[p.id];
  const cuerpo = doc
    ? doc.secciones.map((s) => `<h2>${esc(s.h)}</h2>\n${s.p.map((t) => `<p>${esc(t)}</p>`).join("\n")}`).join("\n") +
      `\n<p>Última actualización: ${ACTUALIZADO}.</p>`
    : `<p>${esc(p.descripcion)}</p>`;
  writeFileSync(
    new URL(`.${ruta}.html`, dist),
    pagina({
      titulo: `${p.titulo} · Tabla Periódica`,
      noindex: p.oculta,
      descripcion: p.descripcion,
      ruta,
      contenido: `<main class="estatico">
<p><a href="/">← Tabla periódica</a></p>
<h1>${esc(p.titulo)}</h1>
${cuerpo}
${cortesia}
</main>`,
    })
  );
}

// ---- sitemap y robots ----
const urls = ["/", ...Object.entries(PAGINAS).filter(([, p]) => !p.oculta).map(([r]) => r), ...ELEMENTOS.map(rutaDe)];
writeFileSync(
  new URL("sitemap.xml", dist),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITIO}${u}</loc></url>`).join("\n")}
</urlset>
`
);
writeFileSync(new URL("robots.txt", dist), `User-agent: *\nAllow: /\n\nSitemap: ${SITIO}/sitemap.xml\n`);
console.log(`prerender: ${urls.length} páginas, sitemap.xml y robots.txt`);
