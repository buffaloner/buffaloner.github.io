function printResumePDF() {
  window.print();
}

function managePDFButton() {
  const allowedPaths = ["/career/resume/"];
  const currentPath = window.location.pathname;
  const isResumePage = allowedPaths.some(
    (path) => currentPath === path || currentPath === `${path}index.html`
  );

  const existingBtn = document.getElementById("dynamic-pdf-btn");
  const passwordField = document.getElementById("mkdocs-content-password");

  // 1. Not on the resume page OR page is still locked -> remove button if present
  if (!isResumePage || passwordField) {
    if (existingBtn) existingBtn.remove();
    return false;
  }

  // 2. Already injected on the unlocked resume page -> nothing left to do
  if (existingBtn) return true;

  // 3. Find the decrypted container (or fallback) and inject the button
  const target =
    document.getElementById("mkdocs-decrypted-content") ||
    document.querySelector(".md-content");

  if (!target) return false;

  const btn = document.createElement("button");
  btn.id = "dynamic-pdf-btn";
  btn.innerText = "Save as PDF";
  btn.className = "md-button md-button--primary";
  btn.style.marginBottom = "1.5rem";
  btn.onclick = printResumePDF;

  const slot = document.getElementById("pdf-btn-slot");
  if (slot) {
    slot.appendChild(btn);
  } else {
    target.prepend(btn);
  }

  return true;
}

let pdfCheckInterval = null;

function initPDFButtonWatcher() {
  // Clear any existing poller from a previous page visit
  if (pdfCheckInterval) clearInterval(pdfCheckInterval);

  // Run immediately; if not ready yet (e.g. waiting for password), poll every 500ms
  if (!managePDFButton()) {
    pdfCheckInterval = setInterval(() => {
      if (managePDFButton()) {
        clearInterval(pdfCheckInterval);
        pdfCheckInterval = null;
      }
    }, 500);
  }
}

// Hook into Material's instant navigation (or standard DOMContentLoaded fallback)
if (typeof document$ !== "undefined") {
  document$.subscribe(initPDFButtonWatcher);
} else {
  document.addEventListener("DOMContentLoaded", initPDFButtonWatcher);
}