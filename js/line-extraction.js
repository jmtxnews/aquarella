/*
 * GENERADOR 1 — LÍNIES
 * Detecta canvis de llum amb un operador Sobel senzill.
 * detail i contrast modifiquen el llindar: més detall = més línies.
 */
(function () {
  window.AquarellaLines = function (source, detail, contrast) {
    const width = source.width, height = source.height;
    const context = source.getContext("2d", { willReadFrequently: true });
    const input = context.getImageData(0, 0, width, height);
    const output = context.createImageData(width, height);
    const gray = new Float32Array(width * height);

    for (let i = 0; i < width * height; i++) {
      const p = i * 4;
      gray[i] = 0.299 * input.data[p] + 0.587 * input.data[p + 1] + 0.114 * input.data[p + 2];
    }

    const threshold = Math.max(22, 68 - detail * 7 - contrast * 3);
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x;
        const gx = -gray[i-width-1] + gray[i-width+1] - 2*gray[i-1] + 2*gray[i+1] - gray[i+width-1] + gray[i+width+1];
        const gy = -gray[i-width-1] - 2*gray[i-width] - gray[i-width+1] + gray[i+width-1] + 2*gray[i+width] + gray[i+width+1];
        const edge = Math.sqrt(gx * gx + gy * gy);
        const ink = edge > threshold ? Math.min(225, Math.round((edge - threshold) * 1.45 + 35)) : 0;
        const value = ink ? Math.max(20, 255 - ink) : 255;
        const p = i * 4;
        output.data[p] = output.data[p + 1] = output.data[p + 2] = value;
        output.data[p + 3] = 255;
      }
    }
    const result = document.createElement("canvas");
    result.width = width; result.height = height;
    result.getContext("2d").putImageData(output, 0, 0);
    return result;
  };
})();
