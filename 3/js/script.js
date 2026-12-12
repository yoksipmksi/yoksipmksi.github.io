(function () {
  var root = document.documentElement;

  /* ---------- Tema terang/gelap ---------- */
  var dark = matchMedia('(prefers-color-scheme: dark)');
  var themeBtn = document.querySelector('.theme-btn');
  function saved() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
  function applyTheme(t) {
    root.setAttribute('data-bs-theme', t);
    if (!themeBtn) return;
    var isDark = t === 'dark';
    themeBtn.setAttribute('aria-pressed', isDark);
    themeBtn.querySelector('i').className = 'bi fs-5 ' + (isDark ? 'bi-sun' : 'bi-moon-stars');
    themeBtn.querySelector('.tip').textContent = isDark ? 'Tema terang' : 'Tema gelap';
  }
  applyTheme(saved() || (dark.matches ? 'dark' : 'light'));
  if (dark.addEventListener) dark.addEventListener('change', function () { if (!saved()) applyTheme(dark.matches ? 'dark' : 'light'); });
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch (e) {}
    applyTheme(next);
  });

  /* ---------- Navigasi: bagian aktif dihitung dari posisi scroll ---------- */
  var main = document.querySelector('main'),
      desk = matchMedia('(min-width: 992px)'),   // di layar ini yang bergulir adalah <main>, bukan halaman
      nav = document.querySelector('.dock'), thumb = nav.querySelector('.thumb'),
      links = [].slice.call(nav.querySelectorAll('a.dock-link')),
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
    if (Date.now() < lock) return;
    var y, atEnd, idx = 0;
    if (desk.matches) {
      y = main.getBoundingClientRect().top + main.clientHeight * 0.4;
      atEnd = main.scrollTop + main.clientHeight >= main.scrollHeight - 4;
    } else {
      y = innerHeight * 0.4;
      atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    }
    secs.forEach(function (s, k) { if (s.getBoundingClientRect().top <= y) idx = k; });
    if (atEnd) idx = secs.length - 1;
    set(idx);
  }

  /* ---------- Foto berpindah dari hero menjadi latar panel kiri ---------- */
  var flyEl = document.querySelector('.side-photo'),
      heroSlot = document.querySelector('.hero-slot'),
      side = document.querySelector('.side'),
      xl = matchMedia('(min-width: 1200px)'),
      reduce = matchMedia('(prefers-reduced-motion: reduce)'),
      DIST = 340,          // jarak scroll (px) sampai foto selesai pindah
      PHOTO_H = 0.5;       // tinggi foto = setengah tinggi panel (samakan dengan "height: 50%" di CSS)

  function fly() {
    if (!flyEl) return;
    if (!xl.matches) { if (flyEl.hasAttribute('style')) flyEl.removeAttribute('style'); return; }   // layar kecil: tampil statis
    var p = Math.min(1, Math.max(0, main.scrollTop / DIST));
    if (reduce.matches) p = p > 0.25 ? 1 : 0;
    var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;   // easeInOutCubic
    var a = heroSlot.getBoundingClientRect(), s = side.getBoundingClientRect();
    if (!a.width) return;
    var w = a.width + (s.width - a.width) * e,
        h = a.height + (s.height * PHOTO_H - a.height) * e;
    flyEl.style.setProperty('--p', e.toFixed(3));
    flyEl.style.left = ((a.left - s.left) * (1 - e)) + 'px';
    flyEl.style.top = ((a.top - s.top) * (1 - e)) + 'px';
    flyEl.style.width = w + 'px';
    flyEl.style.height = h + 'px';
  }

  function frame() { tick = false; calc(); fly(); }
  function onScroll() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
  function refresh() { var c = cur < 0 ? 0 : cur; cur = -1; set(c); fly(); }

  main.addEventListener('scroll', onScroll, { passive: true });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', refresh);
  links.forEach(function (a, k) {
    a.addEventListener('click', function () { set(k); lock = Date.now() + 900; setTimeout(calc, 950); });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  calc(); refresh();
})();
