(function () {
  // Tema otomatis mengikuti pengaturan terang/gelap perangkat (memakai data-bs-theme milik Bootstrap)
  var dark = matchMedia('(prefers-color-scheme: dark)'), root = document.documentElement;
  function theme() { root.setAttribute('data-bs-theme', dark.matches ? 'dark' : 'light'); }
  theme();
  if (dark.addEventListener) dark.addEventListener('change', theme);

  // Navigasi: bagian aktif dihitung dari posisi scroll
  var nav = document.querySelector('.dock'), thumb = nav.querySelector('.thumb'),
      links = [].slice.call(nav.querySelectorAll('.dock-link')),
      secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }),
      cur = -1, tick = false, lock = 0;

  function place(a) {
    thumb.style.width = a.offsetWidth + 'px';
    thumb.style.height = a.offsetHeight + 'px';
    thumb.style.transform = 'translate(' + a.offsetLeft + 'px,' + a.offsetTop + 'px)';
  }
  function set(i) {
    if (i === cur) return;
    cur = i;
    links.forEach(function (l, k) { k === i ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); });
    place(links[i]);
  }
  function calc() {
    tick = false;
    if (Date.now() < lock) return;
    var y = innerHeight * 0.4, idx = 0;
    secs.forEach(function (s, k) { if (s.getBoundingClientRect().top <= y) idx = k; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) idx = secs.length - 1;
    set(idx);
  }
  function refresh() { var c = cur < 0 ? 0 : cur; cur = -1; set(c); }

  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(calc); } }, { passive: true });
  addEventListener('resize', refresh);
  links.forEach(function (a, k) {
    a.addEventListener('click', function () { set(k); lock = Date.now() + 900; setTimeout(calc, 950); });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  calc(); refresh();
})();
