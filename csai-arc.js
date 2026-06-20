// CSAI — infinite loop carousel
// Clones all arc-cards so the strip is 2× wide; CSS animation scrolls left
// continuously. Hovering pauses via animation-play-state (CSS :hover handles
// it too, but the JS backup covers reduced-motion and touch devices).
(function () {
  var viewport = document.querySelector(".arc-viewport");
  if (!viewport) return;
  var track = viewport.querySelector(".loop-track");
  if (!track) return;
  var cards = Array.prototype.slice.call(track.querySelectorAll(".arc-card"));
  if (!cards.length) return;

  // Respect reduced-motion preference
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    track.style.animationDuration = "0s";
    track.style.animationPlayState = "paused";
  }

  // Clone cards for seamless loop (CSS animation covers exactly -50%)
  cards.forEach(function (card) {
    var clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.appendChild(clone);
  });

  // Pause/resume on hover (belt + suspenders alongside CSS :hover rule)
  viewport.addEventListener("mouseenter", function () {
    track.style.animationPlayState = "paused";
  });
  viewport.addEventListener("mouseleave", function () {
    track.style.animationPlayState = "running";
  });
})();
