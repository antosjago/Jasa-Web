// ---------- Performa: mousemove dibatasi 1x per frame (tilt, glow, spotlight, magnetik) ----------
(function () {
  const orig = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (t, fn, o) {
    if (t === 'mousemove' && typeof fn === 'function') {
      let ev, q = 0; const self = this;
      return orig.call(this, t, function (e) { ev = e; if (q) return; q = 1; requestAnimationFrame(() => { q = 0; fn.call(self, ev); }); }, o);
    }
    return orig.call(this, t, fn, o);
  };
})();

// ---------- Anti-bug intro: selalu mulai dari atas (abaikan #hash & restore scroll) ----------
(function () {
  const root = document.documentElement;
  if (!root.classList.contains('has-intro')) return;
  if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const top = () => { if (!root.classList.contains('done')) scrollTo(0, 0); };
  top(); addEventListener('load', top); addEventListener('pageshow', top);
  [100, 400, 900].forEach(t => setTimeout(top, t));
})();

// ---------- Intro (ringan): huruf J membesar & memudar, isi hero muncul dari tengah ----------
// Tidak ada lagi pecahan huruf / ratusan span: yang beranimasi hanya ±6 blok hero, jadi mulus di HP.
(function () {
  const root = document.documentElement, intro = document.getElementById('intro');
  if (!intro) return;
  if (!root.classList.contains('has-intro')) { intro.remove(); return; }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const blocks = [...document.querySelectorAll('.hero-content > *, .hero-visual')];
  blocks.forEach((el, k) => el.style.setProperty('--i', k));

  let ended = false;
  const finish = () => { if (ended) return; ended = true; root.classList.add('go', 'done'); intro.remove(); };
  const burst = () => {
    if (ended) return;
    const vx = innerWidth / 2, vy = innerHeight / 2;
    const rects = blocks.map(el => el.getBoundingClientRect());   // baca dulu, tulis kemudian
    blocks.forEach((el, k) => {
      const r = rects[k];
      el.style.setProperty('--dx', (vx - (r.left + r.width / 2)) + 'px');
      el.style.setProperty('--dy', (vy - (r.top + r.height / 2)) + 'px');
      el.style.setProperty('--r', (Math.random() * 60 - 30) + 'deg');
    });
    intro.classList.add('break');
    root.classList.add('go');
    setTimeout(finish, 1500);
  };
  setTimeout(burst, 1900);
  intro.addEventListener('click', () => { if (!intro.classList.contains('break')) burst(); });
})();

// ---------- Data demo (tiap demo = halaman di folder /demos) ----------
const demoData = {
  kinetix:  { title: 'CONTOH: Kentang Kopi (Web + 3D)',     file: 'demos/kinetix.html',  bar: '#17100c', fg: '#ffffff', hi: '#ffffff' },
  noma:     { title: 'CONTOH: Noma Brew (Web + APK)',       file: 'demos/noma.html',     bar: '#2a1810', fg: '#ffffff', hi: '#ffffff' },
  voltwash: { title: 'CONTOH: VoltWash (3D + APK)',         file: 'demos/voltwash.html', bar: '#04110d', fg: '#ffffff', hi: '#ffffff' },
  janis:    { title: 'KARYA ASLI: Janis Tri Putra — Portfolio', file: 'https://my-portofolio-0jm.pages.dev', bar: '#07090e', fg: '#ffffff', hi: '#ffffff' },
  luma:     { title: 'CONTOH: Luma Space (Web Standar)',    file: 'demos/luma.html',     bar: '#fafafa', fg: '#0a0a0b', hi: '#0a0a0b' }
};

const DEMO_V = '7';  // naikkan angka ini kalau demo diubah, supaya cache browser tidak dipakai
const demoSrc = key => demoData[key].file + '?phone=1&v=' + DEMO_V;

function applyBar(screenEl, d) {
  screenEl.style.setProperty('--sb-bg', d.bar);
  screenEl.style.setProperty('--sb-fg', d.fg);
  screenEl.style.setProperty('--hi', d.hi);
}

