// CSAI — custom cursor
// A small solid dot that tracks the pointer precisely, plus a larger outlined
// ring that trails with easing and expands over interactive elements.
// Auto-disables on touch / coarse-pointer devices and respects reduced-motion.
(function () {
  // Only on devices with a precise pointer (mouse / trackpad)
  if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Build elements
  var dot = document.createElement("div");
  dot.className = "csai-cursor-dot";
  var ring = document.createElement("div");
  ring.className = "csai-cursor-ring";
  document.body.appendChild(ring);
  document.body.appendChild(dot);

  root.classList.add("csai-cursor-active");

  var mx = window.innerWidth / 2, my = window.innerHeight / 2;   // mouse target
  var rx = mx, ry = my;                                          // ring (eased)
  var visible = false;

  function onMove(e) {
    mx = e.clientX;
    my = e.clientY;
    // dot tracks instantly
    dot.style.transform = "translate(" + mx + "px," + my + "px)";
    if (reduce) {
      ring.style.transform = "translate(" + mx + "px," + my + "px)";
    }
    if (!visible) {
      visible = true;
      root.classList.add("csai-cursor-visible");
    }
  }

  // Eased ring follow
  function tick() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = "translate(" + rx + "px," + ry + "px)";
    requestAnimationFrame(tick);
  }
  if (!reduce) requestAnimationFrame(tick);

  window.addEventListener("mousemove", onMove, { passive: true });

  // Hide when leaving the window
  document.addEventListener("mouseleave", function () {
    root.classList.remove("csai-cursor-visible");
    visible = false;
  });
  document.addEventListener("mouseenter", function () {
    root.classList.add("csai-cursor-visible");
    visible = true;
  });

  // Press feedback
  document.addEventListener("mousedown", function () { root.classList.add("csai-cursor-down"); });
  document.addEventListener("mouseup",   function () { root.classList.remove("csai-cursor-down"); });

  // Grow over interactive elements (event delegation)
  var INTERACTIVE = "a, button, .btn, summary, label, [role='button'], [onclick], .lang-opt, .testi-dot, .faq-q, .quick-reply, .social-icon, .theme-toggle, .arc-card, .ind-card";
  document.addEventListener("mouseover", function (e) {
    if (e.target.closest && e.target.closest(INTERACTIVE)) root.classList.add("csai-cursor-hover");
  });
  document.addEventListener("mouseout", function (e) {
    if (e.target.closest && e.target.closest(INTERACTIVE)) {
      // Only release if we're not still inside an interactive element
      var to = e.relatedTarget;
      if (!to || !(to.closest && to.closest(INTERACTIVE))) root.classList.remove("csai-cursor-hover");
    }
  });
})();
