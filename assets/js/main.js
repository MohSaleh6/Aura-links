/* Aura Pharmacy — NFC links page logic. Settings live in config.js */
(function () {
  "use strict";

  window.__auraReady = true;
  var C = window.AURA_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Helpers ---------- */
  var clean = function (v) { return String(v == null ? "" : v).trim(); };
  var isUrl = function (u) { return /^https?:\/\/\S+$/i.test(clean(u)); };

  // Normalise any Jordanian number format to international digits, e.g. 962791234567
  function toIntl(v) {
    var d = clean(v).replace(/\D/g, "");
    if (!d) return "";
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.indexOf("962") !== 0) {
      if (d.charAt(0) === "0") d = "962" + d.slice(1);
      else if (d.length === 9) d = "962" + d;
    }
    return d;
  }
  function toLocal(intl) { return intl.indexOf("962") === 0 ? "0" + intl.slice(3) : intl; }
  function pretty(intl) {
    var l = toLocal(intl);
    if (l.length === 10) return l.slice(0, 3) + " " + l.slice(3, 6) + " " + l.slice(6);
    return "+" + intl;
  }

  /* ---------- Data ---------- */
  var phone = toIntl(C.phone);
  var lat = Number(C.lat), lng = Number(C.lng);
  var hasGeo = isFinite(lat) && isFinite(lng) && !(lat === 0 && lng === 0);

  var cliqRaw = clean(C.cliq);
  // CliQ is separate from the contact number: empty = "Soon"
  var cliqIsNumber = /^[\d\s+()-]+$/.test(cliqRaw);
  var cliqIntl = cliqIsNumber ? toIntl(cliqRaw) : "";
  var cliqCopy = cliqIsNumber ? (cliqIntl ? toLocal(cliqIntl) : "") : cliqRaw.toUpperCase();
  var cliqShow = cliqIsNumber ? (cliqIntl ? pretty(cliqIntl) : "") : cliqRaw.toUpperCase();

  var links = {
    instagram: isUrl(C.instagram) ? clean(C.instagram) : "",
    facebook: isUrl(C.facebook) ? clean(C.facebook) : "",
    whatsapp: phone ? "https://wa.me/" + phone + (clean(C.whatsappMessage) ? "?text=" + encodeURIComponent(clean(C.whatsappMessage)) : "") : "",
    call: phone ? "tel:+" + phone : "",
    directions: isUrl(C.mapsUrl) ? clean(C.mapsUrl)
      : (hasGeo ? "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng : "")
  };

  function markSoon(el) {
    el.classList.add("is-soon");
    el.removeAttribute("href");
    el.setAttribute("aria-disabled", "true");
    if (el.tagName === "BUTTON") el.disabled = true;
    var label = el.getAttribute("aria-label");
    if (label) el.setAttribute("aria-label", label + " — قريباً");
  }

  /* ---------- Links ---------- */
  $$("[data-link]").forEach(function (el) {
    var url = links[el.getAttribute("data-link")];
    if (url) el.setAttribute("href", url); else markSoon(el);
  });

  /* ---------- Text fills ---------- */
  $$('[data-fill="phone"]').forEach(function (el) { if (phone) el.textContent = pretty(phone); });
  $$('[data-fill="cliq"]').forEach(function (el) { el.textContent = cliqShow || "—"; });
  $$('[data-fill="cliqName"]').forEach(function (el) {
    var n = clean(C.cliqName);
    if (n) el.textContent = n; else el.hidden = true;
  });
  var year = String(new Date().getFullYear());
  $$("[data-year]").forEach(function (el) { if (Number(year) >= 2026) el.textContent = year; });

  /* ---------- Map ---------- */
  var map = $("[data-map]");
  if (map) {
    if (hasGeo) {
      map.src = "https://maps.google.com/maps?q=" + lat + "," + lng + "&z=17&hl=ar&output=embed";
    } else {
      var card = map.closest(".sec");
      if (card) card.hidden = true;
    }
  }

  /* ---------- Toast ---------- */
  var toast = $(".toast"), toastTxt = $(".toast-txt"), toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toastTxt.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2400);
  }

  /* ---------- Copy CliQ ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  var cliqBtn = $('[data-action="copy-cliq"]');
  if (cliqBtn) {
    if (!cliqCopy) {
      markSoon(cliqBtn);
    } else {
      cliqBtn.setAttribute("aria-label", "نسخ رقم كليك " + cliqShow + " — Copy CliQ");
      var copyTxt = $(".copy-txt", cliqBtn), resetTimer;
      cliqBtn.addEventListener("click", function () {
        copyText(cliqCopy).then(function (ok) {
          if (!ok) { showToast("الرقم: " + cliqCopy); return; }
          cliqBtn.classList.add("is-copied");
          copyTxt.textContent = "تم النسخ";
          if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) { /* ignore */ } }
          showToast("تم نسخ رقم كليك · Copied");
          clearTimeout(resetTimer);
          resetTimer = setTimeout(function () {
            cliqBtn.classList.remove("is-copied");
            copyTxt.textContent = "نسخ";
          }, 2600);
        });
      });
    }
  }

  /* ---------- Save contact (vCard) ---------- */
  var photoB64 = "";
  function loadPhoto() {
    if (!window.fetch || !window.FileReader) return;
    fetch("/assets/img/contact.jpg").then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
      if (!b) return;
      var fr = new FileReader();
      fr.onload = function () { photoB64 = String(fr.result).split(",")[1] || ""; };
      fr.readAsDataURL(b);
    }).catch(function () { /* optional */ });
  }
  if ("requestIdleCallback" in window) requestIdleCallback(loadPhoto, { timeout: 3000 }); else setTimeout(loadPhoto, 1200);

  function esc(v) { return String(v).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1"); }
  function fold(line) { // RFC 6350 line folding (75 octets; approximated by characters for safety)
    var out = [], max = 74;
    while (line.length > max) { out.push(line.slice(0, max)); line = " " + line.slice(max); }
    out.push(line);
    return out.join("\r\n");
  }
  function buildVCard() {
    var L = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:;" + esc("Aura Pharmacy") + ";;;",
      "FN:" + esc("Aura Pharmacy | صيدلية أورا"),
      "ORG:" + esc("Aura Pharmacy - صيدلية أورا")
    ];
    if (phone) L.push("TEL;TYPE=WORK,VOICE,CELL:+" + phone);
    if (isUrl(C.website)) L.push("URL:" + clean(C.website));
    if (links.instagram) L.push("X-SOCIALPROFILE;TYPE=instagram:" + links.instagram);
    if (links.facebook) L.push("X-SOCIALPROFILE;TYPE=facebook:" + links.facebook);
    L.push("ADR;TYPE=WORK:;;;" + esc("Amman") + ";;;" + esc("Jordan"));
    if (hasGeo) L.push("GEO:" + lat + ";" + lng);
    if (photoB64) L.push("PHOTO;ENCODING=b;TYPE=JPEG:" + photoB64);
    L.push("END:VCARD");
    return L.map(fold).join("\r\n") + "\r\n";
  }

  var saveBtn = $('[data-action="save-contact"]');
  if (saveBtn) {
    if (!phone) {
      saveBtn.closest(".sec").hidden = true; // nothing useful to save until a number is set
    } else {
      saveBtn.addEventListener("click", function () {
        var blob = new Blob([buildVCard()], { type: "text/vcard;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = "Aura-Pharmacy.vcf";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        showToast("افتح الملف لحفظ جهة الاتصال · Contact ready");
      });
    }
  }

  var root = document.documentElement;
  // iOS Safari only applies :active (press effect) when a touch listener exists
  document.addEventListener("touchstart", function () {}, { passive: true });
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- Interactive pill (logo) ---------- */
  var orb = $(".logo-orb"), disc = $('[data-action="pill"]');
  if (orb && disc) {
    var popTimer;
    disc.addEventListener("click", function () {
      orb.classList.remove("pop");
      void orb.offsetWidth; // restart animations on rapid taps
      orb.classList.add("pop");
      if (navigator.vibrate) { try { navigator.vibrate([8, 40, 8]); } catch (e) { /* ignore */ } }
      clearTimeout(popTimer);
      popTimer = setTimeout(function () { orb.classList.remove("pop"); }, 1200);
    });
    if (!reduce) {
      var tiltTo = function (e) {
        var r = disc.getBoundingClientRect();
        var x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2));
        var y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2));
        disc.style.setProperty("--ty", (x * 16).toFixed(2) + "deg");
        disc.style.setProperty("--tx", (-y * 16).toFixed(2) + "deg");
      };
      var tiltReset = function () { disc.style.removeProperty("--tx"); disc.style.removeProperty("--ty"); };
      disc.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" || e.buttons) tiltTo(e); });
      disc.addEventListener("pointerdown", tiltTo);
      disc.addEventListener("pointerup", tiltReset);
      disc.addEventListener("pointerleave", tiltReset);
      disc.addEventListener("pointercancel", tiltReset);
    }
  }

  /* ---------- Scroll reveal ---------- */
  var srEls = $$(".sr");
  if (reduce || !("IntersectionObserver" in window)) {
    srEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      var batch = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.setProperty("--d", (batch++ * 0.09).toFixed(2) + "s"); // stagger items entering together
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    srEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Scroll-linked motion (smoothed) ---------- */
  var hero = $("[data-parallax]"), heroBox = $(".hero");
  var rail = $(".rail"), orbs = $$(".orb");
  var floaters = $$(".tile .icon3d, .cliq .icon3d, .map-place .icon3d");
  var cur = window.scrollY || 0, target = cur, vel = 0, ticking = false, lastY = cur;

  function maxScroll() { return Math.max(1, root.scrollHeight - window.innerHeight); }

  function render() {
    var diff = target - cur;
    cur += diff * 0.14;
    if (Math.abs(diff) < 0.3) cur = target;
    vel += ((cur - lastY) - vel) * 0.2;
    lastY = cur;

    var p = Math.min(1, Math.max(0, cur / maxScroll()));
    root.style.setProperty("--p", p.toFixed(4));
    root.style.setProperty("--v", Math.max(-60, Math.min(60, vel * 4)).toFixed(1));

    if (hero && heroBox) {
      var hh = heroBox.offsetHeight || 1;
      var hp = Math.min(1, Math.max(0, cur / hh));
      hero.style.transform = "translate3d(0," + (cur * 0.24).toFixed(1) + "px,0) scale(" + (1 - hp * 0.14).toFixed(4) + ")";
      hero.style.opacity = Math.max(0, 1 - hp * 1.1).toFixed(3);
    }
    if (orbs[0]) orbs[0].style.transform = "translate3d(0," + (-cur * 0.18).toFixed(1) + "px,0)";
    if (orbs[1]) orbs[1].style.transform = "translate3d(0," + (-cur * 0.32).toFixed(1) + "px,0)";
    if (orbs[2]) orbs[2].style.transform = "translate3d(0," + (-cur * 0.45).toFixed(1) + "px,0)";

    var vh = window.innerHeight;
    floaters.forEach(function (ic) {
      var r = ic.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var c = ((r.top + r.height / 2) / vh - .5) * 2; // -1 (top) … 1 (bottom)
      ic.style.setProperty("--sp", Math.max(-1, Math.min(1, c)).toFixed(3));
    });

    root.classList.toggle("scrolled", cur > 40);

    if (cur !== target || Math.abs(vel) > 0.05) { requestAnimationFrame(render); }
    else { ticking = false; vel = 0; root.style.setProperty("--v", "0"); }
  }
  function onScroll() {
    target = window.scrollY || 0;
    if (!ticking) { ticking = true; requestAnimationFrame(render); }
  }
  function updateRail() { if (rail) rail.classList.toggle("on", root.scrollHeight - window.innerHeight > 120); }

  if (!reduce) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { updateRail(); onScroll(); }, { passive: true });
    window.addEventListener("load", function () { updateRail(); onScroll(); });
    updateRail(); ticking = true; requestAnimationFrame(render);
  }

  /* ---------- Subtle 3D tilt (desktop pointers only) ---------- */
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && !reduce) {
    $$(".tile:not(.is-soon)").forEach(function (t) {
      t.addEventListener("pointermove", function (e) {
        var r = t.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        t.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        t.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
      });
      t.addEventListener("pointerleave", function () {
        t.style.removeProperty("--rx"); t.style.removeProperty("--ry");
      });
    });
  }
})();
