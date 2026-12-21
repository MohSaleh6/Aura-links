/* Runs before paint: enables scroll animations only when JS works.
   Safety net: if main.js never starts, content is shown anyway. */
(function (d) {
  d.classList.add("js");
  setTimeout(function () { if (!window.__auraReady) d.classList.remove("js"); }, 3500);
})(document.documentElement);
