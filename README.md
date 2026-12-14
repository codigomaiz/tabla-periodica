# Tabla Periódica interactiva con átomos en 3D

Tabla periódica gratuita en español con los 118 elementos químicos, pensada para estudiantes de preparatoria y universidad.

Sitio en línea: <https://practicalatablaperiodica.web.app>

## Qué incluye

- **Tabla interactiva** con búsqueda y varias vistas por color: familias, estado físico a la temperatura que elijas, electronegatividad, radio atómico, energía de ionización, masa atómica, densidad, puntos de fusión y ebullición, y vida media.
- **Ficha de cada elemento** con sus propiedades, configuración electrónica, diagrama de orbitales, estados de oxidación y textos de divulgación (usos, dónde se encuentra, papel en el cuerpo humano).
- **Átomo en 3D** de cada elemento con los modelos de Dalton, Thomson, Rutherford, Bohr y cuántico (orbitales).
- **Calculadora de masa molar** con composición porcentual; acepta paréntesis e hidratos (`Ca(OH)2`, `CuSO4·5H2O`).
- **Modo examen** con preguntas tipo admisión UNAM e IPN. Por ahora está oculto: no aparece en el menú, pero funciona en `/examen`.
- **Páginas prerenderizadas** para buscadores: una página HTML por elemento, más `sitemap.xml` y `robots.txt`.

## Tecnologías

- [React 19](https://react.dev) con [Vite 8](https://vite.dev)
- [Three.js](https://threejs.org) con [@react-three/fiber](https://r3f.docs.pmnd.rs) y [@react-three/drei](https://drei.docs.pmnd.rs) para los átomos en 3D
- [Firebase Hosting](https://firebase.google.com/docs/hosting) para publicar el sitio

## Estructura

```
├── index.html               Plantilla HTML (los marcadores <!--seo--> y <!--contenido--> los usa el prerender)
├── sitio.config.js          URL pública del sitio (canónicas y sitemap)
├── vite.config.js
├── firebase.json            Configuración de Firebase Hosting
├── scripts/
│   ├── gen-elementos.mjs    Regenera src/data/elementos.json a partir de Periodic-Table-JSON
│   └── prerender.mjs        Genera las páginas estáticas, el sitemap y robots.txt después del build
└── src/
    ├── main.jsx, App.jsx, styles.css
    ├── components/          Tabla, Detalle, Atomo3D, MasaMolar, Examen, Texto
    ├── lib/                 Lógica: datos, fórmulas, orbitales, modelos atómicos, rutas, examen
    ├── data/                elementos.json, textos, estados de oxidación, textos legales
    └── assets/
```

## Cómo replicarlo

### 1. Requisitos

- [Node.js](https://nodejs.org) 20.19 o más reciente (o 22.12+), que Vite 8 necesita
- Para publicar: una cuenta de [Firebase](https://console.firebase.google.com) y su CLI (`npm install -g firebase-tools`)

### 2. Clonar e instalar

```bash
git clone https://github.com/codigomaiz/tabla-periodica.git
cd tabla-periodica
npm install
```

### 3. Crear los archivos locales (no están en el repositorio)

Hay archivos con datos personales o de tu cuenta que no se suben a git. Créalos tú.

**`src/data/responsable.js`** (obligatorio, sin él no compila): datos del responsable que aparecen en el aviso de privacidad y en la página "Acerca de". Copia la plantilla y llénala:

```bash
cp src/data/responsable.example.js src/data/responsable.js
```

```js
export const RESPONSABLE = {
  nombre: "Nombre completo del responsable",
  domicilio: "la colonia Ejemplo, C.P. 00000, Ciudad, Estado", // se lee: "con domicilio en <domicilio>"
  correo: "contacto@ejemplo.com",
};
```

**`.firebaserc`** (solo para publicar): indica a qué proyecto de Firebase se sube el sitio. Puedes crearlo con `firebase use --add` o a mano:

```json
{
  "projects": {
    "default": "id-de-tu-proyecto-firebase"
  }
}
```

### 4. Ajustar la configuración

- **`sitio.config.js`**: cambia `SITIO` por la URL donde vivirá tu copia. De ella salen las URL canónicas y el sitemap.
- **`src/data/legales.js`**: revisa los textos de "Acerca de" y del aviso de privacidad, y la fecha de `ACTUALIZADO`.
- Las menciones y el logo de *Consigue tu lugar* (`src/assets/consigue-tu-lugar.svg`, `App.jsx`, `scripts/prerender.mjs`, `SITIO_CURSOS` en `legales.js`) son del sitio original. Quítalos o reemplázalos en tu versión.

### 5. Desarrollar

```bash
npm run dev
```

Abre <http://localhost:5173>.

### 6. Compilar y publicar

```bash
npm run build      # vite build + prerender → carpeta dist/
npm run preview    # para revisar el resultado localmente
firebase deploy --only hosting
```

`dist/` se puede publicar también en cualquier hosting estático. Configúralo para que las rutas sin archivo propio (por ejemplo, `/elemento/hierro` sin `.html`) respondan con `index.html` y que se sirvan URL limpias sin `.html`, igual que hace `firebase.json`.

### Regenerar los datos de los elementos (opcional)

`src/data/elementos.json` ya está incluido. Para regenerarlo, descarga `PeriodicTableJSON.json` de [Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON) y ejecuta:

```bash
node scripts/gen-elementos.mjs ruta/a/PeriodicTableJSON.json
```

## Créditos de los datos

Los datos numéricos de los elementos provienen de [Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON) de Bowserinator, con licencia [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). El script `gen-elementos.mjs` les agregó nombres en español, correcciones puntuales, isótopos y vidas medias. Los valores de los elementos superpesados son estimaciones.

## Licencia

Este proyecto se publica bajo la licencia [Creative Commons Atribución-CompartirIgual 4.0 Internacional (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/deed.es), compatible con la licencia de los datos de origen. Puedes copiarlo, modificarlo y usarlo con cualquier fin, incluso comercial, siempre que:

- **Des crédito** al proyecto original y señales qué cambiaste.
- **Compartas igual**: tu versión modificada debe publicarse con esta misma licencia (o una compatible), para que siga siendo libre.

La marca y el logo de *Consigue tu lugar* no forman parte de la licencia. Consulta [LICENSE](LICENSE).
