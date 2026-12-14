// Páginas del sitio además de la tabla y de cada elemento. Las usan la app y el prerender.
export const PAGINAS = {
  "/masa-molar": {
    id: "masa-molar",
    menu: "Masa molar",
    titulo: "Calculadora de masa molar y composición porcentual",
    descripcion:
      "Calcula la masa molar y la composición porcentual de cualquier fórmula química, con paréntesis e hidratos: H2SO4, Ca(OH)2, CuSO4·5H2O.",
  },
  "/examen": {
    id: "examen",
    menu: "Modo examen",
    // Oculta del menú, del sitemap y de la portada hasta definir bien su contenido.
    // La ruta /examen sigue funcionando si se escribe a mano.
    oculta: true,
    titulo: "Modo examen de tabla periódica y estructura atómica",
    descripcion:
      "Practica con preguntas tipo examen de admisión UNAM e IPN: modelos atómicos, configuración electrónica, electrones de valencia y propiedades periódicas.",
  },
  "/acerca": {
    id: "acerca",
    titulo: "Acerca de esta tabla periódica",
    descripcion: "Qué es esta tabla periódica interactiva, quién la ofrece y de dónde vienen sus datos.",
  },
  "/privacidad": {
    id: "privacidad",
    titulo: "Aviso de privacidad",
    descripcion: "Aviso de privacidad de la tabla periódica interactiva: qué datos se tratan y cuáles no.",
  },
};
