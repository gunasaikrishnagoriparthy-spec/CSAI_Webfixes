// CSAI — scroll reveal animations
// Adds data-reveal via JS (so nothing is hidden if JS fails) and flips
// .is-in with an IntersectionObserver. Respects prefers-reduced-motion.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  var groups = [
    ".section-head",
    ".strip-inner",
    ".steps .step",
    ".plat-grid .plat-card",
    ".industries .ind-card",
    ".pricing-grid .price-card",
    ".enterprise-bar",
    ".faq-list .faq-item",
    ".agent-row .agent-copy",
    ".agent-row .agent-visual",
    ".video-frame",
    ".cta-band h2",
    ".cta-band p",
    ".cta-actions",
    // interior pages
    ".agent-deep-head",
    ".cap-grid .cap-card",
    ".mv-grid .mv-card",
    ".values-row .value-card",
    ".founder-card",
    ".team-grid .team-card",
    ".contact-grid .contact-card",
    ".contact-aside",
    ".contact-form",
    ".swatch-grid .swatch",
    ".type-spec",
    ".logo-row .logo-tile",
    ".tone-list .value-card",
    ".radius-row",
    ".btn-specimens",
  ];

  var els = [];
  groups.forEach(function (sel) {
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      // Stagger siblings revealed together (cards in a grid)
      var idx = 0, sib = el;
      while ((sib = sib.previousElementSibling)) {
        if (sib.matches && sib.matches(el.tagName + "," + (el.className ? "." + el.className.split(" ")[0] : "*"))) idx++;
      }
      el.setAttribute("data-reveal", "");
      var delay = Math.min(idx * 90, 450);
      el.style.setProperty("--reveal-delay", delay + "ms");
      el._revealDelay = delay;
      els.push(el);
    }
  });

  function reveal(el) {
    el.classList.add("is-in");
    // After the animation completes, drop the reveal attribute so cards
    // with their own hover transitions get them back (see CSS merge rule).
    setTimeout(function () {
      el.removeAttribute("data-reveal");
      el.style.removeProperty("--reveal-delay");
    }, (el._revealDelay || 0) + 850);
  }

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
  );

  els.forEach(function (el) {
    // Anything already well inside the viewport reveals instantly
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.85 && r.bottom > 0) {
      reveal(el);
    } else {
      io.observe(el);
    }
  });
})();
