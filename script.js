/* ==========================================================================
   KRISHIKA R — PORTFOLIO SCRIPT
   Handles: mobile nav, active-link highlighting on scroll, scroll-reveal
   animations, back-to-top button, and contact form validation.
   No external libraries — plain DOM APIs only.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  setYear();
  setupMobileNav();
  setupScrollReveal();
  setupActiveNavLink();
  setupBackToTop();
  setupContactForm();
});

/* ---------------------------------- */
/* Footer year                        */
/* ---------------------------------- */
function setYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------------------------------- */
/* Mobile navigation menu             */
/* ---------------------------------- */
function setupMobileNav() {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  // Close the mobile menu whenever a nav link is used
  links.querySelectorAll("[data-nav]").forEach((link) => {
    link.addEventListener("click", () => {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    });
  });
}

/* ---------------------------------- */
/* Scroll-reveal animations           */
/* Adds [data-reveal] to elements at runtime, then reveals them as they   */
/* enter the viewport using IntersectionObserver (efficient, no scroll    */
/* event listeners needed).                                               */
/* ---------------------------------- */
function setupScrollReveal() {
  const targets = document.querySelectorAll(
    ".stat-card, .edu-card, .skill-layer, .timeline__item, .project-card, .cert-block, .contact__info, .contact-form"
  );

  targets.forEach((el, i) => {
    el.setAttribute("data-reveal", "");
    // Small stagger so grids/lists feel choreographed rather than instant
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 0.08}s`;
  });

  // If IntersectionObserver isn't supported, just show everything
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

/* ---------------------------------- */
/* Active nav link on scroll          */
/* ---------------------------------- */
function setupActiveNavLink() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav__link[data-nav]");
  if (!sections.length || !navLinks.length) return;

  const linkFor = (id) =>
    document.querySelector(`.nav__link[href="#${id}"]`);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const link = linkFor(entry.target.id);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach((l) => l.classList.remove("is-active"));
          link.classList.add("is-active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------------------------------- */
/* Back-to-top button                 */
/* ---------------------------------- */
function setupBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  window.addEventListener(
    "scroll",
    throttle(() => {
      btn.classList.toggle("is-visible", window.scrollY > 500);
    }, 150)
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* Simple throttle so the scroll listener above doesn't fire excessively */
function throttle(fn, wait) {
  let lastCall = 0;
  return (...args) => {
    const now = Date.now();
    if (now - lastCall >= wait) {
      lastCall = now;
      fn(...args);
    }
  };
}

/* ---------------------------------- */
/* Contact form validation            */
/* Client-side only. No data is sent anywhere — see the note in the form  */
/* itself and the README for how to wire up a real backend or form       */
/* service (Formspree / EmailJS / your own API).                          */
/* ---------------------------------- */
function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const status = document.getElementById("formStatus");

  const fields = {
    name: { el: document.getElementById("name"), errorEl: document.getElementById("nameError") },
    email: { el: document.getElementById("email"), errorEl: document.getElementById("emailError") },
    subject: { el: document.getElementById("subject"), errorEl: document.getElementById("subjectError") },
    message: { el: document.getElementById("message"), errorEl: document.getElementById("messageError") },
  };

  const validators = {
    name: (value) => (value.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters)."),
    email: (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Please enter a valid email address.",
    subject: (value) => (value.trim().length >= 3 ? "" : "Please add a short subject."),
    message: (value) => (value.trim().length >= 10 ? "" : "Message should be at least 10 characters."),
  };

  function validateField(key) {
    const { el, errorEl } = fields[key];
    const errorMessage = validators[key](el.value);
    const fieldWrapper = el.closest(".form-field");

    if (errorMessage) {
      fieldWrapper.classList.add("has-error");
      errorEl.textContent = errorMessage;
      el.setAttribute("aria-invalid", "true");
    } else {
      fieldWrapper.classList.remove("has-error");
      errorEl.textContent = "";
      el.removeAttribute("aria-invalid");
    }
    return !errorMessage;
  }

  // Validate a field as the user leaves it, for quicker feedback
  Object.keys(fields).forEach((key) => {
    fields[key].el.addEventListener("blur", () => validateField(key));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const results = Object.keys(fields).map(validateField);
    const isValid = results.every(Boolean);

    if (!isValid) {
      status.textContent = "Please fix the highlighted fields and try again.";
      status.style.color = "#f87171";
      return;
    }

    // No backend is connected yet — this only confirms the data is valid.
    // Wire this up to Formspree, EmailJS, or your own API endpoint to
    // actually deliver the message (see the setup instructions).
    status.style.color = "var(--accent-cyan)";
    status.textContent = "Thanks! This form isn't connected to a backend yet, so nothing was sent — see the setup instructions to enable real delivery.";
    form.reset();
  });
}
