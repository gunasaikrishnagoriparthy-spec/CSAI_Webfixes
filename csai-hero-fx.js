/* CSAI Hero interactions — GSAP-driven
   - Cursor spotlight on the hero grid
   - Depth parallax on floating agent cards
   - 3D tilt on the dashboard shot
   - Magnetic CTA buttons
   Falls back gracefully on touch devices and prefers-reduced-motion. */

(function () {
  if (typeof gsap === "undefined") return;

  var hero = document.querySelector(".hero");
  if (!hero) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var cards = gsap.utils.toArray(".float-card");
  var shot = document.querySelector(".hero-shot");
  var spotlight = document.querySelector(".hero-spotlight");

  /* ---------- Entrance ---------- */
  if (!reduced) {
    gsap.from(cards, {
      y: 28,
      autoAlpha: 0,
      scale: 0.92,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.14,
      delay: 0.35,
      clearProps: "scale",
    });
    gsap.from(shot, {
      y: 48,
      autoAlpha: 0,
      duration: 1.1,
      ease: "power3.out",
      delay: 0.2,
    });
  }

  /* ---------- Idle drift (all devices) ---------- */
  if (!reduced) {
    cards.forEach(function (card, i) {
      gsap.to(card, {
        y: "+=" + (8 + i * 3),
        duration: 2.6 + i * 0.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: i * 0.3,
      });
    });

    // Voice card waveform
    gsap.utils.toArray(".wave span").forEach(function (bar, i) {
      gsap.to(bar, {
        scaleY: 0.3 + Math.random() * 0.4,
        duration: 0.38 + (i % 3) * 0.09,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: i * 0.07,
      });
    });
  }

  /* ---------- Mouse-driven effects (fine pointers only) ---------- */
  if (!finePointer || reduced) return;

  // Per-card parallax setters
  var movers = cards.map(function (card) {
    var depth = parseFloat(card.getAttribute("data-depth") || "20");
    return {
      depth: depth,
      x: gsap.quickTo(card, "x", { duration: 0.7, ease: "power3.out" }),
      rot: gsap.quickTo(card, "rotation", { duration: 0.9, ease: "power3.out" }),
      // y is owned by the idle drift tween; parallax uses x + rotation only
    };
  });

  // Dashboard tilt setters
  var tiltX = null, tiltY = null;
  if (shot) {
    gsap.set(shot, { transformPerspective: 1100, transformOrigin: "50% 30%" });
    tiltX = gsap.quickTo(shot, "rotationX", { duration: 0.8, ease: "power3.out" });
    tiltY = gsap.quickTo(shot, "rotationY", { duration: 0.8, ease: "power3.out" });
  }

  function onMove(e) {
    var r = hero.getBoundingClientRect();
    var nx = ((e.clientX - r.left) / r.width) * 2 - 1;  // -1 .. 1
    var ny = ((e.clientY - r.top) / r.height) * 2 - 1;

    movers.forEach(function (m) {
      m.x(nx * m.depth);
      m.rot(nx * m.depth * 0.08);
    });

    if (tiltX && tiltY) {
      tiltX(ny * -2.4);
      tiltY(nx * 3.2);
    }

    if (spotlight) {
      spotlight.style.setProperty("--mx", (e.clientX - r.left) + "px");
      spotlight.style.setProperty("--my", (e.clientY - r.top) + "px");
    }
  }

  function onEnter() {
    if (spotlight) gsap.to(spotlight, { autoAlpha: 1, duration: 0.4 });
  }

  function onLeave() {
    movers.forEach(function (m) { m.x(0); m.rot(0); });
    if (tiltX && tiltY) { tiltX(0); tiltY(0); }
    if (spotlight) gsap.to(spotlight, { autoAlpha: 0, duration: 0.6 });
  }

  hero.addEventListener("mousemove", onMove);
  hero.addEventListener("mouseenter", onEnter);
  hero.addEventListener("mouseleave", onLeave);

  /* ---------- Magnetic CTA buttons ---------- */
  gsap.utils.toArray(".hero-actions .btn").forEach(function (btn) {
    var bx = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3.out" });
    var by = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3.out" });

    btn.addEventListener("mousemove", function (e) {
      var r = btn.getBoundingClientRect();
      bx((e.clientX - (r.left + r.width / 2)) * 0.28);
      by((e.clientY - (r.top + r.height / 2)) * 0.36);
    });
    btn.addEventListener("mouseleave", function () {
      gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.45)" });
    });
  });
})();

