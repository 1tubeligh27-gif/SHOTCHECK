(function () {
  "use strict";

  const fileInput      = document.getElementById("fileInput");
  const resultSection  = document.getElementById("result");
  const preview        = document.getElementById("preview");
  const fileNameEl     = document.getElementById("fileName");
  const fileTypeEl     = document.getElementById("fileType");
  const fileSizeEl     = document.getElementById("fileSize");
  const fileDimensions = document.getElementById("fileDimensions");
  const fileModifiedEl = document.getElementById("fileModified");
  const metaResultEl   = document.getElementById("metaResult");

  const EDITORS = [
    "photoshop", "canva", "gimp", "lightroom", "snapseed", "picsart",
    "pixlr", "paint.net", "affinity", "figma", "illustrator", "photopea"
  ];


  function revokePreviewUrl() {
    if (preview.src && preview.src.startsWith("blob:")) {
      URL.revokeObjectURL(preview.src);
    }
  }


  function resetResult() {
    resultSection.hidden = true;
    revokePreviewUrl();
    preview.removeAttribute("src");
    preview.alt = "Preview of your image";

    fileNameEl.textContent     = "";
    fileTypeEl.textContent     = "";
    fileSizeEl.textContent     = "";
    fileDimensions.textContent = "";
    fileModifiedEl.textContent = "";
    metaResultEl.textContent   = "";
    metaResultEl.className     = "";
  }



  fileInput.addEventListener("change", async function () {
    const file = fileInput.files && fileInput.files[0];
    if (!file) {
      resetResult();
      return;
    }

  
    if (!file.type.startsWith("image/")) {
      resetResult();

      resultSection.hidden = false;
      fileNameEl.textContent = "Please choose an image file.";
      return;
    }

    fileNameEl.textContent = "Name: " + file.name;
    fileTypeEl.textContent = "Type: " + file.type;
    fileSizeEl.textContent = "Size: " + (file.size / 1024).toFixed(1) + " KB";
    fileModifiedEl.textContent =
      "Last modified: " + new Date(file.lastModified).toLocaleString();

  
    fileDimensions.textContent = "Dimensions: loading...";

    revokePreviewUrl();
    preview.src = URL.createObjectURL(file);

    preview.onload = function () {
      fileDimensions.textContent =
        "Dimensions: " + preview.naturalWidth + " x " +
        preview.naturalHeight + " px";
    };

    preview.onerror = function () {
      fileDimensions.textContent = "Dimensions: could not load image";
    };

    resultSection.hidden = false;

    metaResultEl.textContent = "Metadata: checking...";
    metaResultEl.className   = "neutral";

    let meta = null;
    try {
      meta = await exifr.parse(file, true);
    } catch (error) {
      meta = null;
    }

    if (!meta) {
      metaResultEl.textContent =
        "Metadata: none found. This is normal for screenshots, and metadata " +
        "can be removed, so it proves nothing either way.";
      metaResultEl.className = "neutral";
      return;
    }

    const metaText = JSON.stringify(meta).toLowerCase();
    const found = EDITORS.filter(function (name) {
      return metaText.includes(name);
    });

    if (found.length > 0) {
      metaResultEl.textContent =
        "Metadata: SUSPICIOUS. Editing software found: " + found.join(", ");
      metaResultEl.className = "suspicious";
    } else {
      metaResultEl.textContent =
        "Metadata: found, and no editing software named. " +
        "This is a weak signal only.";
      metaResultEl.className = "clean";
    }
  });


  window.addEventListener("beforeunload", revokePreviewUrl);
})();
