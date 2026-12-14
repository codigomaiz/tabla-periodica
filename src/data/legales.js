// Textos de las páginas informativas. Los usan la app y el prerender.
// Los datos del responsable viven en responsable.js (no se sube a git; ver responsable.example.js).
import { RESPONSABLE } from "./responsable.js";

export const ACTUALIZADO = "17 de noviembre de 2026";
export const SITIO_CURSOS = "https://consiguetulugar.com/";
export const CONTACTO = RESPONSABLE.correo;

export const ACERCA = {
  titulo: "Acerca de esta tabla periódica",
  secciones: [
    {
      h: "Qué es",
      p: [
        "Es una tabla periódica interactiva y gratuita en español, pensada para estudiantes de preparatoria y universidad. Cada uno de los 118 elementos tiene su ficha con propiedades, configuración electrónica, diagrama de orbitales y un átomo en 3D que se puede ver con los modelos de Dalton, Thomson, Rutherford, Bohr y cuántico.",
        "También incluye una calculadora de masa molar con composición porcentual.",
      ],
    },
    {
      h: "Quién la ofrece",
      p: [
        `Es una cortesía de Consigue tu lugar, una plataforma de preparación para los exámenes de admisión a la UNAM y al IPN. Puedes escribirnos a ${CONTACTO}.`,
      ],
    },
    {
      h: "De dónde vienen los datos",
      p: [
        "Los datos numéricos provienen del proyecto abierto Periodic-Table-JSON, publicado con licencia Creative Commons BY-SA 3.0. Los valores de los elementos superpesados son estimaciones o predicciones.",
        "Los textos son de divulgación. Los modelos en 3D son representaciones didácticas: en el modelo cuántico las formas de los orbitales son reales, pero los tamaños no están a escala.",
        "Si encuentras un error, avísanos para corregirlo. Para tareas y exámenes, confirma siempre los datos con tu libro de texto o tu profesor.",
      ],
    },
  ],
};

export const PRIVACIDAD = {
  titulo: "Aviso de privacidad",
  secciones: [
    {
      h: "Responsable",
      p: [
        `${RESPONSABLE.nombre}, con domicilio en ${RESPONSABLE.domicilio}, es el responsable de este sitio, un recurso educativo gratuito ofrecido como cortesía de Consigue tu lugar (consiguetulugar.com).`,
        `Para cualquier asunto relacionado con este aviso puedes escribir a ${CONTACTO}.`,
      ],
    },
    {
      h: "Datos personales que pedimos",
      p: [
        "Ninguno. Este sitio no tiene registro ni formularios y no solicita tu nombre, correo, teléfono ni ningún otro dato personal.",
        "Las respuestas del modo examen y las fórmulas que escribes en la calculadora se procesan en tu propio navegador y no se envían a ningún servidor.",
      ],
    },
    {
      h: "Datos técnicos",
      p: [
        "El sitio está alojado en Firebase Hosting, un servicio de Google. Como cualquier servidor web, registra automáticamente datos técnicos de cada visita, como la dirección IP, el tipo de navegador y la fecha, con fines de seguridad y funcionamiento.",
      ],
    },
    {
      h: "Cookies y publicidad",
      p: [
        "Actualmente este sitio no usa cookies propias ni muestra anuncios.",
        "Si en el futuro se incorporan anuncios de Google o herramientas de medición de visitas, esos servicios podrán usar cookies. En ese caso este aviso se actualizará antes de activarlos e indicará cómo aceptar o rechazar su uso.",
      ],
    },
    {
      h: "Enlaces a otros sitios",
      p: [
        "Este sitio enlaza a Consigue tu lugar. Si te registras o compras un curso ahí, el tratamiento de tus datos se rige por el aviso de privacidad de ese sitio.",
      ],
    },
    {
      h: "Tus derechos",
      p: [
        `Este sitio no guarda datos personales de sus visitantes. Si en el futuro llegara a hacerlo, podrás ejercer tus derechos de acceso, rectificación, cancelación y oposición (derechos ARCO) escribiendo a ${CONTACTO}.`,
      ],
    },
    {
      h: "Cambios a este aviso",
      p: ["Cualquier cambio se publicará en esta misma página, con su fecha de actualización."],
    },
  ],
};
