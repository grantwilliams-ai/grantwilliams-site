/* ============================================================
   AI Consciousness and Welfare Library (/library/)
   Search box, and opening a folded list when a link points
   inside it. The page reads fine without this file.
   ============================================================ */

(function () {
  "use strict";
  var lib = document.querySelector(".lib");
  if (!lib) return;

  /* ---------- a link to a source inside a folded list opens the list ---------- */
  function openFor(hash) {
    if (!hash || hash.length < 2) return;
    var el;
    try { el = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return; }
    if (!el) return;
    var d = el.closest("details");
    if (d && !d.open) {
      d.open = true;
      el.scrollIntoView();
    }
  }
  window.addEventListener("hashchange", function () { openFor(location.hash); });
  openFor(location.hash);

  /* ---------- search ---------- */
  var box = document.getElementById("libSearch");
  var status = document.getElementById("libStatus");
  var clear = document.getElementById("libClear");
  if (!box || !status) return;

  var shelfItems = Array.prototype.slice.call(document.querySelectorAll("#shelves .src"));
  var allItems = Array.prototype.slice.call(document.querySelectorAll(".lib .src"));
  var shelves = Array.prototype.slice.call(document.querySelectorAll("#shelves .lib-shelf"));
  var folds = Array.prototype.slice.call(document.querySelectorAll(".lib details"));
  var text = new Map();
  allItems.forEach(function (li) { text.set(li, li.textContent.toLowerCase()); });
  var openedByMe = [];

  function run() {
    var words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) {
      lib.classList.remove("is-searching");
      allItems.forEach(function (li) { li.hidden = false; });
      shelves.forEach(function (s) { s.hidden = false; });
      folds.forEach(function (d) { d.hidden = false; });
      openedByMe.forEach(function (d) { d.open = false; });
      openedByMe = [];
      status.textContent = "";
      return;
    }
    lib.classList.add("is-searching");
    allItems.forEach(function (li) {
      var t = text.get(li);
      li.hidden = !words.every(function (w) { return t.indexOf(w) !== -1; });
    });
    folds.forEach(function (d) {
      var any = d.querySelector(".src:not([hidden])");
      d.hidden = !any;
      if (any && !d.open) { d.open = true; openedByMe.push(d); }
    });
    shelves.forEach(function (s) { s.hidden = !s.querySelector(".src:not([hidden])"); });
    var n = shelfItems.filter(function (li) { return !li.hidden; }).length;
    status.textContent = n === 0 ? "No sources match." : n === 1 ? "1 source matches." : n + " sources match.";
  }

  box.addEventListener("input", run);
  if (clear) clear.addEventListener("click", function () { box.value = ""; run(); box.focus(); });
})();
