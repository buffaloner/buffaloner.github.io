function printResumePDF() {
  window.print();
}

function injectPDFButton() {
  // Try to find the exact password input field used by the encryptcontent plugin
  const path = window.location.pathname;
  const isHomepage = path === "/" || path === "/index.html";
  const passwordField = document.getElementById("mkdocs-content-password");
  if (isHomepage) {
    // Remove the button if it was previously injected (e.g., via navigation.instant)
    const existingBtn = document.querySelector("#download-pdf-btn"); // match your button's ID/class
    if (existingBtn) existingBtn.remove();
    return;
  }  
  // If the password field exists, the page is still locked. Remove button if it exists.
  if (passwordField) {
    const existingBtn = document.getElementById("dynamic-pdf-btn");
    if (existingBtn) existingBtn.remove();
    return false; // Tell the poller we are not ready yet
  }

  // The password field is gone (decrypted). Now find the content container.
  // The plugin usually creates #mkdocs-decrypted-content, but we fallback to .md-content
  const target = document.getElementById("mkdocs-decrypted-content") || document.querySelector(".md-content");
  
  if (target && !document.getElementById("dynamic-pdf-btn")) {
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
    
    return true; // Tell the poller we successfully injected the button
  }
  
  return false;
}

// Bulletproof Poller: Check the DOM state every 500ms
const pdfCheckInterval = setInterval(() => {
  const isInjected = injectPDFButton();
  
  // If the button was successfully injected, stop checking to save memory
  if (isInjected) {
    clearInterval(pdfCheckInterval);
  }
}, 500);
