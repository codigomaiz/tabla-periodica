/** "Hidrógeno" → "hidrogeno". Lo usan la app y el prerender, así que no debe importar nada. */
export const slug = (nombre) =>
  nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
export const rutaDe = (e) => `/elemento/${slug(e.nombre)}`;
