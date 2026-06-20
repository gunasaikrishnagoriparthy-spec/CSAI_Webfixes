// CSAI — dark/light theme toggle + mobile nav
(function () {
  // ——— Theme toggle ———
  var root = document.documentElement;
  var btn = document.getElementById("theme-toggle");
  if (btn) {
    function current() { return root.getAttribute("data-theme") === "dark" ? "dark" : "light"; }
    btn.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("csai-theme", next); } catch (e) {}
      btn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    });
    btn.setAttribute("aria-pressed", current() === "dark" ? "true" : "false");
  }

  // ——— Mobile nav ———
  var nav = document.querySelector(".nav");
  var navInner = document.querySelector(".nav-inner");
  var navLinks = document.querySelector(".nav-links");
  var navCta = document.querySelector(".nav-cta");
  if (!nav || !navInner) return;

  // Build hamburger button
  var ham = document.createElement("button");
  ham.className = "nav-hamburger";
  ham.setAttribute("aria-label", "Open menu");
  ham.setAttribute("aria-expanded", "false");
  ham.innerHTML = "<span></span><span></span><span></span>";
  navInner.appendChild(ham);

  // Build drawer
  var drawer = document.createElement("div");
  drawer.className = "nav-mobile-drawer";
  drawer.setAttribute("role", "navigation");
  var inner = document.createElement("div");
  inner.className = "nav-mobile-inner";

  // Copy links from nav-links
  if (navLinks) {
    var linksCopy = navLinks.cloneNode(true);
    Array.from(linksCopy.children).forEach(function (a) { inner.appendChild(a); });
  }

  // CTA row
  var ctaWrap = document.createElement("div");
  ctaWrap.className = "nav-mobile-cta";
  // Find login + CTA links from navCta
  if (navCta) {
    var loginEl = navCta.querySelector(".nav-login");
    var ctaEl = navCta.querySelector(".btn");
    if (loginEl) {
      var loginClone = loginEl.cloneNode(true);
      loginClone.className = "btn btn-ghost";
      ctaWrap.appendChild(loginClone);
    }
    if (ctaEl) ctaWrap.appendChild(ctaEl.cloneNode(true));
  }
  inner.appendChild(ctaWrap);
  drawer.appendChild(inner);
  nav.appendChild(drawer);

  // Toggle
  function openMenu() {
    ham.classList.add("is-open");
    drawer.classList.add("is-open");
    ham.setAttribute("aria-expanded", "true");
    ham.setAttribute("aria-label", "Close menu");
    document.body.style.overflow = "hidden";
  }
  function closeMenu() {
    ham.classList.remove("is-open");
    drawer.classList.remove("is-open");
    ham.setAttribute("aria-expanded", "false");
    ham.setAttribute("aria-label", "Open menu");
    document.body.style.overflow = "";
  }

  ham.addEventListener("click", function () {
    ham.classList.contains("is-open") ? closeMenu() : openMenu();
  });

  // Close on link click
  drawer.addEventListener("click", function (e) {
    if (e.target.tagName === "A") closeMenu();
  });

  // Close on outside click
  document.addEventListener("click", function (e) {
    if (!nav.contains(e.target)) closeMenu();
  });

  // Close on Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  // Close if viewport widens past breakpoint
  window.addEventListener("resize", function () {
    if (window.innerWidth > 960) closeMenu();
  });
})();