// ---------- Filter kategori ----------
const filterBtns = document.querySelectorAll('.filter-btn');
const portfolioCards = document.querySelectorAll('.portfolio-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filterValue = btn.getAttribute('data-filter');
    portfolioCards.forEach(card => {
      const categories = card.getAttribute('data-category').split(' ');
      card.style.display = (filterValue === 'all' || categories.includes(filterValue)) ? 'flex' : 'none';
    });
  });
});

// ---------- Modal iPhone 18 Pro Max ----------
const modal = document.getElementById('previewModal');
const modalPhone = document.getElementById('modalPhone');
const modalScreen = document.getElementById('modalScreen');
const mockupFrame = document.getElementById('mockupFrame');
const mockupTitle = document.getElementById('mockupTitle');
const mockupOpen = document.getElementById('mockupOpen');
const modalLoad = document.getElementById('modalLoad');
const LOAD_BAR = { bar: '#050506', fg: '#ffffff', hi: '#ffffff' };  // warna status bar saat layar loading (logo J)

// skala HP menyesuaikan tinggi/lebar layar (layar iPhone 18 Pro Max = 440 x 956 pt)
function fitModalPhone() {
  const frame = 2 * (4 + 9);
  const availH = window.innerHeight - 32 - 90;       // ruang untuk caption
  const availW = window.innerWidth - 32 - frame;
  const s = Math.min(.95, availH / 956, availW / 440);
  modalPhone.style.setProperty('--s', Math.max(.35, s).toFixed(3));
}

function openPreview(key) {
  const d = demoData[key];
  if (!d) return;
  mockupTitle.textContent = d.title;
  mockupOpen.href = d.file;
  applyBar(modalScreen, LOAD_BAR);
  modalLoad.classList.remove('hide');
  mockupFrame.onload = () => {
    if (mockupFrame.getAttribute('src') === 'about:blank') return;
    setTimeout(() => { applyBar(modalScreen, d); modalLoad.classList.add('hide'); }, 250);
  };
  mockupFrame.src = demoSrc(key);
  fitModalPhone();
  modal.classList.add('show');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('lock');
  heroState.modal = true; heroSync();
}

function closePreview() {
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('lock');
  mockupFrame.src = 'about:blank';
  heroState.modal = false; heroSync();
}

