# Aquarel·la Guide

Una aplicació web estàtica que transforma una fotografia en tres guies per a pintar a mà: línies, esbós tonal i aquarel·la.

## Característiques

- Dos estils d'aquarel·la: **natural** i **simplificada**.
- Interfície en català, castellà i anglès.
- Selector d'idioma i ajuda integrada.
- Controls de detall i contrast.
- Exportació de cada guia en PNG.
- Processament local al navegador: les fotografies no s'envien a cap servidor.
- Sense compilació ni dependències de JavaScript.

## Provar en local

Obri `index.html` al navegador. També pots iniciar un servidor local:

```bash
python -m http.server 8000
```

Visita `http://localhost:8000`.

## Publicar amb GitHub Pages

1. Crea un repositori GitHub, per exemple `aquarella-guide`.
2. Puja el contingut d'aquesta carpeta a l'arrel del repositori.
3. Obri **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Tria la branca `main` i la carpeta `/ (root)`.
6. Desa. GitHub publicarà la web a `https://EL-TEU-USUARI.github.io/aquarella-guide/`.

## Personalitzar el projecte

### 1. Nom, logotip i idioma inicial

Edita `js/config.js`:

```js
window.AQUARELLA_CONFIG = {
  brandName: "El meu estudi d'aquarel·la",
  brandMark: "e.",
  defaultLanguage: "ca",
  maxImageSide: 1400,
  fileNamePrefix: "les-meues-guies"
};
```

`brandMark` és el símbol de text que apareix dins del cercle. Per a utilitzar un logotip d'imatge, modifica el bloc `.brand-mark` de `index.html` i els estils corresponents a `css/styles.css`.

### 2. Colors, fonts i aparença

Edita les variables de `:root` al principi de `css/styles.css`:

```css
:root {
  --color-ink: #33352f;
  --color-muted: #77796f;
  --color-paper: #f5f1e9;
  --color-panel: #fffdf8;
  --color-line: #e4ded2;
  --color-primary: #a56f50;
  --color-primary-hover: #895a40;
  --font-body: 'DM Sans', sans-serif;
  --font-heading: 'Playfair Display', Georgia, serif;
}
```

Pots posar-hi codis HEX i qualsevol família tipogràfica CSS. Les fonts actuals es carreguen des de Google Fonts; si vols treballar completament sense connexió, substitueix-les per fonts locals o fonts del sistema.

### 3. Favicon

Substitueix `assets/icons/favicon.svg` pel teu SVG. Si canvies el nom o el format, actualitza també l'etiqueta `link rel="icon"` de `index.html`.

### 4. Textos i traduccions

Edita `js/i18n.js`. Els textos estan agrupats per idioma (`ca`, `es`, `en`). Mantín les mateixes claus en els tres idiomes. Els textos de la interfície que porten `data-i18n` es tradueixen automàticament.

### 5. Algoritmes d'imatge

- `js/line-extraction.js`: generació de línies.
- `js/sketch-generator.js`: esbós tonal.
- `js/watercolor-generator.js`: estils natural i simplificat.
- `js/app.js`: connecta els controls i mostra/descàrrega els resultats.

Els fitxers inclouen comentaris per a explicar què fa cada part.

## Estructura

```text
aquarella-guide/
├── index.html
├── README.md
├── assets/
│   └── icons/
│       └── favicon.svg
├── css/
│   └── styles.css
└── js/
    ├── config.js
    ├── i18n.js
    ├── image-loader.js
    ├── line-extraction.js
    ├── sketch-generator.js
    ├── watercolor-generator.js
    └── app.js
```

## Nota tècnica

La versió actual utilitza algoritmes clàssics de processament de píxels al navegador. Els dos estils d'aquarel·la són interpretacions inicials de color i valors; no simulen encara completament el comportament físic de l'aigua, el pigment, la textura del paper o la granulación.
