(function () {
  var d = document.documentElement, seen = false;
  try { seen = sessionStorage.getItem('velqora-intro') === '1'; } catch (e) {}
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (seen || reduce) return;
  d.classList.add('intro-on');
  function done() {
    var el = document.getElementById('intro');
    d.classList.remove('intro-on');
    d.classList.add('intro-done');
    try { sessionStorage.setItem('velqora-intro', '1'); } catch (e) {}
    if (el) setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 100);
  }
  document.addEventListener('DOMContentLoaded', function () {
    var el = document.getElementById('intro');
    if (!el) { d.classList.remove('intro-on'); return; }
    el.addEventListener('click', function () { el.classList.add('skip'); setTimeout(done, 420); });
    setTimeout(done, 3600);
  });
})();
