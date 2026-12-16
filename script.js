
  const input = document.getElementById("fileInput");
  const box = document.getElementById("result");
  const img = document.getElementById("preview");
  
  const nameText = document.getElementById("fileName");
  const typeText = document.getElementById("fileType");
  const sizeText = document.getElementById("fileSize");
  const sizePxText = document.getElementById("fileDimensions");
  const dateText = document.getElementById("fileModified");
  const metaText = document.getElementById("metaResult");

  const apps = [
    "photoshop", "canva", "gimp", "lightroom", "snapseed", "picsart",
    "pixlr", "paint.net", "affinity", "figma", "illustrator", "photopea"
  ];

  function clearOldImage() {
    if (img.src.startsWith("blob:")) {
      URL.revokeObjectURL(img.src);
    }
  }

  function clearAll() {
    box.hidden = true;
    clearOldImage();
    img.removeAttribute("src");
    img.alt = "Preview of your image";

    nameText.textContent = "";
    typeText.textContent = "";
    sizeText.textContent = "";
    sizePxText.textContent = "";
    dateText.textContent = "";
    metaText.textContent = "";
    metaText.className = "";
  }

  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    if (!file) {
      clearAll();
      return;
    }

    if (!file.type.startsWith("image/")) {
      clearAll();
      box.hidden = false;
      nameText.textContent = "Please choose an image file.";
      return;
    }

    const kbSize = (file.size / 1024).toFixed(1);
    const lastDate = new Date(file.lastModified).toLocaleString();

    nameText.textContent = `Name: ${file.name}`;
    typeText.textContent = `Type: ${file.type}`;
    sizeText.textContent = `Size: ${kbSize} KB`;
    dateText.textContent = `Last modified: ${lastDate}`;
    sizePxText.textContent = "Dimensions: loading...";

    clearOldImage();
    img.src = URL.createObjectURL(file);

    img.onload = () => {
      sizePxText.textContent = `Dimensions: ${img.naturalWidth} x ${img.naturalHeight} px`;
    };

    img.onerror = () => {
      sizePxText.textContent = "Dimensions: could not load image";
    };

    box.hidden = false;

    metaText.textContent = "Metadata: checking...";
    metaText.className = "neutral";

    let data = null;
    try {
      data = await exifr.parse(file, true);
    } catch {
      data = null;
    }

    if (!data) {
      metaText.textContent = "Metadata: none found. This is normal for screenshots, and metadata can be removed, so it proves nothing either way.";
      return;
    }

    const rawData = JSON.stringify(data).toLowerCase();
    const matchedApps = apps.filter(app => rawData.includes(app));

    if (matchedApps.length > 0) {
      metaText.textContent = `Metadata: SUSPICIOUS. Editing software found: ${matchedApps.join(", ")}`;
      metaText.className = "suspicious";
    } else {
      metaText.textContent = "Metadata: found, and no editing software named. This is a weak signal only.";
      metaText.className = "clean";
    }
  });

  window.addEventListener("beforeunload", clearOldImage);
