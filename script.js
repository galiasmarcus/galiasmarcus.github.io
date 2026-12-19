(() => {
  const html = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const toastEl = document.getElementById("toast");
  const yearEl = document.getElementById("year");
  const backToTopBtn = document.getElementById("back-to-top");

  // 1. Dynamic Copyright Year
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Toast Notification Helper
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  // 3. Mobile-Safe Clipboard Copy Helper
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to textarea fallback
      }
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  // 4. Theme Persistence + Mobile Browser Theme-Color Sync
  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "light" ? "#faf8f7" : "#0a090a");
    }
  }

  try {
    const savedTheme = localStorage.getItem("mvg-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      applyTheme(savedTheme);
    }
  } catch {
    // Ignore storage access errors in strict privacy modes
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = html.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("mvg-theme", next);
      } catch {
        // Ignore
      }
      showToast(next === "dark" ? "Dark theme enabled" : "Light theme enabled");
    });
  }

  // 5. Mobile Navigation Menu (Click-Outside & Escape Support)
  function closeMenu() {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = primaryNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (e) => {
      if (
        primaryNav.classList.contains("open") &&
        !primaryNav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }

  // 6. Scroll-Spy Active Nav Link + Back-to-Top Button
  const navLinks = Array.from(document.querySelectorAll(".nav a[href^='#']"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateScrollUI() {
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", window.scrollY > 420);
    }

    const scrollPos = window.scrollY + 140;
    let activeId = "";
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) {
        activeId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute("href").slice(1);
      link.classList.toggle("active", target === activeId);
    });
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 7. Subtle Scroll Reveal (Progressive Enhancement)
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length > 0) {
    html.classList.add("js-enhanced");
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
  }

  // 8. Project Category Filter
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";

      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const shouldShow = filter === "all" || categories.includes(filter);
        card.classList.toggle("hidden", !shouldShow);
      });
    });
  });

  // 9. Project Inquiry Buttons -> Prefill Contact Form & Scroll
  const subjectInput = document.getElementById("sender-subject");
  const messageInput = document.getElementById("sender-message");
  const nameInput = document.getElementById("sender-name");
  const contactSection = document.getElementById("contact");

  document.querySelectorAll("[data-inquire]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const projectName = btn.getAttribute("data-inquire") || "your project";
      if (subjectInput) {
        subjectInput.value = `Inquiry: ${projectName}`;
      }
      if (messageInput && !messageInput.value.trim()) {
        messageInput.value = `Hi Marcus, I'd like to learn more about "${projectName}".`;
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      }
      if (nameInput) {
        setTimeout(() => nameInput.focus(), 350);
      }
      showToast(`Prefilled inquiry for ${projectName}`);
    });
  });

  // 10. Copy-to-Clipboard Buttons (Email & Phone)
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      const copied = await copyText(value);
      showToast(copied ? `Copied: ${value}` : `Email/Phone: ${value}`);
    });
  });

  // 11. Print / Save Resume as PDF
  const printButtons = [
    document.getElementById("hero-print-resume"),
    document.getElementById("print-resume-btn"),
  ].filter(Boolean);

  printButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      window.print();
    });
  });

  // 12. Photo Lightbox Modal
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCloseBtn = document.getElementById("lightbox-close");
  let lastFocusedEl = null;

  function openLightbox(src, caption, alt) {
    if (!lightbox || !lightboxImg) return;
    lastFocusedEl = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || caption || "Photo preview";
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || "";
    }
    lightbox.hidden = false;
    document.body.classList.add("modal-open");
    if (lightboxCloseBtn) {
      lightboxCloseBtn.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll(".lightbox-trigger").forEach((trigger) => {
    const activate = () => {
      const img = trigger.querySelector("img");
      const src = trigger.getAttribute("data-lightbox-src") || (img ? img.src : "");
      const caption = trigger.getAttribute("data-lightbox-caption") || "";
      const alt = img ? img.alt : caption;
      if (src) openLightbox(src, caption, alt);
    };

    trigger.addEventListener("click", activate);
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  });

  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener("click", closeLightbox);
  }

  document.querySelectorAll("[data-lightbox-close]").forEach((el) => {
    el.addEventListener("click", closeLightbox);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      closeMenu();
    }
  });

  // 13. Contact Form Validation + Mailto + Copy Fallback
  const contactForm = document.getElementById("contact-form");
  const emailInput = document.getElementById("sender-email");
  const formError = document.getElementById("form-error");
  const copyMessageBtn = document.getElementById("copy-message-btn");

  function validateForm() {
    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const subject = subjectInput?.value.trim() || "Portfolio Inquiry";
    const message = messageInput?.value.trim() || "";

    if (!name) {
      if (formError) formError.textContent = "Please enter your name.";
      nameInput?.focus();
      return null;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (formError) formError.textContent = "Please enter a valid email address.";
      emailInput?.focus();
      return null;
    }
    if (!message) {
      if (formError) formError.textContent = "Please enter a short message.";
      messageInput?.focus();
      return null;
    }

    if (formError) formError.textContent = "";
    return { name, email, subject, message };
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = validateForm();
      if (!data) return;

      const body = `Hi Marcus,\n\n${data.message}\n\n---\nFrom: ${data.name} (${data.email})`;
      const mailtoUrl = `mailto:galias.marcus07@gmail.com?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;
      showToast("Opening your email app...");
    });
  }

  if (copyMessageBtn) {
    copyMessageBtn.addEventListener("click", async () => {
      const data = validateForm();
      if (!data) return;

      const formatted = `To: galias.marcus07@gmail.com\nSubject: ${data.subject}\n\nHi Marcus,\n\n${data.message}\n\n---\nFrom: ${data.name} (${data.email})`;
      const copied = await copyText(formatted);
      showToast(copied ? "Message & email copied — paste into Gmail!" : "Could not copy automatically.");
    });
  }
})();
