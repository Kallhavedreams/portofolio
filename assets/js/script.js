(() => {
  "use strict";

  const THEME_STORAGE_KEY = "fh-portfolio-theme";
  const DEFAULT_CONTACT_EMAIL = "fahmihaikal0905@gmail.com";
  const rootEl = document.documentElement;
  const bodyEl = document.body;

  /* ------------------------------------------------------------------------
     0. Pengaturan Privasi Profil (Sesuaikan sebelum website dipublikasikan)
     ------------------------------------------------------------------------
     birthInfoVisibility:
     - "year-only" : Hanya menampilkan tahun lahir ("2008") secara publik (default).
     - "hidden"    : Menyembunyikan seluruh informasi kelahiran dari tampilan publik.
     - "full"      : Menampilkan tanggal lahir lengkap ("9 Mei 2008").
     ------------------------------------------------------------------------ */
  const PROFILE_PRIVACY = {
    birthDateFull: "9 Mei 2008",
    birthDateYearOnly: "2008",
    birthInfoVisibility: "year-only",
  };

  const profileBirthRow = document.getElementById("profile-birth-row");
  const profileBirthValue = document.getElementById("profile-birth-value");

  function applyProfilePrivacySettings() {
    if (!profileBirthRow || !profileBirthValue) return;
    const mode = PROFILE_PRIVACY.birthInfoVisibility;

    if (mode === "hidden") {
      profileBirthRow.hidden = true;
      profileBirthValue.textContent = "";
      return;
    }

    profileBirthRow.hidden = false;
    profileBirthValue.textContent =
      mode === "full"
        ? PROFILE_PRIVACY.birthDateFull
        : PROFILE_PRIVACY.birthDateYearOnly;
  }

  applyProfilePrivacySettings();

  /* ------------------------------------------------------------------------
     1. Dark / Light Theme Toggle
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById("theme-toggle");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    rootEl.setAttribute("data-theme", resolved);

    if (themeColorMeta) {
      themeColorMeta.setAttribute(
        "content",
        resolved === "light" ? "#f8fafc" : "#090e1a"
      );
    }

    if (themeToggle) {
      const nextLabel =
        resolved === "dark" ? "Ganti ke tema terang" : "Ganti ke tema gelap";
      themeToggle.setAttribute("aria-label", nextLabel);
      themeToggle.setAttribute("title", nextLabel);
      themeToggle.setAttribute("aria-pressed", String(resolved === "light"));
    }
  }

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  applyTheme(getSavedTheme() || rootEl.getAttribute("data-theme") || "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = rootEl.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation, Header Scroll State, Progress Bar & Scroll Spy
     ------------------------------------------------------------------------ */
  const siteHeader = document.querySelector(".site-header");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const scrollProgressEl = document.getElementById("scroll-progress");

  function setNavOpen(isOpen) {
    if (!navToggle || !siteNav) return;
    navToggle.classList.toggle("is-open", isOpen);
    siteNav.classList.toggle("is-open", isOpen);
    bodyEl.classList.toggle("nav-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
    );
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (!siteNav.classList.contains("is-open")) return;
      if (siteHeader && !siteHeader.contains(event.target)) {
        setNavOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && siteNav.classList.contains("is-open")) {
        setNavOpen(false);
      }
    });
  }

  const trackedSections = navLinks
    .map((link) => {
      const targetId = link.getAttribute("href");
      if (!targetId || !targetId.startsWith("#")) return null;
      const section = document.querySelector(targetId);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  function updateHeaderAndSpy() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollY > 12);
    }

    if (scrollProgressEl) {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const percent =
        docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      scrollProgressEl.style.width = `${percent.toFixed(1)}%`;
    }

    if (trackedSections.length === 0) return;

    const offset = (siteHeader ? siteHeader.offsetHeight : 72) + 80;
    const isAtBottom =
      window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let activeEntry = null;

    if (isAtBottom) {
      activeEntry = trackedSections[trackedSections.length - 1];
    } else {
      trackedSections.forEach((entry) => {
        const top = entry.section.offsetTop - offset;
        if (scrollY >= top) {
          activeEntry = entry;
        }
      });
    }

    trackedSections.forEach((entry) => {
      entry.link.classList.toggle("is-active", entry === activeEntry);
    });
  }

  window.addEventListener("scroll", updateHeaderAndSpy, { passive: true });
  updateHeaderAndSpy();

  /* ------------------------------------------------------------------------
     3. Interactive Developer Profile Tabs (profil.json / ringkasan.txt)
     ------------------------------------------------------------------------ */
  const codeTabs = Array.from(document.querySelectorAll(".code-tab"));
  const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));

  function activateProfileTab(selectedTab) {
    const targetName = selectedTab.getAttribute("data-tab");

    codeTabs.forEach((tab) => {
      const isMatch = tab === selectedTab;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
      tab.setAttribute("tabindex", isMatch ? "0" : "-1");
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.getAttribute("data-panel") === targetName;
      panel.classList.toggle("is-active", isMatch);
      panel.hidden = !isMatch;
    });
  }

  codeTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateProfileTab(tab));

    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (index + direction + codeTabs.length) % codeTabs.length;
      const nextTab = codeTabs[nextIndex];
      activateProfileTab(nextTab);
      nextTab.focus();
    });
  });

  /* ------------------------------------------------------------------------
     4. Experience & Education Filter
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const timelineItems = Array.from(document.querySelectorAll(".timeline-item"));

  function filterTimeline(filterValue) {
    filterButtons.forEach((btn) => {
      const isMatch = btn.getAttribute("data-filter") === filterValue;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    timelineItems.forEach((item) => {
      const category = item.getAttribute("data-category");
      const visible = filterValue === "all" || category === filterValue;
      item.classList.toggle("is-hidden", !visible);
      item.hidden = !visible;
      if (visible) {
        item.classList.add("is-visible");
      }
    });
  }

  filterButtons.forEach((btn) => {
    const isInitiallyActive = btn.classList.contains("is-active");
    btn.setAttribute("aria-pressed", String(isInitiallyActive));
    btn.addEventListener("click", () => {
      filterTimeline(btn.getAttribute("data-filter") || "all");
    });
  });

  /* ------------------------------------------------------------------------
     5. Smooth Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -36px 0px",
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Project Screenshot Preview Modal
     ------------------------------------------------------------------------ */
  const demoModal = document.getElementById("demo-modal");
  const modalKicker = document.getElementById("modal-kicker");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalCloseBtn = document.getElementById("modal-close");
  const demoButtons = Array.from(document.querySelectorAll(".open-demo-btn"));

  let lastFocusedTrigger = null;

  const PROJECT_PREVIEWS = {
    chatty: {
      kicker: "PROJECT 01",
      title: "CHATTY",
      image: "assets/img/chatty.jpg",
      alt: "Tangkapan layar aplikasi CHATTY untuk komunikasi pengguna",
      description: "Aplikasi chat untuk komunikasi pengguna.",
    },
    absensi: {
      kicker: "PROJECT 02",
      title: "WEBSITE ABSENSI",
      image: "assets/img/absensi.jpg",
      alt: "Tangkapan layar Website Absensi untuk pengelolaan dan pencatatan kehadiran",
      description: "Website untuk pengelolaan dan pencatatan kehadiran.",
    },
    nabung: {
      kicker: "PROJECT 03",
      title: "BOT NABUNG TELEGRAM",
      images: [
        "assets/img/nabung.jpg",
        "assets/img/nabung2.jpg",
      ],
      alt: [
        "Tangkapan layar pertama Bot Nabung Telegram",
        "Tangkapan layar kedua Bot Nabung Telegram",
      ],
      description:
        "Bot Telegram untuk mencatat transaksi tabungan dan menyinkronkan data secara otomatis ke Google Spreadsheet.",
    },
  };

  function renderProjectPreview(projectKey) {
    const data = PROJECT_PREVIEWS[projectKey];
    if (!data || !modalKicker || !modalTitle || !modalBody) return;

    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalBody.innerHTML = "";

    const layout = document.createElement("div");
    layout.className = "screenshot-modal-layout";

    const stage = document.createElement("div");
    stage.className = "screenshot-stage";

    const previewImages = data.images || [data.image];

    if (previewImages.length > 1) {
      stage.classList.add("screenshot-stage-gallery");
    }

    previewImages.forEach((imageSrc, index) => {
      const img = document.createElement("img");
      img.src = imageSrc;
      img.alt = Array.isArray(data.alt) ? data.alt[index] : data.alt;
      img.decoding = "async";
      img.loading = "lazy";
      stage.appendChild(img);
    });

    const details = document.createElement("div");
    details.className = "screenshot-details";

    const descHeading = document.createElement("h4");
    descHeading.textContent = "Deskripsi Project";

    const summaryP = document.createElement("p");
    summaryP.className = "demo-intro";
    summaryP.textContent = data.description;

    details.append(descHeading, summaryP);
    layout.append(stage, details);
    modalBody.appendChild(layout);
  }

  function openDemoModal(projectKey, triggerEl) {
    if (!demoModal || !projectKey || !PROJECT_PREVIEWS[projectKey]) return;
    lastFocusedTrigger = triggerEl || document.activeElement;

    renderProjectPreview(projectKey);

    demoModal.hidden = false;
    bodyEl.classList.add("modal-open");
    if (modalCloseBtn) {
      modalCloseBtn.focus();
    }
  }

  function closeDemoModal() {
    if (!demoModal || demoModal.hidden) return;
    demoModal.hidden = true;
    bodyEl.classList.remove("modal-open");
    if (modalBody) {
      modalBody.innerHTML = "";
    }
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  demoButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      openDemoModal(btn.getAttribute("data-demo"), btn);
    });
  });

  document.querySelectorAll(".desktop-browser-mockup").forEach((mockupEl) => {
    mockupEl.style.cursor = "pointer";
    mockupEl.addEventListener("click", () => {
      const card = mockupEl.closest(".project-card");
      const btn = card ? card.querySelector(".open-demo-btn") : null;
      if (btn) {
        openDemoModal(btn.getAttribute("data-demo"), btn);
      }
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeDemoModal);
  }

  if (demoModal) {
    demoModal.addEventListener("click", (event) => {
      if (event.target === demoModal) {
        closeDemoModal();
      }
    });

    demoModal.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        demoModal.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (demoModal && !demoModal.hidden) {
      closeDemoModal();
      return;
    }
    if (siteNav && siteNav.classList.contains("is-open")) {
      setNavOpen(false);
      if (navToggle) navToggle.focus();
    }
  });

  /* ------------------------------------------------------------------------
     7. Copy Contact Buttons (Email & Telepon)
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const emailDisplay = document.getElementById("email-display");
  const copyPhoneBtn = document.getElementById("copy-phone-btn");
  const phoneDisplay = document.getElementById("phone-display");

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    tempInput.setAttribute("readonly", "");
    tempInput.style.position = "fixed";
    tempInput.style.opacity = "0";
    document.body.appendChild(tempInput);
    tempInput.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      document.body.removeChild(tempInput);
    }
    return copied;
  }

  function bindCopyButton(buttonEl, sourceEl, defaultLabel) {
    if (!buttonEl || !sourceEl) return;
    let resetTimer = null;

    buttonEl.addEventListener("click", async () => {
      const text = sourceEl.textContent.trim();
      if (!text) return;

      try {
        const ok = await copyTextToClipboard(text);
        if (!ok) throw new Error("Copy failed");
        buttonEl.textContent = "Tersalin!";
        buttonEl.classList.add("is-copied");
      } catch {
        buttonEl.textContent = "Gagal salin";
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        buttonEl.textContent = defaultLabel;
        buttonEl.classList.remove("is-copied");
      }, 2000);
    });
  }

  bindCopyButton(copyEmailBtn, emailDisplay, "Salin");
  bindCopyButton(copyPhoneBtn, phoneDisplay, "Salin");

  /* ------------------------------------------------------------------------
     8. Contact Form Validation, Draft & Notification
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const senderNameInput = document.getElementById("sender-name");
  const senderEmailInput = document.getElementById("sender-email");
  const senderMessageInput = document.getElementById("sender-message");
  const formFeedback = document.getElementById("form-feedback");
  const formActionsExtra = document.getElementById("form-actions-extra");
  const mailtoDraftBtn = document.getElementById("mailto-draft-btn");
  let latestDraftText = "";
  let draftCopyTimer = null;
  let hasAttemptedSubmit = false;

  const FORM_FIELDS = [
    {
      input: senderNameInput,
      group: document.getElementById("group-sender-name"),
      errorEl: document.getElementById("error-sender-name"),
      validate(value) {
        if (!value) return "Nama wajib diisi.";
        if (value.length < 2) return "Nama minimal 2 karakter.";
        return "";
      },
    },
    {
      input: senderEmailInput,
      group: document.getElementById("group-sender-email"),
      errorEl: document.getElementById("error-sender-email"),
      validate(value) {
        if (!value) return "Alamat email wajib diisi.";
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailPattern.test(value)) {
          return "Format email tidak valid (contoh: nama@email.com).";
        }
        return "";
      },
    },
    {
      input: senderMessageInput,
      group: document.getElementById("group-sender-message"),
      errorEl: document.getElementById("error-sender-message"),
      validate(value) {
        if (!value) return "Pesan wajib diisi.";
        if (value.length < 10) return "Pesan minimal 10 karakter.";
        return "";
      },
    },
  ];

  function setFieldError(field, message) {
    if (!field.input || !field.errorEl) return;
    const hasError = Boolean(message);
    field.errorEl.textContent = message;
    field.errorEl.hidden = !hasError;
    if (field.group) {
      field.group.classList.toggle("has-error", hasError);
    }
    if (hasError) {
      field.input.setAttribute("aria-invalid", "true");
      field.input.setAttribute("aria-describedby", field.errorEl.id);
    } else {
      field.input.removeAttribute("aria-invalid");
      field.input.removeAttribute("aria-describedby");
    }
  }

  function setFormFeedback(message, type) {
    if (!formFeedback) return;
    formFeedback.textContent = message;
    formFeedback.classList.remove("is-error", "is-success");
    if (!message) {
      formFeedback.hidden = true;
      return;
    }
    formFeedback.hidden = false;
    if (type) {
      formFeedback.classList.add(type === "error" ? "is-error" : "is-success");
    }
  }

  function resetFormNotifications() {
    FORM_FIELDS.forEach((field) => setFieldError(field, ""));
    setFormFeedback("", "");
    if (formActionsExtra) {
      formActionsExtra.hidden = true;
    }
  }

  if (contactForm && senderNameInput && senderEmailInput && senderMessageInput) {
    // Ensure clean state on initial page load without any premature error
    resetFormNotifications();

    FORM_FIELDS.forEach((field) => {
      if (!field.input) return;
      field.input.addEventListener("input", () => {
        if (!hasAttemptedSubmit) return;
        const message = field.validate(field.input.value.trim());
        setFieldError(field, message);
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      hasAttemptedSubmit = true;

      let firstInvalidInput = null;
      FORM_FIELDS.forEach((field) => {
        if (!field.input) return;
        const errorMsg = field.validate(field.input.value.trim());
        setFieldError(field, errorMsg);
        if (errorMsg && !firstInvalidInput) {
          firstInvalidInput = field.input;
        }
      });

      if (firstInvalidInput) {
        if (formActionsExtra) formActionsExtra.hidden = true;
        setFormFeedback(
          "Validasi gagal. Mohon periksa dan lengkapi kolom nama, email, dan pesan dengan benar.",
          "error"
        );
        firstInvalidInput.focus();
        return;
      }

      const name = senderNameInput.value.trim();
      const email = senderEmailInput.value.trim();
      const message = senderMessageInput.value.trim();
      const targetEmail = emailDisplay
        ? emailDisplay.textContent.trim()
        : DEFAULT_CONTACT_EMAIL;
      const subject = `Pesan Portofolio dari ${name}`;
      latestDraftText = `Halo Fahmi Haikal,\n\nNama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`;

      const encodedSubject = encodeURIComponent(subject);
      const encodedMessage = encodeURIComponent(latestDraftText);

      // Gmail: buka halaman penulisan email dengan isi otomatis
      if (mailtoDraftBtn) {
        mailtoDraftBtn.href =
          `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetEmail)}&su=${encodedSubject}&body=${encodedMessage}`;
        mailtoDraftBtn.textContent = "Kirim via Gmail";
        mailtoDraftBtn.target = "_blank";
        mailtoDraftBtn.rel = "noopener noreferrer";
      }

      // WhatsApp: isi pesan otomatis dari formulir
      const whatsappDraftBtn = document.getElementById("whatsapp-draft-btn");

      if (whatsappDraftBtn) {
        whatsappDraftBtn.href =
          `https://wa.me/6285175248662?text=${encodedMessage}`;
      }

      if (formActionsExtra) {
        formActionsExtra.hidden = false;
      }

      setFormFeedback(
        "Pilih Gmail atau WhatsApp untuk mengirim pesan.",
        "success"
      );
    });
  }

})();
