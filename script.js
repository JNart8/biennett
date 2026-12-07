(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header: solid background after scrolling ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- Hero console tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.console-tabs [role="tab"]'));
  var current = 0;
  var timer = null;

  function selectTab(index, moveFocus) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach(function (tab, i) {
      var selected = i === current;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    });
    if (moveFocus) tabs[current].focus();
  }

  function stopAutoplay() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { stopAutoplay(); selectTab(i); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = current + 1;
      if (e.key === "ArrowLeft") next = current - 1;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = tabs.length - 1;
      if (next !== null) { e.preventDefault(); stopAutoplay(); selectTab(next, true); }
    });
  });

  // Gently cycle through the four stages until the visitor interacts with the panel.
  var consoleEl = document.querySelector(".console");
  if (!reduceMotion && consoleEl) {
    timer = setInterval(function () { selectTab(current + 1); }, 5000);
    consoleEl.addEventListener("pointerenter", stopAutoplay);
    consoleEl.addEventListener("focusin", stopAutoplay);
  }

  /* ---------- Optional photos ----------
     Elements with class "art-photo" and a --img url show only if that image exists,
     so the site looks complete before any photos are added to /images. */
  document.querySelectorAll(".art-photo").forEach(function (el) {
    var match = /url\(['"]?([^'")]+)['"]?\)/.exec(el.style.getPropertyValue("--img"));
    if (!match) return;
    var img = new Image();
    img.onload = function () {
      el.classList.add("is-loaded");
      if (el.parentElement) el.parentElement.classList.add("has-photo");
    };
    img.src = match[1];
  });

  /* ---------- Hero email: carry it into the contact form ---------- */
  var heroForm = document.getElementById("hero-form");
  heroForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = document.getElementById("hero-email").value.trim();
    var target = document.getElementById("cf-email");
    if (email) target.value = email;
    document.getElementById("contact").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    setTimeout(function () {
      document.getElementById(email ? "cf-name" : "cf-email").focus({ preventScroll: true });
    }, reduceMotion ? 0 : 600);
  });

  /* ---------- Links that pre-select a service in the contact form ---------- */
  document.querySelectorAll("[data-service]").forEach(function (link) {
    link.addEventListener("click", function () {
      document.getElementById("cf-service").value = link.dataset.service;
    });
  });

  /* ---------- Contact form ----------
     GitHub Pages can't run server code, so the form hands the message to another app:
     WhatsApp by default, or the visitor's email app if data-email is set on the form in index.html.
     To receive messages directly in your inbox instead, create a free form at formspree.io and
     paste its endpoint below (e.g. "https://formspree.io/f/abcdwxyz"). */
  var FORM_ENDPOINT = "";

  var form = document.getElementById("contact-form");
  var statusEl = document.getElementById("form-status");
  var submitBtn = document.getElementById("form-submit");
  var mode = FORM_ENDPOINT ? "endpoint" : form.dataset.email ? "email" : "whatsapp";
  submitBtn.textContent = mode === "whatsapp" ? "Send via WhatsApp" : "Send message";

  function setStatus(text, isError) {
    statusEl.textContent = text;
    statusEl.classList.toggle("is-error", !!isError);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var firstInvalid = null;
    Array.prototype.forEach.call(form.querySelectorAll("[required]"), function (field) {
      var valid = field.checkValidity() && field.value.trim() !== "";
      field.setAttribute("aria-invalid", String(!valid));
      if (!valid && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      setStatus("Add your name, a valid email address and a message, then send again.", true);
      firstInvalid.focus();
      return;
    }

    var data = new FormData(form);

    if (mode === "endpoint") {
      setStatus("Sending…");
      fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (res) {
          if (!res.ok) throw new Error("Request failed");
          form.reset();
          setStatus("Message sent. We'll reply within one working day.");
        })
        .catch(function () {
          setStatus("Your message didn't send. Check your connection and try again, or email us directly.", true);
        });
      return;
    }

    var subject = "Website enquiry: " + data.get("service");
    var body =
      "Name: " + data.get("name") + "\n" +
      "Email: " + data.get("email") + "\n" +
      "Company: " + (data.get("company") || "-") + "\n" +
      "Service: " + data.get("service") + "\n\n" +
      data.get("message");

    if (mode === "email") {
      window.location.href = "mailto:" + form.dataset.email +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
      setStatus("Your email app should open with the message ready to send.");
      return;
    }

    window.open("https://wa.me/" + form.dataset.whatsapp +
      "?text=" + encodeURIComponent(subject + "\n\n" + body), "_blank", "noopener");
    setStatus("WhatsApp should open with your message ready. Press send there to reach us.");
  });

  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid") === "true" && e.target.value.trim()) {
      e.target.setAttribute("aria-invalid", "false");
    }
  });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