window.addEventListener('resize', () => { if (modal.classList.contains('show')) fitModalPhone(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePreview(); });

// ---------- Hero phone: ganti demo otomatis ----------
// Iframe baru dimuat setelah intro selesai (supaya animasi huruf J tidak patah-patah),
// dan dijeda (lewat postMessage) saat hero tidak terlihat / modal terbuka / tab disembunyikan.
const heroFrame = document.getElementById('heroFrame');
const heroScreen = heroFrame.closest('.iphone-screen');
const heroLoad = document.getElementById('heroLoad');
const heroDots = document.querySelectorAll('#heroDots .dot');
const heroKeys = ['kinetix', 'noma', 'voltwash', 'luma'];
const heroState = { view: true, modal: false };
let heroIndex = 0, heroTimer, heroBooted = false;

const heroRunning = () => heroState.view && !heroState.modal && !document.hidden;
function heroPost() {
  try { heroFrame.contentWindow.postMessage(heroRunning() ? 'jx:resume' : 'jx:pause', '*'); } catch (e) {}
}
let heroLoadSeq = 0;
function loadHero(key) {
  const id = ++heroLoadSeq;
  applyBar(heroScreen, LOAD_BAR);
  const reveal = () => {
    if (id !== heroLoadSeq) return;       // sudah diganti demo lain
    applyBar(heroScreen, demoData[key]);
    heroFrame.style.opacity = 1;
    heroLoad.classList.add('hide');
    heroPost();
  };
  heroFrame.onload = () => {
    // abaikan event load dari halaman kosong (about:blank) -> jangan buka layar sebelum demo benar-benar termuat
    try { if (heroFrame.contentDocument && heroFrame.contentDocument.URL === 'about:blank') return; } catch (e) {}
    setTimeout(reveal, 250);               // beri jeda supaya frame pertama demo sudah tergambar
  };
  setTimeout(reveal, 10000);               // pengaman: koneksi lambat tetap tidak membuat layar menggantung
  heroFrame.src = demoSrc(key);
}
function showHero(i) {
  heroIndex = i;
  heroDots.forEach((d, n) => d.classList.toggle('active', n === i));
  heroFrame.style.opacity = 0;
  heroLoad.classList.remove('hide');
  setTimeout(() => loadHero(heroKeys[i]), 220);
}
function startHero() {
  clearInterval(heroTimer);
  heroTimer = setInterval(() => showHero((heroIndex + 1) % heroKeys.length), 7000);
}
function heroSync() {
  clearInterval(heroTimer);
  if (heroBooted && heroRunning()) startHero();
  heroPost();
}
heroFrame.style.transition = 'opacity .25s';
heroFrame.style.opacity = 0;

heroDots.forEach((dot, n) => dot.addEventListener('click', () => {
  clearInterval(heroTimer); showHero(n);
  if (heroRunning()) startHero();
}));

function bootHero() {
  if (heroBooted) return;
  heroBooted = true;
  loadHero('kinetix');
  startHero();
}
const rootEl = document.documentElement;
if (rootEl.classList.contains('has-intro') && !rootEl.classList.contains('done')) {
  const mo = new MutationObserver(() => {
    if (rootEl.classList.contains('done')) { mo.disconnect(); bootHero(); }
  });
  mo.observe(rootEl, { attributes: true, attributeFilter: ['class'] });
} else {
  bootHero();
}

// ---------- Tilt 3D halus untuk HP di hero ----------
const tiltWrap = document.getElementById('tiltWrap');
const heroVisual = tiltWrap.parentElement;
if (window.matchMedia('(hover: hover)').matches) {
  heroVisual.addEventListener('mousemove', e => {
    const r = heroVisual.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    tiltWrap.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 8}deg)`;
  });
  heroVisual.addEventListener('mouseleave', () => { tiltWrap.style.transform = ''; });
}

// ---------- Spotlight kartu ----------
document.querySelectorAll('.spot').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

// ---------- Navbar & reveal on scroll ----------
const navbar = document.getElementById('navbar');
const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 10);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 3) * 80 + 'ms';
  io.observe(el);
});

// ---------- Progress scroll ----------
const progress = document.getElementById('progress');
const setProgress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
setProgress();
addEventListener('scroll', setProgress, { passive: true });

// ---------- Cahaya mengikuti kursor ----------
const glow = document.getElementById('glow');
if (matchMedia('(hover: hover)').matches) {
  addEventListener('mousemove', e => {
    glow.classList.add('on');
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  }, { passive: true });
  document.addEventListener('mouseleave', () => glow.classList.remove('on'));

  // ---------- Tilt kartu portfolio ----------
  document.querySelectorAll('.portfolio-card').forEach(c => {
    c.addEventListener('mousemove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
      c.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 8 + 'deg');
    });
    c.addEventListener('mouseleave', () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
  });

  // ---------- Tombol magnetik ----------
  document.querySelectorAll('.btn-primary, .btn-nav, .btn-secondary').forEach(b => {
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .15}px ${(e.clientY - r.top - r.height / 2) * .25}px`;
    });
    b.addEventListener('mouseleave', () => { b.style.translate = ''; });
  });
}

