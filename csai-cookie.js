// CSAI — cookie consent banner
// Shows a floating banner on first visit; persists choice in localStorage.
// Respects: csai-cookie-consent = "accepted" | "rejected"
(function () {
  var KEY = "csai-cookie-consent";
  try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }

  var banner = document.createElement("div");
  banner.className = "cookie-banner";
  banner.setAttribute("role", "dialog");
  banner.setAttribute("aria-label", "Cookie consent");
  banner.innerHTML =
    '<p class="cookie-text">' +
      'We use cookies and similar technologies to keep the site working, understand how it\'s used, and improve your experience. ' +
      'By accepting you agree to our <a href="CSAI Privacy.html#cookie-policy" target="_blank">Cookie Policy</a>. ' +
      '<a href="CSAI Privacy.html" target="_blank">Learn more →</a>' +
    '</p>' +
    '<div class="cookie-actions">' +
      '<button class="cookie-btn accept" data-action="accept">Accept all cookies</button>' +
      '<button class="cookie-btn reject" data-action="reject">Reject non-essential</button>' +
      '<a class="cookie-btn learn" href="CSAI Privacy.html" target="_blank">Cookie settings &amp; policies</a>' +
    '</div>';

  function dismiss(choice) {
    try { localStorage.setItem(KEY, choice); } catch (e) {}
    banner.classList.add("hide");
    setTimeout(function () { banner.remove(); }, 350);
  }

  banner.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-action]");
    if (btn) dismiss(btn.getAttribute("data-action"));
  });

  // Show after a brief delay so it doesn't compete with page load
  setTimeout(function () {
    document.body.appendChild(banner);
  }, 1200);
})();
