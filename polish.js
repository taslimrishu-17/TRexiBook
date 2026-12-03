/* TRexiBook v31 — polish layer (UI only; never touches app.js logic). */
(function () {
  "use strict";
  var HAPTICS = true; // set false to turn off the tiny vibration on taps
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  try { sessionStorage.setItem("tb-splash", "1"); } catch (e) {}

  /* Sliding indicator under the active tab (Dictionary tabs + direction toggle). */
  function setupSeg(box) {
    var btns = Array.prototype.filter.call(box.children, function (c) { return c.classList.contains("tab-btn"); });
    if (!btns.length) return;
    var ind = document.createElement("span");
    ind.className = "seg-ind";
    ind.setAttribute("aria-hidden", "true");
    box.insertBefore(ind, box.firstChild);
    var queued = false;
    function place() {
      queued = false;
      var a = btns.filter(function (b) { return b.classList.contains("active"); })[0];
      if (!a || !box.offsetWidth) {
        if (box.classList.contains("has-ind")) box.classList.remove("has-ind");
        return;
      }
      var first = !box.classList.contains("has-ind");
      if (first) ind.style.transition = "none";
      ind.style.width = a.offsetWidth + "px";
      ind.style.transform = "translateX(" + a.offsetLeft + "px)";
      if (first) {
        box.classList.add("has-ind");
        void ind.offsetWidth;
        requestAnimationFrame(function () { ind.style.transition = ""; });
      }
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(place); } }
    new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) if (recs[i].target !== box) { queue(); return; }
    }).observe(box, { attributes: true, attributeFilter: ["class"], subtree: true });
    if (window.ResizeObserver) new ResizeObserver(queue).observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
    queue();
  }
  Array.prototype.forEach.call(document.querySelectorAll(".tabs, .direction-toggle"), setupSeg);

  /* Ripple on buttons. */
  if (!reduce) {
    document.addEventListener("pointerdown", function (e) {
      var b = e.target.closest && e.target.closest(".btn, .icon-btn");
      if (!b || b.disabled) return;
      var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
      var s = document.createElement("span");
      s.className = "ripple";
      s.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (e.clientX - r.left - d / 2) + "px;top:" + (e.clientY - r.top - d / 2) + "px";
      b.appendChild(s);
      setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 600);
    }, { passive: true });
  }

  /* Light haptic tick on tabs, PIN pad and Send. */
  if (HAPTICS && navigator.vibrate) {
    document.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".tab-btn, .lock-pad button, #sendMsgBtn")) {
        try { navigator.vibrate(6); } catch (err) {}
      }
    }, true);
  }

  var sb = document.getElementById("sendMsgBtn"); if (sb && !sb.getAttribute("aria-label")) sb.setAttribute("aria-label", "Send");

  /* Keep the sticky A–Z bar just under the header. */
  var hdr = document.querySelector(".app-header");
  function hh() { if (hdr && hdr.offsetHeight) document.documentElement.style.setProperty("--hdr-h", hdr.offsetHeight + "px"); }
  hh();
  if (window.ResizeObserver && hdr) new ResizeObserver(hh).observe(hdr);

  /* Back-to-top button for the long vocabulary list. */
  var top = document.createElement("button");
  top.id = "tbTop"; top.type = "button"; top.setAttribute("aria-label", "Back to top"); top.textContent = "↑";
  top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
  document.body.appendChild(top);
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; top.classList.toggle("show", window.scrollY > 700); });
  }, { passive: true });

  /* ---- Chat extras: date separators, big emoji, scroll-to-bottom, send state ---- */
  var list = document.getElementById("chatMessages");
  if (list) {
    var dayLabel = function (ts) {
      var d = new Date(ts), n = new Date();
      var diff = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
      if (diff === 0) return "Today";
      if (diff === 1) return "Yesterday";
      return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: d.getFullYear() === n.getFullYear() ? undefined : "numeric" });
    };
    var emojiRe = null;
    try { emojiRe = new RegExp("^(?:\\p{Extended_Pictographic}|\\u200d|\\ufe0f|\\s)+$", "u"); } catch (e) {}
    var obs = new MutationObserver(function () { enhance(); });
    var enhance = function () {
      Array.prototype.forEach.call(list.querySelectorAll("li.date-sep"), function (x) { x.remove(); });
      var prev = "", lis = Array.prototype.slice.call(list.children);
      lis.forEach(function (li) {
        var ts = +li.getAttribute("data-ts");
        if (!ts) return;
        var key = new Date(ts).toDateString();
        if (key !== prev) {
          prev = key;
          var sep = document.createElement("li");
          sep.className = "date-sep"; sep.textContent = dayLabel(ts);
          list.insertBefore(sep, li);
        }
        var t = li.querySelector(".msg-text");
        if (emojiRe && t && !li.classList.contains("emoji-only")) {
          var s = (t.textContent || "").trim();
          if (s && s.length <= 12 && emojiRe.test(s) && li.querySelectorAll(".reply-quote").length === 0) li.classList.add("emoji-only");
        }
      });
      obs.takeRecords();
      fab();
    };
    obs.observe(list, { childList: true });

    var down = document.createElement("button");
    down.id = "tbDown"; down.type = "button"; down.setAttribute("aria-label", "Jump to latest"); down.textContent = "↓";
    down.addEventListener("click", function () { list.scrollTo({ top: list.scrollHeight, behavior: reduce ? "auto" : "smooth" }); });
    document.body.appendChild(down);
    var fab = function () { down.classList.toggle("show", list.scrollHeight - list.scrollTop - list.clientHeight > 320); };
    var ft = false;
    list.addEventListener("scroll", function () { if (!ft) { ft = true; requestAnimationFrame(function () { ft = false; fab(); }); } }, { passive: true });

    var inp = document.getElementById("chatInput");
    var send = document.getElementById("sendMsgBtn");
    var sync = function () { if (inp && send) send.classList.toggle("is-empty", !inp.value.trim()); };
    if (inp && send) {
      inp.addEventListener("input", sync);
      // (?v=35, queue #65) No 300ms polling interval any more: the
      // input event covers typing, and app.js calls
      // window.__tbSyncSendBtn() after every programmatic change
      // (send, draft restore, chat close) — so the mic/send morph
      // follows at once without waking the JS thread 3×/second.
      window.__tbSyncSendBtn = sync;
      sync();
    }
    enhance();
  }

  /* A–Z jump row (?v=30, queue #35): the row scrolls with a hidden
     scrollbar, so edge fades (CSS) show it scrolls — .scrolled / .at-end
     hide the fade on a side with no more letters. Tapping a letter still
     jumps to that section (anchor untouched); the pill also scrolls
     itself into view so the tapped letter never hides off-screen. */
  (function () {
    var bar = document.getElementById("letterJump");
    if (!bar) return;
    var ticking = false;
    var update = function () {
      ticking = false;
      var max = bar.scrollWidth - bar.clientWidth;
      bar.classList.toggle("scrolled", bar.scrollLeft > 4);
      bar.classList.toggle("at-end", bar.scrollLeft >= max - 2);
    };
    var queue = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    bar.addEventListener("scroll", queue, { passive: true });
    bar.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      try { a.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" }); } catch (err) {}
    });
    update();
    if (window.ResizeObserver) new ResizeObserver(queue).observe(bar);
  })();

  /* Chats filter bar (?v=32, queue #36): 5 filter buttons overflowed the
     pill on phone widths, so the bar scrolls with a hidden scrollbar and
     edge fades (CSS) show it scrolls - .scrolled / .at-end hide the fade
     on a side with no more buttons. Tapping a filter still switches the
     filter (app.js untouched); the button also scrolls itself into view
     so the tapped filter never hides off-screen. ResizeObserver re-checks
     when Messaging opens (the bar is hidden until then). */
  (function () {
    var bar = document.getElementById("chatFilters");
    if (!bar) return;
    var ticking = false;
    var update = function () {
      ticking = false;
      var max = bar.scrollWidth - bar.clientWidth;
      bar.classList.toggle("scrolled", bar.scrollLeft > 4);
      bar.classList.toggle("at-end", bar.scrollLeft >= max - 2);
    };
    var queue = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    bar.addEventListener("scroll", queue, { passive: true });
    bar.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".filter-btn") : null;
      if (!b) return;
      try { b.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" }); } catch (err) {}
    });
    update();
    if (window.ResizeObserver) new ResizeObserver(queue).observe(bar);
  })();

  /* Chats-tab stories row (?v=33, queue #56): same edge fades as the
     A–Z bar (?v=30) and the filter pill (?v=32) — the row scrolls with
     a hidden scrollbar, so a circle cut off at the right edge read as
     overflow. polish.js toggles .scrolled / .at-end from scroll
     position; tapping a circle scrolls it into view. Stories load
     async, so a MutationObserver re-checks when the row's circles
     change (ResizeObserver alone only fires on the row's own size). */
  (function () {
    var row = document.getElementById("storiesRow");
    if (!row) return;
    var ticking = false;
    var update = function () {
      ticking = false;
      var max = row.scrollWidth - row.clientWidth;
      row.classList.toggle("scrolled", row.scrollLeft > 4);
      row.classList.toggle("at-end", row.scrollLeft >= max - 2);
    };
    var queue = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    row.addEventListener("scroll", queue, { passive: true });
    row.addEventListener("click", function (e) {
      var c = e.target && e.target.closest ? e.target.closest(".story-circle") : null;
      if (!c) return;
      try { c.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" }); } catch (err) {}
    });
    if (window.MutationObserver) new MutationObserver(queue).observe(row, { childList: true });
    update();
    if (window.ResizeObserver) new ResizeObserver(queue).observe(row);
  })();
})();