// ---------- Background animasi: bintang berkelip + partikel naik ----------
(function () {
  const L = document.getElementById('bgfx'); if (!L) return;
  const R = Math.random, f = document.createDocumentFragment();
  const mob = matchMedia('(max-width: 600px)').matches;
  for (let i = 0; i < (mob ? 28 : 46); i++) {
    const e = document.createElement('i'); e.className = 'st';
    e.style.cssText = `left:${R() * 100}%;top:${R() * 100}%;--o:${.35 + R() * .5};animation-duration:${3 + R() * 4}s;animation-delay:-${R() * 7}s`;
    f.append(e);
  }
  for (let i = 0; i < (mob ? 8 : 14); i++) {
    const e = document.createElement('i'); e.className = 'rise';
    e.style.cssText = `left:${R() * 100}%;--dx:${R() * 80 - 40}px;animation-duration:${16 + R() * 16}s;animation-delay:-${R() * 28}s`;
    f.append(e);
  }
  L.append(f);
})();


// ---------- Animasi scroll: variasi reveal, stagger, parallax, scrollspy ----------
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const A = (sel, f) => document.querySelectorAll(sel).forEach((el, i) => { el.dataset.a = typeof f === 'function' ? f(i) : f; });
  A('.section-header, .filter-btns', 'head');
  A('.price-card', i => ['left', 'zoom', 'flip'][i % 3]);
  A('.portfolio-card', i => ['flip', 'zoom'][i % 2]);
  A('.step', 'left');
  A('.feature-card', i => ['zoom', 'flip'][i % 2]);
  A('.cta-box', 'zoom');
  A('.karya-asli', 'zoom');
  A('.sub-head', 'head');

  // stagger per kelompok saudara, delay dihapus setelah muncul supaya hover tidak ikut tertunda
  const groups = new Map();
  document.querySelectorAll('.reveal[data-a]').forEach(el => {
    const g = groups.get(el.parentElement) || []; g.push(el); groups.set(el.parentElement, g);
  });
  groups.forEach(list => list.forEach((el, i) => { el.style.transitionDelay = i * 110 + 'ms'; }));
  const clr = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { const el = e.target; setTimeout(() => { el.style.transitionDelay = ''; }, 2200); clr.unobserve(el); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal[data-a]').forEach(el => clr.observe(el));

  // scrollspy menu navigasi
  const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) spy.observe(t); });

  // parallax blob latar + marquee yang ikut ngebut saat scroll cepat
  const blobs = [...document.querySelectorAll('.bgfx .bl')], speeds = [.14, -.1, .2];
  const track = document.querySelector('.marquee-track');
  let last = scrollY, vel = 0, tick = false, an;
  function frame() {
    tick = false;
    blobs.forEach((b, i) => { b.style.transform = `translateY(${-scrollY * speeds[i % 3]}px)`; });
    vel += (Math.abs(scrollY - last) - vel) * .2; last = scrollY;
    an = an || (track && track.getAnimations && track.getAnimations()[0]);
    if (an) an.playbackRate = 1 + Math.min(vel * .35, 6);
    if (vel > .05) requestAnimationFrame(frame), tick = true;
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
})();


// ---------- Pengaman: elemen reveal yang sudah di layar tapi belum muncul dipaksa tampil ----------
(function () {
  let t = 0;
  const check = () => {
    t = 0;
    document.querySelectorAll('.reveal:not(.in)').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * .92 && r.bottom > 0) el.classList.add('in');
    });
  };
  const queue = () => { if (!t) t = setTimeout(check, 120); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('hashchange', queue);
  addEventListener('load', () => { setTimeout(check, 4000); setTimeout(check, 6000); });
})();


// ---------- Performa: hero demo berhenti saat tidak terlihat ----------
(function () {
  const vis = document.querySelector('.hero-visual');
  if (vis && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => { heroState.view = es[0].isIntersecting; heroSync(); }, { rootMargin: '80px' }).observe(vis);
  }
  document.addEventListener('visibilitychange', heroSync);
})();


// ---------- Performa: animasi infinite dijeda saat elemennya di luar layar ----------
(function () {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('anim-off', !e.isIntersecting)), { rootMargin: '120px' });
  document.querySelectorAll('.hero, .marquee, .silver-text, .icon-box, .price-card.featured, .cta-box, .btn-primary, .btn-nav, .float-chip, .tilt-wrap').forEach(el => io.observe(el));
})();
