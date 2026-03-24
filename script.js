/* ═══════════════════════════════════════════════════
   ATELIER NOIR — JavaScript
   Sections:
     1. Dark Mode Toggle
     2. Navbar Scroll Behaviour
     3. Mobile Menu Toggle
     4. Scroll Reveal Animation
     5. Style Selector (Order Form)
     6. Photo Upload & Preview
     7. Drag & Drop Upload
     8. Order Form Submission
     9. Init (run on DOMContentLoaded)
═══════════════════════════════════════════════════ */

"use strict";

/* ─────────────────────────────────────────
   1. DARK MODE TOGGLE
   Reads from localStorage so the preference
   persists across page visits.
───────────────────────────────────────── */
function initDarkMode() {
  const html      = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");

  // Read saved preference (default: light)
  const saved = localStorage.getItem("theme") || "light";
  html.setAttribute("data-theme", saved);

  toggleBtn.addEventListener("click", () => {
    const current = html.getAttribute("data-theme");
    const next    = current === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });
}


/* ─────────────────────────────────────────
   2. NAVBAR SCROLL BEHAVIOUR
   Adds a "scrolled" class when the user
   scrolls down — triggers a background fill.
───────────────────────────────────────── */
function initNavbar() {
  const navbar = document.getElementById("navbar");

  const onScroll = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 20);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // Run once on load
}


/* ─────────────────────────────────────────
   3. MOBILE MENU TOGGLE
   Hamburger button opens/closes the nav links.
───────────────────────────────────────── */
function initMobileMenu() {
  const hamburger = document.getElementById("hamburger");
  const navLinks  = document.getElementById("navLinks");

  hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", isOpen);
    hamburger.setAttribute("aria-expanded", isOpen);
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("open");
    });
  });

  // Close menu when clicking outside
  document.addEventListener("click", (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove("open");
      hamburger.classList.remove("open");
    }
  });
}


