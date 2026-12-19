const fileInput = document.getElementById("fileInput");
const resultBox = document.getElementById("result");
const previewImg = document.getElementById("preview");

const nameLine = document.getElementById("fileName");
const typeLine = document.getElementById("fileType");
const sizeLine = document.getElementById("fileSize");
const dimsLine = document.getElementById("fileDimensions");
const modifiedLine = document.getElementById("fileModified");
const metaLine = document.getElementById("metaResult");
const reasonsList = document.getElementById("reasons");

const EDITING_APPS = [
  "photoshop", "canva", "gimp", "lightroom", "snapseed", "picsart",
  "pixlr", "paint.net", "affinity", "figma", "illustrator", "photopea",
  "adobe", "pixelmator", "corel", "acdsee"
];

const SOFTWARE_FIELDS = [
  "Software", "CreatorTool", "Producer", "Application",
  "ProcessingSoftware", "HostComputer", "HistorySoftwareAgent"
];

function releasePreview() {
  if (previewImg.src.startsWith("blob:")) {
    URL.revokeObjectURL(previewImg.src);
  }
}

function resetEverything() {
  resultBox.hidden = true;
  releasePreview();
  previewImg.removeAttribute("src");
  previewImg.alt = "Preview of your image";

  nameLine.textContent = "";
  typeLine.textContent = "";
  sizeLine.textContent = "";
  dimsLine.textContent = "";
  modifiedLine.textContent = "";
  metaLine.textContent = "";
  metaLine.className = "";
  reasonsList.innerHTML = "";
}

function addReason(text, kind) {
  const li = document.createElement("li");
  li.textContent = text;
  if (kind) li.className = kind;
  reasonsList.appendChild(li);
}

function collectStrings(obj, out = []) {
  if (obj == null) return out;

  if (typeof obj === "string") {
    out.push(obj);
    return out;
  }

  if (obj instanceof Date) {
    out.push(obj.toISOString());
    return out;
  }

  if (Array.isArray(obj)) {
    for (const item of obj) collectStrings(item, out);
    return out;
  }

  if (typeof obj === "object") {
    for (const value of Object.values(obj)) collectStrings(value, out);
  }

  return out;
}

function findField(data, fieldName) {
  if (!data || typeof data !== "object") return undefined;
  const wanted = fieldName.toLowerCase();

  for (const [key, value] of Object.entries(data)) {
    if (key.toLowerCase() === wanted) return value;

    if (value && typeof value === "object" && !(value instanceof Date)) {
      const nested = findField(value, fieldName);
      if (nested !== undefined) return nested;
    }
  }

  return undefined;
}

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return isNaN(value) ? null : value;

  const parsed = new Date(value);
  return isNaN(parsed) ? null : parsed;
}

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];

  if (!file) {
    resetEverything();
    return;
  }

  if (!file.type.startsWith("image/")) {
    resetEverything();
    resultBox.hidden = false;
    nameLine.textContent = "Please choose an image file.";
    return;
  }

  const kbSize = (file.size / 1024).toFixed(1);
  const fileModifiedDate = new Date(file.lastModified);

  nameLine.textContent = `Name: ${file.name}`;
  typeLine.textContent = `Type: ${file.type}`;
  sizeLine.textContent = `Size: ${kbSize} KB`;
  modifiedLine.textContent = `Last modified: ${fileModifiedDate.toLocaleString()}`;
  dimsLine.textContent = "Dimensions: loading...";

  releasePreview();
  previewImg.src = URL.createObjectURL(file);

  previewImg.onload = () => {
    dimsLine.textContent = `Dimensions: ${previewImg.naturalWidth} x ${previewImg.naturalHeight} px`;
  };

  previewImg.onerror = () => {
    dimsLine.textContent = "Dimensions: could not load image";
  };

  resultBox.hidden = false;

  metaLine.textContent = "Metadata: checking...";
  metaLine.className = "neutral";
  reasonsList.innerHTML = "";

  let data = null;
  try {
    data = await exifr.parse(file, true);
  } catch {
    data = null;
  }

  if (!data) {
    metaLine.textContent = "Metadata: none found. This is normal for screenshots, and metadata can be removed, so it proves nothing either way.";
    metaLine.className = "neutral";
    addReason("No readable metadata was found in this file.", "neutral");
    return;
  }

  const allStrings = collectStrings(data);
  const joined = allStrings.join(" ").toLowerCase();

  let suspicious = false;

  for (const field of SOFTWARE_FIELDS) {
    const value = findField(data, field);
    if (!value) continue;

    const text = collectStrings(value).join(" ").toLowerCase();
    const hit = EDITING_APPS.find(app => text.includes(app));

    if (hit) {
      suspicious = true;
      addReason(`"${field}" mentions editing software: ${hit}.`, "suspicious");
    } else {
      addReason(`"${field}" is present: ${collectStrings(value).join(", ")}.`, "neutral");
    }
  }

  const strayHits = EDITING_APPS.filter(app => joined.includes(app));
  if (strayHits.length > 0 && !suspicious) {
    suspicious = true;
    addReason(`Editing software name found in metadata: ${strayHits.join(", ")}.`, "suspicious");
  }

  const make = findField(data, "Make");
  const model = findField(data, "Model");

  if (!make && !model) {
    addReason("No camera make or model recorded. Normal for screenshots, exports and edited files.", "weak");
  } else {
    addReason(`Camera recorded: ${[make, model].filter(Boolean).join(" ")}.`, "clean");
  }

  const taken = toDate(findField(data, "DateTimeOriginal") || findField(data, "CreateDate"));
  const digitized = toDate(findField(data, "DateTimeDigitized"));
  const modified = toDate(findField(data, "ModifyDate"));

  if (taken && modified && modified.getTime() < taken.getTime()) {
    suspicious = true;
    addReason(
      `"Modified" date (${modified.toLocaleString()}) is earlier than the capture date (${taken.toLocaleString()}).`,
      "suspicious"
    );
  } else if (taken && modified) {
    addReason(
      `Capture date: ${taken.toLocaleString()}; last modified: ${modified.toLocaleString()}.`,
      "neutral"
    );
  }

  if (taken && digitized && digitized.getTime() < taken.getTime()) {
    addReason("Digitized date is earlier than the capture date, which is unusual.", "suspicious");
    suspicious = true;
  }

  if (modified && Math.abs(fileModifiedDate.getTime() - modified.getTime()) > 1000 * 60 * 60 * 24) {
    addReason(
      "The file's last-modified date and the metadata modified date don't match (can happen on copy).",
      "weak"
    );
  }

  if (suspicious) {
    metaLine.textContent = "Metadata: SUSPICIOUS. Signs of editing were found — see the reasons below.";
    metaLine.className = "suspicious";
  } else {
    metaLine.textContent = "Metadata: found, no editing software named. This is a weak signal only.";
    metaLine.className = "clean";
  }
});

window.addEventListener("beforeunload", releasePreview);
