/*
 * GENERADOR 2 — ESBÓS TONAL
 * Agrupa els píxels en tres valors principals: clar, mitjà i fosc.
 * L'objectiu és ajudar a veure les masses de llum, no reproduir cada textura.
 */
(function () {
  window.AquarellaSketch = function (source, detail, contrast) {
    const width = source.width, height = source.height;
    const context = source.getContext("2d", { willReadFrequently: true });
    const image = context.getImageData(0, 0, width, height);
    const pixels = image.data;
    const thresholds = [0.30 - contrast * 0.012, 0.64 - contrast * 0.018];
    const tones = [244, 177, 91, 48];

    for (let i = 0; i < pixels.length; i += 4) {
      const light = (0.299*pixels[i] + 0.587*pixels[i+1] + 0.114*pixels[i+2]) / 255;
      let tone = light > thresholds[1] ? tones[0] : light > thresholds[0] ? tones[1] : tones[2];
      if (light < 0.17) tone = tones[3];
      // Una variació mínima evita que les zones semblen completament digitals.
      const grain = detail > 3 ? (Math.sin(i * 0.017) + Math.cos(i * 0.007)) * 1.4 : 0;
      tone = Math.max(25, Math.min(250, tone + grain));
      pixels[i] = pixels[i+1] = pixels[i+2] = tone;
      pixels[i+3] = 255;
    }

    const result = document.createElement("canvas");
    result.width = width; result.height = height;
    result.getContext("2d").putImageData(image, 0, 0);
    return result;
  };
})();