/* ─────────────────────────────────────────
   4. SCROLL REVEAL ANIMATION
   Uses IntersectionObserver to fade in
   elements with the "reveal" class as they
   enter the viewport.
───────────────────────────────────────── */
function initScrollReveal() {
  const revealEls = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    // Fallback: show everything immediately
    revealEls.forEach(el => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // Animate once
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach(el => observer.observe(el));

  // Also observe section children that we want to stagger
  document.querySelectorAll(
    ".step, .gallery-card, .price-card, .testimonial-card, .contact-card"
  ).forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.07}s`;
    el.classList.add("reveal");
    observer.observe(el);
  });
}


/* ─────────────────────────────────────────
   5. STYLE SELECTOR (ORDER FORM)
   Highlights the selected drawing style button.
───────────────────────────────────────── */
function initStyleSelector() {
  const selector = document.getElementById("styleSelector");
  if (!selector) return;

  const buttons = selector.querySelectorAll(".style-btn");

  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active from all, add to clicked
      buttons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });
}


/* ─────────────────────────────────────────
   6. PHOTO UPLOAD & PREVIEW
   When a file is selected (via input or drop),
   we show a loading spinner briefly, then
   display the image preview.
───────────────────────────────────────── */
function initUpload() {
  const photoInput   = document.getElementById("photoInput");
  const uploadArea   = document.getElementById("uploadArea");
  const uploadPrompt = document.getElementById("uploadPrompt");
  const uploadPreview = document.getElementById("uploadPreview");
  const previewImg   = document.getElementById("previewImg");
  const uploadLoading = document.getElementById("uploadLoading");
  const browseBtn    = document.getElementById("browseBtn");
  const changePhoto  = document.getElementById("changePhoto");

  if (!photoInput) return;

  // Open file picker when clicking "browse files" or the upload area prompt
  browseBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    photoInput.click();
  });

  uploadArea.addEventListener("click", (e) => {
    // Clicking the area (not the change-photo button) opens file picker
    if (!uploadPreview.contains(e.target) || e.target === uploadArea) {
      if (uploadPrompt.style.display !== "none") {
        photoInput.click();
      }
    }
  });

  // "Change photo" button inside preview
  changePhoto.addEventListener("click", (e) => {
    e.stopPropagation();
    photoInput.click();
  });

  // File selected via input
  photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];
    if (file) handleFile(file);
  });

  // ── Handle selected file ──────────────────
  function handleFile(file) {
    // Validate: image type
    if (!file.type.startsWith("image/")) {
      alert("Please choose a valid image file (JPEG, PNG, or WEBP).");
      return;
    }

    // Validate: max size 10 MB
    const maxMB = 10;
    if (file.size > maxMB * 1024 * 1024) {
      alert(`Image must be smaller than ${maxMB} MB.`);
      return;
    }

    // Show preview area, hide prompt
    uploadPrompt.style.display = "none";
    uploadPreview.hidden = false;

    // Show loading spinner for 0.8s (simulates upload processing)
    uploadLoading.hidden = false;

    const reader = new FileReader();
    reader.onload = (e) => {
      // After short delay, show the image
      setTimeout(() => {
        previewImg.src = e.target.result;
        uploadLoading.hidden = true;
      }, 800);
    };
    reader.readAsDataURL(file);
  }

  return handleFile; // exported for drag & drop
}


/* ─────────────────────────────────────────
   7. DRAG & DROP UPLOAD
   Allows dragging an image onto the upload
   zone as an alternative to clicking.
───────────────────────────────────────── */
function initDragDrop(handleFile) {
  const uploadArea = document.getElementById("uploadArea");
  if (!uploadArea || !handleFile) return;

  // Visual feedback on drag over
  uploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadArea.classList.add("drag-over");
  });

  uploadArea.addEventListener("dragleave", () => {
    uploadArea.classList.remove("drag-over");
  });

  // Handle dropped file
  uploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadArea.classList.remove("drag-over");

    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  });
}


/* ─────────────────────────────────────────
   8. ORDER FORM SUBMISSION
   Validates fields, simulates a 1.5s network
   request, then shows the success message.
───────────────────────────────────────── */
function initOrderForm() {
  const submitBtn   = document.getElementById("submitBtn");
  const submitText  = document.getElementById("submitText");
  const submitLoader = document.getElementById("submitLoader");
  const formCard    = document.getElementById("orderForm");
  const successCard = document.getElementById("orderSuccess");

  if (!submitBtn) return;

  submitBtn.addEventListener("click", () => {
    // ── Read form values ──────────────────
    const name   = document.getElementById("clientName").value.trim();
    const email  = document.getElementById("clientEmail").value.trim();
    const style  = document.querySelector(".style-btn.active")?.dataset.value;
    const photo  = document.getElementById("photoInput").files[0];

    // ── Validation ───────────────────────
    if (!name) {
      shakeInput("clientName");
      alert("Please enter your name.");
      return;
    }

    if (!email || !isValidEmail(email)) {
      shakeInput("clientEmail");
      alert("Please enter a valid email address.");
      return;
    }

    if (!photo) {
      alert("Please upload a photo before ordering.");
      return;
    }

    // ── Show loading state ────────────────
    submitBtn.disabled = true;
    submitText.hidden  = true;
    submitLoader.hidden = false;

    // ── Simulate network request (1.5s) ───
    setTimeout(() => {
      // Hide the form, show success message
      formCard.style.display    = "none";
      successCard.hidden        = false;

      // Scroll to success card
      successCard.scrollIntoView({ behavior: "smooth", block: "center" });

      // Log order (in a real app, you'd POST to a backend here)
      console.log("Order submitted:", { name, email, style });
    }, 1500);
  });

  // ── Email validation helper ───────────
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // ── Shake animation for invalid fields ─
  function shakeInput(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.animation = "none";
    // Force reflow then add shake class
    el.offsetHeight;
    el.style.animation = "shake 0.4s ease";
    el.addEventListener("animationend", () => {
      el.style.animation = "";
    }, { once: true });
    el.focus();
  }
}

// Inject shake keyframes dynamically (avoids adding to CSS file)
(function injectShakeStyle() {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      20%      { transform: translateX(-6px); }
      40%      { transform: translateX(6px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(style);
})();


/* ─────────────────────────────────────────
   9. INIT — Run everything on DOM ready
───────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  initDarkMode();
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initStyleSelector();

  // initUpload returns the handleFile function so drag&drop can reuse it
  const handleFile = initUpload();
  initDragDrop(handleFile);
  initOrderForm();
});