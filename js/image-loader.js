/* CÀRREGA D'IMATGES: valida i redimensiona la fotografia al navegador. */
(function () {
  window.AquarellaImageLoader = {
    loadFile(file) {
      return new Promise((resolve, reject) => {
        if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) {
          reject(new Error("INVALID_FILE_TYPE")); return;
        }
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
        image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("IMAGE_OPEN_FAILED")); };
        image.src = url;
      });
    },
    toCanvas(image, maxSide) {
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext("2d", { willReadFrequently: true })
        .drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas;
    }
  };
})();
