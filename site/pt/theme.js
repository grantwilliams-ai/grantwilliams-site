// The Light / Dark button. The choice is kept in this browser only.
(function () {
  var root = document.documentElement, b = document.getElementById('mode');
  if (!b) return;
  function name() { b.textContent = root.getAttribute('data-theme') === 'light' ? "Escuro" : "Claro"; }
  b.hidden = false; name();
  b.addEventListener('click', function () {
    var t = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', t); name();
    try { localStorage.setItem('gw-theme', t); } catch (e) {}
  });
  addEventListener('storage', function (e) { if (e.key === 'gw-theme' && e.newValue) { root.setAttribute('data-theme', e.newValue); name(); } });
})();