/* ---- Liquid Glass theme options (?v=37) ----
   Wupp-style theme customisation, stored in localStorage only
   ("trexibook-glass"). Visual only — no privacy change, no Ghost
   Mode, no hidden ticks. The head boot script in index.html already
   applied these before first paint; this module wires the Settings
   UI and applies changes immediately. */
(function () {
  "use strict";
  var KEY = "trexibook-glass";
  var DEFAULTS = { glass: true, bubble: "rounded", tick: "classic", home: "classic", wallpaper: 0, accent: "" };
  var BUBBLES = ["rounded", "squircle", "pill"];
  var TICKS = ["classic", "dots"];
  var HOMES = ["classic", "compact"];
  var ACCENTS = ["#0d9488", "#0284c7", "#7c3aed", "#e11d48", "#d97706", "#059669"];

  function load() {
    var p = {};
    try { p = JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch (e) { p = {}; }
    var out = {};
    out.glass = p.glass === false ? false : true;
    out.bubble = BUBBLES.indexOf(p.bubble) !== -1 ? p.bubble : DEFAULTS.bubble;
    out.tick = TICKS.indexOf(p.tick) !== -1 ? p.tick : DEFAULTS.tick;
    out.home = HOMES.indexOf(p.home) !== -1 ? p.home : DEFAULTS.home;
    out.wallpaper = (typeof p.wallpaper === "number" && p.wallpaper >= 0 && p.wallpaper <= 6) ? p.wallpaper : DEFAULTS.wallpaper;
    out.accent = (typeof p.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(p.accent)) ? p.accent.toLowerCase() : "";
    return out;
  }
  var prefs = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }

  function apply() {
    var h = document.documentElement;
    h.setAttribute("data-glass", prefs.glass ? "on" : "off");
    h.setAttribute("data-bubble", prefs.bubble);
    h.setAttribute("data-tick", prefs.tick);
    h.setAttribute("data-home", prefs.home);
    if (prefs.accent) h.style.setProperty("--glass-accent", prefs.accent);
    else h.style.removeProperty("--glass-accent");
    applyWallpaperVisual();
    syncUI();
  }

  /* Global default wallpaper: a per-chat wallpaper (or custom colour)
     always wins — only touch #chatMessages when no per-chat wallpaper
     is active. app.js applyWallpaper() reads the same key, so the
     next chat open agrees with this. */
  function applyWallpaperVisual() {
    var el = document.getElementById("chatMessages");
    if (!el) return;
    var hasPerChat = false;
    for (var i = 1; i <= 6; i++) if (el.classList.contains("wp-" + i)) { hasPerChat = true; break; }
    if (el.style.background) hasPerChat = true;
    if (hasPerChat) return;
    for (var j = 1; j <= 6; j++) el.classList.remove("wp-" + j);
    if (prefs.wallpaper > 0) el.classList.add("wp-" + prefs.wallpaper);
  }

  function mark(rowId, attr, value) {
    var row = document.getElementById(rowId);
    if (!row) return;
    Array.prototype.forEach.call(row.querySelectorAll("[" + attr + "]"), function (b) {
      var on = b.getAttribute(attr) === String(value);
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function syncUI() {
    mark("glassToggleRow", "data-glass", prefs.glass ? "on" : "off");
    mark("glassBubbleRow", "data-glass-bubble", prefs.bubble);
    mark("glassTickRow", "data-glass-tick", prefs.tick);
    mark("glassHomeRow", "data-glass-home", prefs.home);
    mark("glassWallpaperRow", "data-glass-wp", prefs.wallpaper);
    mark("glassAccentRow", "data-glass-accent", prefs.accent);
  }

  function bind(rowId, attr, fn) {
    var row = document.getElementById(rowId);
    if (!row) return;
    row.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[" + attr + "]") : null;
      if (!b) return;
      fn(b.getAttribute(attr));
    });
  }
  bind("glassToggleRow", "data-glass", function (v) { prefs.glass = (v === "on"); save(); apply(); });
  bind("glassBubbleRow", "data-glass-bubble", function (v) { if (BUBBLES.indexOf(v) !== -1) { prefs.bubble = v; save(); apply(); } });
  bind("glassTickRow", "data-glass-tick", function (v) { if (TICKS.indexOf(v) !== -1) { prefs.tick = v; save(); apply(); } });
  bind("glassHomeRow", "data-glass-home", function (v) { if (HOMES.indexOf(v) !== -1) { prefs.home = v; save(); apply(); } });
  bind("glassWallpaperRow", "data-glass-wp", function (v) {
    var n = parseInt(v, 10);
    if (isNaN(n) || n < 0 || n > 6) return;
    prefs.wallpaper = n; save(); apply();
    /* Re-apply through app.js when a chat is open, so a per-chat
       wallpaper (which wins) is respected exactly as on chat open. */
    if (window.__tbApplyGlassWallpaper) { try { window.__tbApplyGlassWallpaper(); } catch (err) {} }
  });
  bind("glassAccentRow", "data-glass-accent", function (v) {
    if (v === "" || ACCENTS.indexOf((v || "").toLowerCase()) !== -1) { prefs.accent = (v || "").toLowerCase(); save(); apply(); }
  });

  apply();
})();