/* ---------- Interactive dot pattern ----------
   Replaces the static hero grid with a field of dots that ripple away
   from the cursor and glow with the accent color. Fine pointers only;
   touch + reduced-motion keep the static CSS grid. */
(function () {
  var hero = document.querySelector(".hero");
  if (!hero) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;

  var canvas = document.createElement("canvas");
  canvas.className = "hero-dots";
  canvas.setAttribute("aria-hidden", "true");
  var spotlight = hero.querySelector(".hero-spotlight");
  hero.insertBefore(canvas, spotlight ? spotlight.nextSibling : hero.firstChild);
  hero.classList.add("has-dots");

  var ctx = canvas.getContext("2d");
  var SPACING = 32;
  var RADIUS = 170;       // cursor influence radius
  var PUSH = 24;          // max displacement
  var dots = [];
  var W = 0, H = 0, dpr = 1;
  var mouse = { x: -9999, y: -9999, inside: false };
  var raf = null;

  var accent = { r: 46, g: 91, b: 255 };
  var baseAlpha = 0.16;
  var baseLight = true;

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    var a = cs.getPropertyValue("--accent").trim();
    var m = a.match(/^#([0-9a-f]{6})$/i);
    if (m) {
      var n = parseInt(m[1], 16);
      accent = { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    } else {
      var m2 = a.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
      if (m2) accent = { r: +m2[1], g: +m2[2], b: +m2[3] };
    }
    baseLight = document.documentElement.getAttribute("data-theme") !== "dark";
    baseAlpha = baseLight ? 0.18 : 0.13;
  }

  function build() {
    var rect = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width;
    H = rect.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    dots = [];
    var cols = Math.ceil(W / SPACING) + 1;
    var rows = Math.ceil(H / SPACING) + 1;
    for (var j = 0; j < rows; j++) {
      for (var i = 0; i < cols; i++) {
        dots.push({ hx: i * SPACING, hy: j * SPACING, x: i * SPACING, y: j * SPACING });
      }
    }
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var fadeEnd = H * 0.9;
    var moving = false;
    var baseRGB = baseLight ? "22, 24, 43" : "236, 238, 246";

    for (var k = 0; k < dots.length; k++) {
      var d = dots[k];
      var tx = d.hx, ty = d.hy, heat = 0;

      if (mouse.inside) {
        var dx = d.hx - mouse.x;
        var dy = d.hy - mouse.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < RADIUS) {
          var f = 1 - dist / RADIUS;
          heat = f * f;
          var inv = dist === 0 ? 0 : 1 / dist;
          tx = d.hx + dx * inv * heat * PUSH;
          ty = d.hy + dy * inv * heat * PUSH;
        }
      }

      d.x += (tx - d.x) * 0.14;
      d.y += (ty - d.y) * 0.14;
      if (Math.abs(d.x - d.hx) > 0.2 || Math.abs(d.y - d.hy) > 0.2) moving = true;

      // vertical fade like the old grid mask
      var vFade = d.hy < fadeEnd ? 1 - (d.hy / fadeEnd) * 0.82 : 0.18;
      var alpha = (baseAlpha + heat * 0.75) * vFade;
      if (alpha < 0.015) continue;

      var size = 1.3 + heat * 2.6;
      if (heat > 0.02) {
        ctx.fillStyle = "rgba(" + accent.r + ", " + accent.g + ", " + accent.b + ", " + alpha.toFixed(3) + ")";
      } else {
        ctx.fillStyle = "rgba(" + baseRGB + ", " + alpha.toFixed(3) + ")";
      }
      ctx.beginPath();
      ctx.arc(d.x, d.y, size, 0, 6.2832);
      ctx.fill();
    }
    return moving;
  }

  function loop() {
    var moving = draw();
    if (mouse.inside || moving) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = null;
    }
  }

  function wake() {
    if (!raf) raf = requestAnimationFrame(loop);
  }

  hero.addEventListener("mouseenter", function (e) {
    readColors();
    mouse.inside = true;
    wake();
  });
  hero.addEventListener("mousemove", function (e) {
    var r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    mouse.inside = true;
    wake();
  });
  hero.addEventListener("mouseleave", function () {
    mouse.inside = false;
    mouse.x = -9999;
    mouse.y = -9999;
    wake();
  });

  // Re-render when theme flips (dot base color changes)
  new MutationObserver(function () { readColors(); draw(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  if ("ResizeObserver" in window) {
    new ResizeObserver(function () { build(); }).observe(hero);
  } else {
    window.addEventListener("resize", build);
  }

  readColors();
  build();
})();
