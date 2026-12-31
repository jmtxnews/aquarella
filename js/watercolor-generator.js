/*
 * GENERADOR 3 — AQUAREL·LA
 * Dos tractaments:
 *   natural: conserva més matís de color i aplica un rentat càlid discret.
 *   simplified: limita cada píxel a una de tres famílies tonals i redueix saturació.
 *
 * Nota: és una aproximació visual. No simula encara la física real de l'aigua
 * ni la granulación del pigment; això es pot afegir en futures versions.
 */
(function () {
  window.AquarellaWatercolor = function (source, detail, contrast, style) {
    const width = source.width, height = source.height;
    const context = source.getContext("2d", { willReadFrequently: true });
    const image = context.getImageData(0, 0, width, height);
    const pixels = image.data;

    for (let i = 0; i < pixels.length; i += 4) {
      const red = pixels[i], green = pixels[i+1], blue = pixels[i+2];
      const light = (0.299*red + 0.587*green + 0.114*blue) / 255;
      const band = light > 0.69 ? 0 : light > 0.36 ? 1 : 2;
      const target = [0.91, 0.56, 0.25][band];
      const factor = target / (light + 0.001);

      let r, g, b;
      if (style === "simplified") {
        // Paleta més plana: tres valors ben separats i menys saturació.
        const mix = 0.52;
        r = red * (1-mix) + red * factor * mix;
        g = green * (1-mix) + green * factor * mix;
        b = blue * (1-mix) + blue * factor * mix;
        const average = (r+g+b)/3, saturation = 0.68;
        r = average + (r-average)*saturation;
        g = average + (g-average)*saturation;
        b = average + (b-average)*saturation;
      } else {
        // Estil natural: reté més variació cromàtica per a suggerir rentats.
        const mix = 0.34;
        r = red * (1-mix) + red * factor * mix;
        g = green * (1-mix) + green * factor * mix;
        b = blue * (1-mix) + blue * factor * mix;
        const average = (r+g+b)/3, saturation = 0.88;
        r = average + (r-average)*saturation;
        g = average + (g-average)*saturation;
        b = average + (b-average)*saturation;
      }

      // Petit vel càlid semblant al to del paper d'aquarel·la.
      const wash = style === "natural" ? (Math.sin(i*0.0013)+Math.cos(i*0.00041))*2.2 : 0;
      pixels[i] = Math.max(0, Math.min(255, r + wash + 7));
      pixels[i+1] = Math.max(0, Math.min(255, g + wash + 4));
      pixels[i+2] = Math.max(0, Math.min(255, b + wash - 2));
      pixels[i+3] = 255;
    }

    const result = document.createElement("canvas");
    result.width = width; result.height = height;
    result.getContext("2d").putImageData(image, 0, 0);
    return result;
  };
})();
