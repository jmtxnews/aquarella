/*
 * APLICACIÓ PRINCIPAL
 * -------------------
 * Connecta la interfície amb els generadors. La lògica de cada efecte està
 * separada en el seu propi fitxer per a facilitar-ne la lectura i modificació.
 */
(function () {
  const $ = id => document.getElementById(id);
  const config = window.AQUARELLA_CONFIG;
  const i18n = window.AquarellaI18n;

  const fileInput = $("fileInput"), dropZone = $("dropZone");
  const preview = $("preview"), emptyState = $("emptyState");
  const generateButton = $("generateBtn"), downloadButton = $("downloadBtn");
  const detail = $("detail"), contrast = $("contrast"), styleSelect = $("styleSelect");

  let source = null;
  let outputs = {};
  let activeView = "lines";
  let currentFileName = config.fileNamePrefix;

  // Traduccions per a cada vista i nom de descàrrega.
  const viewText = {
    lines: { title: "lineCaption", description: "lineDescription", filename: "filenameLines" },
    values: { title: "valueCaption", description: "valueDescription", filename: "filenameValues" },
    watercolor: { title: "watercolorCaption", description: "naturalGuide", filename: "filenameWatercolor" }
  };

  function updateRangeLabels() {
    const detailNames = ["verySimple", "simple", "balanced", "detailed", "veryDetailed"];
    const detailKey = ["simple", "simple", "balanced", "detailed", "detailed"][Number(detail.value)-1];
    $("detailValue").textContent = i18n.t(detailKey);
    const contrastNames = ["verySoft", "soft", "medium", "strong", "veryStrong"];
    $("contrastValue").textContent = i18n.t(["soft","soft","medium","strong","strong"][Number(contrast.value)-1]);
  }

  function updateStyleDescription() {
    const key = styleSelect.value === "natural" ? "naturalDescription" : "simplifiedDescription";
    $("styleDescription").textContent = i18n.t(key);
  }

  function updateDynamicTexts() {
    updateRangeLabels();
    updateStyleDescription();
    if (outputs[activeView]) showView(activeView);
  }

  function acceptFile(file) {
    AquarellaImageLoader.loadFile(file).then(image => {
      source = AquarellaImageLoader.toCanvas(image, config.maxImageSide);
      currentFileName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]+/gi, "-") || config.fileNamePrefix;
      $("fileMeta").textContent = `${file.name} · ${source.width} × ${source.height} px`;
      generateButton.disabled = false;
      $("status").textContent = i18n.t("statusReady");
      generateGuides();
    }).catch(error => {
      $("fileMeta").textContent = i18n.t(error.message === "INVALID_FILE_TYPE" ? "errorType" : "errorOpen");
    });
  }

  // Permet tant seleccionar un fitxer com arrossegar-lo a la zona.
  fileInput.addEventListener("change", event => {
    if (event.target.files[0]) acceptFile(event.target.files[0]);
  });
  ["dragenter", "dragover"].forEach(type => dropZone.addEventListener(type, event => {
    event.preventDefault(); dropZone.classList.add("dragging");
  }));
  ["dragleave", "drop"].forEach(type => dropZone.addEventListener(type, event => {
    event.preventDefault(); dropZone.classList.remove("dragging");
  }));
  dropZone.addEventListener("drop", event => {
    const file = event.dataTransfer.files[0];
    if (file) acceptFile(file);
  });

  function generateGuides() {
    if (!source) return;
    generateButton.disabled = true;
    $("status").textContent = i18n.t("statusWorking");

    // Deixa que el navegador pinte l'estat "Generant..." abans de calcular.
    requestAnimationFrame(() => {
      try {
        const d = Number(detail.value), c = Number(contrast.value), style = styleSelect.value;
        outputs = {
          lines: AquarellaLines(source, d, c),
          values: AquarellaSketch(source, d, c),
          watercolor: AquarellaWatercolor(source, d, c, style)
        };
        $("status").textContent = i18n.t("statusDone");
        emptyState.hidden = true;
        preview.hidden = false;
        $("previewCaption").hidden = false;
        showView(activeView);
      } catch (error) {
        $("status").textContent = i18n.t("statusError");
        console.error("Aquarel·la Guide:", error);
      } finally {
        generateButton.disabled = false;
      }
    });
  }

  function showView(view) {
    activeView = view;
    document.querySelectorAll(".tab").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.view === view);
    });
    const output = outputs[view];
    if (!output) return;

    preview.width = output.width;
    preview.height = output.height;
    preview.getContext("2d").drawImage(output, 0, 0);
    $("captionTitle").textContent = view === "watercolor"
      ? i18n.t(styleSelect.value === "natural" ? "naturalGuide" : "simpleGuide")
      : i18n.t(viewText[view].title);
    $("description").textContent = i18n.t(viewText[view].description);
    $("dimensions").textContent = `${output.width} × ${output.height} px`;
    downloadButton.disabled = false;
  }

  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => showView(tab.dataset.view));
  });

  // Descarrega la guia seleccionada com a imatge PNG.
  downloadButton.addEventListener("click", () => {
    const output = outputs[activeView];
    if (!output) return;
    const a = document.createElement("a");
    a.href = output.toDataURL("image/png");
    a.download = `${currentFileName}-${i18n.t(viewText[activeView].filename)}.png`;
    a.click();
  });

  // Controls que obliguen a regenerar els resultats.
  generateButton.addEventListener("click", generateGuides);
  styleSelect.addEventListener("change", () => { updateStyleDescription(); if (source) generateGuides(); });
  detail.addEventListener("input", updateRangeLabels);
  contrast.addEventListener("input", updateRangeLabels);

  // Selector d'idioma: tradueix la interfície sense recarregar la pàgina.
  $("languageSelect").addEventListener("change", event => {
    i18n.setLanguage(event.target.value);
    updateDynamicTexts();
    if (!source) $("status").textContent = i18n.t("waiting");
  });

  // Ajuda modal: obrir, tancar i tancar amb Escape.
  const helpModal = $("helpModal");
  function closeHelp() { helpModal.hidden = true; $("helpBtn").focus(); }
  $("helpBtn").addEventListener("click", () => { helpModal.hidden = false; $("closeHelp").focus(); });
  $("closeHelp").addEventListener("click", closeHelp);
  $("doneHelp").addEventListener("click", closeHelp);
  helpModal.addEventListener("click", event => { if (event.target === helpModal) closeHelp(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && !helpModal.hidden) closeHelp(); });

  // Marca i idioma inicials, definits a js/config.js.
  $("brandName").textContent = config.brandName;
  $("brandMark").textContent = config.brandMark;
  $("footerBrand").textContent = config.brandName.toLocaleUpperCase();
  $("languageSelect").value = config.defaultLanguage;
  i18n.setLanguage(config.defaultLanguage);
  updateDynamicTexts();
})();
