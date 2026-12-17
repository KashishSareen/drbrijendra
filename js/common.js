(function () {
  const WHATSAPP_NUMBER = "917700023293";

  const services = [
    "General Consultation",
    "Laparoscopic Gallbladder Surgery",
    "Laparoscopic Appendectomy",
    "Laparoscopic Hernia Surgery",
    "Laser Hemorrhoids / Piles",
    "Laser Anal Fissure",
    "Laser Anal Fistula",
    "Pilonidal Sinus",
    "Varicose Veins",
    "Circumcision",
    "Gynaecomastia",
    "Diabetic Foot",
    "Cellulitis Treatment",
    "Earlobe Repair",
    "Lipoma Treatment",
    "Lymphedema Treatment",
    "Ingrown Toenail Treatment",
    "Breast Lump Treatment",
    "Colonoscopy",
    "Gastroscopy",
  ];

  const branches = [
    "Bandra — Shetty Nursing Home (10 AM–2 PM)",
    "Worli — Tulip Hospital (6pm–8pm)",
    "Worli — Doctor Polyclinic (8pm–9pm)",
  ];

  function setupNav() {
    const toggle = document.querySelector(".nav-toggle");
    const menu = document.getElementById("primaryNav");
    if (!toggle || !menu) return;

    const closeMenu = () => {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
      menu.querySelectorAll("li.open").forEach((li) => li.classList.remove("open"));
      menu.querySelectorAll(".dropdown-btn").forEach((btn) => {
        btn.setAttribute("aria-expanded", "false");
      });
    };

    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("nav-open", open);
    });

    menu.querySelectorAll(".dropdown-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const li = btn.parentElement;
        const willOpen = !li.classList.contains("open");
        menu.querySelectorAll("li.open").forEach((item) => {
          if (item !== li) item.classList.remove("open");
        });
        menu.querySelectorAll(".dropdown-btn").forEach((other) => {
          if (other !== btn) other.setAttribute("aria-expanded", "false");
        });
        li.classList.toggle("open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
        btn.blur();
      });
    });

    // Full-row hit area: tapping empty padding on a link row still navigates
    menu.querySelectorAll(":scope > li").forEach((li) => {
      const link = li.querySelector(":scope > a");
      if (!link) return;
      li.addEventListener("click", (e) => {
        if (e.target === li) {
          link.click();
        }
      });
    });

    // Close menu after choosing a real page link
    menu.querySelectorAll("a[href]").forEach((link) => {
      link.addEventListener("click", () => {
        if (menu.classList.contains("open")) closeMenu();
      });
    });

    let lastY = window.scrollY;
    window.addEventListener(
      "scroll",
      () => {
        if (Math.abs(window.scrollY - lastY) < 8) return;
        lastY = window.scrollY;
        if (menu.classList.contains("open")) closeMenu();
      },
      { passive: true }
    );
  }

  function fillSelect(select, options, placeholder) {
    if (!select) return;
    select.innerHTML = "";
    const first = document.createElement("option");
    first.value = "";
    first.textContent = placeholder;
    select.appendChild(first);
    options.forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt;
      o.textContent = opt;
      select.appendChild(o);
    });
  }

  function digitsOnly(input) {
    input.addEventListener("input", () => {
      const cleaned = input.value.replace(/\D+/g, "");
      if (input.value !== cleaned) input.value = cleaned;
    });
    input.addEventListener("keypress", (e) => {
      if (!/[0-9]/.test(e.key)) e.preventDefault();
    });
  }

  function todayISODate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function lockPastDates(input) {
    if (!input) return;
    const min = todayISODate();
    input.setAttribute("min", min);
    input.addEventListener("change", () => {
      if (input.value && input.value < min) {
        input.value = "";
        alert("Please choose today or a future date.");
      }
    });
  }

  function setupForms() {
    document.querySelectorAll("form.whatsappBookingForm").forEach((form, index) => {
      const suffix = index ? String(index + 1) : "";
      fillSelect(form.querySelector('select[name="service"]'), services, "-- Select Service --");
      fillSelect(form.querySelector('select[name="branch"]'), branches, "-- Select Branch --");
      form.querySelectorAll('input[name="mobile"], input[type="tel"]').forEach(digitsOnly);
      form.querySelectorAll('input[type="date"]').forEach(lockPastDates);

      form.querySelectorAll("[id]").forEach((el) => {
        if (!suffix) return;
        const oldId = el.id;
        el.id = oldId + suffix;
        const label = form.querySelector(`label[for="${oldId}"]`);
        if (label) label.setAttribute("for", el.id);
      });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const name = (data.get("name") || "").toString().trim();
        const email = (data.get("email") || "").toString().trim();
        const mobile = (data.get("mobile") || "").toString().trim();
        const service = (data.get("service") || "").toString().trim();
        const branch = (data.get("branch") || "").toString().trim();
        const message = (data.get("message") || "").toString().trim();
        const date = (data.get("date") || "").toString().trim();
        const minDate = todayISODate();

        if (!/^\d{10}$/.test(mobile)) {
          alert("Please enter a valid 10-digit mobile number.");
          return;
        }

        if (date && date < minDate) {
          alert("Please choose today or a future date.");
          return;
        }

        const lines = [
          "Hello, I would like to book an appointment at Brij Laser and Laparoscopy Centre.",
          name ? `Name: ${name}` : null,
          email ? `Email: ${email}` : null,
          `Mobile: ${mobile}`,
          service ? `Service: ${service}` : null,
          branch ? `Branch: ${branch}` : null,
          date ? `Preferred Date: ${date}` : null,
          message ? `Message: ${message}` : null,
        ].filter(Boolean);

        const url = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(lines.join("\n"))}`;
        window.open(url, "_blank", "noopener");
        form.reset();
        form.querySelectorAll('input[type="date"]').forEach((input) => {
          input.setAttribute("min", todayISODate());
        });
      });
    });
  }

  function initAOS() {
    if (typeof AOS !== "undefined") {
      AOS.init({ duration: 750, once: false, offset: 70, easing: "ease-out-cubic" });
    }
  }

  function setupHelpPopup() {
    // Contact page already has the full form
    if (document.body.getAttribute("data-page") === "contact") return;

    const KEY = "brijHelpPopupDone";
    const DELAY_MS = 22000; // ~22 seconds
    const SCROLL_RATIO = 0.5; // or half the page scrolled
    try {
      if (sessionStorage.getItem(KEY)) return;
    } catch (e) {}

    const pop = document.createElement("div");
    pop.className = "help-pop";
    pop.hidden = true;
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-modal", "true");
    pop.setAttribute("aria-labelledby", "helpPopTitle");
    pop.innerHTML =
      '<div class="help-pop-dialog">' +
      '<button class="help-pop-close" type="button" aria-label="Close">&times;</button>' +
      '<h2 class="help-pop-title" id="helpPopTitle">Need any help?</h2>' +
      '<p class="help-pop-sub">Tell us what you are looking for</p>' +
      '<form class="help-pop-form">' +
      '<label class="help-pop-label" for="helpPopQuery">Share your query for personalised assistance.</label>' +
      '<textarea id="helpPopQuery" name="query" rows="4" placeholder="Type your question or requirement here..." required></textarea>' +
      '<button class="help-pop-submit" type="submit">' +
      '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.01 3C8.83 3 3 8.83 3 16c0 2.29.6 4.52 1.74 6.49L3 29l6.68-1.7A12.96 12.96 0 0 0 16.01 29C23.18 29 29 23.17 29 16S23.18 3 16.01 3zm0 23.7c-1.95 0-3.86-.53-5.53-1.52l-.4-.24-3.96 1.01 1.06-3.86-.26-.4A10.67 10.67 0 0 1 5.3 16c0-5.88 4.82-10.7 10.71-10.7 5.89 0 10.69 4.82 10.69 10.7 0 5.89-4.8 10.7-10.69 10.7zm5.87-8c-.32-.16-1.9-.94-2.2-1.04-.29-.11-.5-.16-.71.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.35-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.15 3.09 1.31 3.3.16.21 2.25 3.44 5.46 4.82.76.33 1.36.52 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.9-.78 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z"/></svg>' +
      "Send on WhatsApp</button>" +
      "</form>" +
      '<p class="help-pop-call">In a hurry? <a href="tel:+' +
      WHATSAPP_NUMBER +
      '">Call Now</a></p>' +
      "</div>";
    document.body.appendChild(pop);

    const dialog = pop.querySelector(".help-pop-dialog");
    const closeBtn = pop.querySelector(".help-pop-close");
    const form = pop.querySelector("form");
    const field = pop.querySelector("textarea");
    let shown = false;
    let timer = null;

    function markDone() {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch (e) {}
    }

    function close() {
      pop.hidden = true;
      document.body.classList.remove("help-open");
      document.removeEventListener("keydown", onKey);
      markDone();
    }

    function onKey(e) {
      if (e.key === "Escape") close();
    }

    function blocked() {
      return (
        document.body.classList.contains("update-open") ||
        document.body.classList.contains("nav-open") ||
        document.body.classList.contains("lightbox-open")
      );
    }

    function show() {
      if (shown) return;
      if (blocked()) {
        // someone is busy with another pop-up/menu: try again shortly
        timer = setTimeout(show, 5000);
        return;
      }
      shown = true;
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
      pop.hidden = false;
      document.body.classList.add("help-open");
      document.addEventListener("keydown", onKey);
      setTimeout(() => field.focus({ preventScroll: true }), 250);
    }

    function onScroll() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_RATIO) show();
    }

    closeBtn.addEventListener("click", close);
    pop.addEventListener("click", (e) => {
      if (e.target === pop) close();
    });
    dialog.addEventListener("click", (e) => e.stopPropagation());

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = field.value.trim();
      if (!q) {
        field.focus();
        return;
      }
      const text = "Hello, I need help.\nQuery: " + q;
      const url = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(text)}`;
      window.open(url, "_blank", "noopener");
      field.value = "";
      close();
    });

    timer = setTimeout(show, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupNav();
    setupForms();
    initAOS();
    setupHelpPopup();
  });
})();
