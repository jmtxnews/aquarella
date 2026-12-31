# Aquarel·la Guide

Aplicació web estàtica per a transformar una fotografia en tres guies de treball per a pintar a mà:

1. **Línies** — detecció de contorns per a orientar el dibuix.
2. **Esbós tonal** — simplificació en tres valors de gris.
3. **Aquarel·la** — interpretació de color suau en tres famílies tonals.

## Característiques

- HTML, CSS i JavaScript sense procés de compilació.
- Processament local amb Canvas API: les fotografies no s'envien a cap servidor.
- Ajustos de detall i contrast.
- Exportació individual de cada guia en PNG.
- Disseny adaptable a mòbil i ordinador.

## Provar en local

Pots obrir `index.html` directament al navegador. Si prefereixes un servidor local:

```bash
python -m http.server 8000
```

Després visita `http://localhost:8000`.

## Publicar amb GitHub Pages

1. Crea un repositori anomenat `aquarella-guide` a GitHub.
2. Descomprimeix i puja el contingut d'aquesta carpeta a l'arrel del repositori.
3. En GitHub, entra a **Settings → Pages**.
4. En **Build and deployment**, tria **Deploy from a branch**.
5. Selecciona `main` i `/ (root)` i guarda.
6. GitHub publicarà la web a `https://EL-TEU-USUARI.github.io/aquarella-guide/`.

## Estructura

```text
aquarella-guide/
├── index.html
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── app.js
    ├── image-loader.js
    ├── line-extraction.js
    ├── sketch-generator.js
    └── watercolor-generator.js
```

## Nota sobre la primera versió

Els resultats són una primera aproximació algorítmica basada en detecció de vores i agrupació tonal. La guia d'aquarel·la no simula encara la física real del pigment, l'aigua ni les vores irregulars del paper. Aquest serà un dels objectius de les següents iteracions.
