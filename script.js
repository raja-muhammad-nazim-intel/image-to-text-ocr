const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const previewImage = document.getElementById("previewImage");
const dropPrompt = document.querySelector(".drop-zone__prompt");
const analyzeBtn = document.getElementById("analyzeBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const resultText = document.getElementById("resultText");
const progressWrap = document.getElementById("progressWrap");
const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");

let selectedFile = null;

function setPreview(file) {
  if (!file || !file.type.startsWith("image/")) {
    alert("Please select a valid image file.");
    return;
  }
  selectedFile = file;
  const url = URL.createObjectURL(file);
  previewImage.src = url;
  previewImage.hidden = false;
  dropPrompt.hidden = true;
  analyzeBtn.disabled = false;
  clearBtn.disabled = false;
  resultText.value = "";
  copyBtn.disabled = true;
}

function resetAll() {
  selectedFile = null;
  fileInput.value = "";
  previewImage.src = "";
  previewImage.hidden = true;
  dropPrompt.hidden = false;
  analyzeBtn.disabled = true;
  clearBtn.disabled = true;
  copyBtn.disabled = true;
  resultText.value = "";
  progressWrap.hidden = true;
  progressFill.style.width = "0%";
}

fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) setPreview(file);
});

["dragenter", "dragover"].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add("drag-over");
  });
});

["dragleave", "drop"].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove("drag-over");
  });
});

dropZone.addEventListener("drop", (e) => {
  const file = e.dataTransfer.files[0];
  if (file) setPreview(file);
});

clearBtn.addEventListener("click", resetAll);

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(resultText.value);
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
  } catch (err) {
    alert("Could not copy text: " + err.message);
  }
});

analyzeBtn.addEventListener("click", async () => {
  if (!selectedFile) return;

  analyzeBtn.disabled = true;
  clearBtn.disabled = true;
  copyBtn.disabled = true;
  progressWrap.hidden = false;
  progressFill.style.width = "0%";
  progressLabel.textContent = "Loading OCR engine...";
  resultText.value = "";

  try {
    const { data } = await Tesseract.recognize(selectedFile, "eng", {
      logger: (m) => {
        if (m.status && typeof m.progress === "number") {
          const pct = Math.round(m.progress * 100);
          progressFill.style.width = pct + "%";
          progressLabel.textContent = `${m.status} (${pct}%)`;
        }
      },
    });

    resultText.value = data.text.trim() || "(No text detected in this image.)";
    copyBtn.disabled = !data.text.trim();
  } catch (err) {
    resultText.value = "Error during transcription: " + err.message;
  } finally {
    analyzeBtn.disabled = false;
    clearBtn.disabled = false;
    progressLabel.textContent = "Done";
  }
});
