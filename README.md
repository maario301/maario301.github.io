# Portfolio de Mario Monzón Peso

Web personal de Mario Monzón Peso, desarrollador de aplicaciones multiplataforma (DAM): perfil, stack, proyectos (VenoMap, TriGames), experiencia, formación, certificaciones y contacto.

Es la segunda versión del portfolio publicado en <https://mariomonzonportfolio.netlify.app>. Mantiene la misma información, actualizada con el CV general, y cambia por completo el diseño.

## Características

- Sitio estático: HTML, CSS y JavaScript sin dependencias ni proceso de build.
- Responsive (móvil, tablet y escritorio).
- Modo claro y oscuro (respeta la preferencia del sistema y recuerda la elección).
- Español e inglés con un botón (también con `?lang=en` o `?lang=es` en la URL).
- Accesible: HTML semántico, enlace para saltar al contenido, navegación por teclado, foco visible, textos alternativos y contraste AA.
- SEO básico: metadatos, Open Graph y datos estructurados (`Person`).
- Sin fuentes ni scripts de terceros: todo se sirve desde el propio sitio.

## Estructura

```text
index.html              Página principal con todo el contenido en español
privacidad.html         Privacidad, aviso legal y condiciones de uso (ES/EN)
assets/css/styles.css   Estilos y temas (variables CSS)
assets/js/theme.js      Aplica el tema guardado antes de pintar (se carga en el <head>)
assets/js/i18n.js       Textos en inglés
assets/js/main.js       Tema, idioma, menú móvil y sección activa
assets/img/             Foto, capturas de los proyectos, favicon e imagen Open Graph
assets/video/           Vídeo de demostración de VenoMap
assets/cv/              CV en PDF (español e inglés)
screenshots/            Capturas de la web (no forman parte del sitio)
netlify.toml            Configuración de Netlify (publica la raíz, sin build, cabeceras de seguridad)
404.html                Página de error propia (GitHub Pages y Netlify la usan solas)
robots.txt, sitemap.xml SEO: indexación y versiones ES/EN
```

## Verlo en local

Basta con abrir `index.html` en el navegador. Si prefieres un servidor local:

```bash
python -m http.server 8000
# y abre http://localhost:8000
```

## Editar el contenido

- Los textos en español están en `index.html`. Cada texto traducible lleva un atributo `data-i18n="clave"`.
- `privacidad.html` funciona igual; sus claves empiezan por `legal.` y su título y descripción son `legal.meta.*` (la página se identifica con `data-page="legal"` en `<html>`).
- La traducción al inglés de cada clave está en `assets/js/i18n.js`. Si cambias un texto en español, cambia también su clave en inglés.
- Para actualizar el CV, sustituye los PDF de `assets/cv/` manteniendo los nombres de archivo.
- El teléfono no se muestra en la web a propósito (solo aparece dentro del PDF del CV).

## Lista de comprobación antes de publicar

Estado a 19 de diciembre de 2026. Repásala si añades páginas, scripts o servicios externos.

- **Privacidad y términos**: `privacidad.html` (titular, datos, alojamiento, cookies, derechos y condiciones de uso), enlazada desde el pie de `index.html` y desde `404.html`. Si añades un formulario, analítica o cualquier servicio de terceros, actualízala.
- **Secretos**: no hay claves, tokens ni llamadas a API en el frontend.
- **HTTPS**: forzado en GitHub Pages (`https_enforced`).
- **Cookies**: ninguna. Solo `localStorage` para el tema y el idioma, y solo cuando se pulsan sus botones; son preferencias pedidas por el usuario y no requieren banner de consentimiento.
- **Cabeceras de seguridad**: GitHub Pages no permite cabeceras propias, así que cada página lleva una etiqueta `<meta http-equiv="Content-Security-Policy">` (solo recursos del propio sitio, sin scripts ni estilos inline) y `<meta name="referrer">`. Por eso el script del tema está en `assets/js/theme.js` y no inline: si añades un `<script>` o un `style=""` inline, la CSP lo bloqueará. `X-Frame-Options`/`frame-ancestors` y `X-Content-Type-Options` no se pueden poner con `<meta>`; solo se aplicarían con Netlify (`netlify.toml`).
- **SEO**: `title`, `description`, `canonical` y `hreflang` en cada página; datos estructurados `Person` en la principal.
- **Open Graph**: `og:image` de 1200x630 (`assets/img/og.png`) con texto alternativo.
- **Favicon**: `favicon.svg` y `apple-touch-icon.png`.
- **Sitemap y robots**: `sitemap.xml` incluye las dos páginas con sus versiones ES/EN; `robots.txt` lo referencia. Actualiza `lastmod` al cambiar contenido.
- **404**: `404.html` propia, con `noindex`.

## Comprobación automática (antes de cada push)

```
python scripts/qa.py
```

Sin dependencias. Falla (código 1) si hay enlaces locales rotos, scripts o `style=""` inline que la CSP bloquearía, claves `data-i18n` sin traducción al inglés, URL del sitemap sin página, la URL antigua de Netlify, un teléfono en el HTML o una página sin CSP. La idea es no tener que revisar a mano cada cambio: si pasa, lo básico está bien.

## Desplegar en GitHub Pages (despliegue actual)

La web se publica en <https://maario301.github.io> desde el repositorio público `maario301/maario301.github.io` (rama `main`, carpeta raíz). Cada `git push` a ese repositorio la actualiza en uno o dos minutos. El fichero `.nojekyll` evita que GitHub procese el sitio con Jekyll. Las cabeceras de `netlify.toml` no se aplican en GitHub Pages.

## Desplegar en Netlify (alternativa)

Opción A, arrastrando la carpeta:

1. Entra en <https://app.netlify.com>, abre el sitio `mariomonzonportfolio` y ve a **Deploys**.
2. Arrastra la carpeta del proyecto (sin `screenshots/` si quieres ahorrar espacio) a la zona «Drag and drop your site output folder here».
3. Comprueba <https://mariomonzonportfolio.netlify.app>. Si algo falla, en **Deploys** puedes volver a publicar el deploy anterior.

Opción B, enlazando el repositorio de GitHub:

1. En el sitio de Netlify: **Site configuration → Build & deploy → Link repository** y elige este repositorio (Netlify puede leer repositorios privados).
2. Deja el comando de build vacío y `.` como directorio de publicación (ya lo indica `netlify.toml`).
3. A partir de ahí, cada `git push` a `main` publica la web.

Opción C, con la CLI:

```bash
npx netlify-cli login
npx netlify-cli link        # elige el sitio mariomonzonportfolio
npx netlify-cli deploy --prod --dir .
```

## Desplegar en GitHub Pages

1. GitHub Pages en repositorios privados requiere un plan de pago; con una cuenta gratuita hay que hacer público el repositorio: `gh repo edit --visibility public --accept-visibility-change-consequences`.
2. En GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. La web quedará en `https://maario301.github.io/<nombre-del-repositorio>/`. Todas las rutas son relativas, así que funciona en un subdirectorio sin cambios.

Si se publica en una URL distinta de la de Netlify, actualiza en `index.html` las etiquetas `canonical`, `og:url` y `og:image`, y el campo `url` de los datos estructurados.
