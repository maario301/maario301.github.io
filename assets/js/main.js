/* Portfolio de Mario Monzón Peso — tema, idioma y menú móvil */
(function () {
  'use strict';

  var root = document.documentElement;
  var EN = window.I18N_EN || {};
  /* Las páginas secundarias (p. ej. privacidad) declaran data-page en <html>
     y usan sus propias claves de título y descripción: "<página>.meta.title". */
  var page = root.getAttribute('data-page');
  var metaPrefix = page ? page + '.meta.' : 'meta.';
  var ES_UI = window.I18N_ES_UI || {};
  var CV = {
    es: 'assets/cv/CV_Mario_Monzon_Peso.pdf',
    en: 'assets/cv/CV_Mario_Monzon_Peso_EN.pdf'
  };

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* almacenamiento no disponible */ }
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  /* ---------- Idioma ---------- */
  var lang = 'es';
  var nodes = [];   // { el, kind: 'text' | 'aria' | 'alt', key, es }

  function collect(selector, attr, kind) {
    document.querySelectorAll(selector).forEach(function (el) {
      var es = kind === 'text' ? el.textContent
        : el.getAttribute(kind === 'aria' ? 'aria-label' : 'alt');
      nodes.push({ el: el, kind: kind, key: el.getAttribute(attr), es: es });
    });
  }
  collect('[data-i18n]', 'data-i18n', 'text');
  collect('[data-i18n-aria]', 'data-i18n-aria', 'aria');
  collect('[data-i18n-alt]', 'data-i18n-alt', 'alt');

  function ui(key) {
    return lang === 'en' ? (EN[key] || ES_UI[key]) : ES_UI[key];
  }

  var langBtn = document.getElementById('lang-toggle');
  var langLabel = document.getElementById('lang-label');
  var themeBtn = document.getElementById('theme-toggle');
  var navBtn = document.getElementById('nav-toggle');
  var nav = document.getElementById('nav');

  function syncLabels() {
    var dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-label', ui(dark ? 'ui.themeToLight' : 'ui.themeToDark'));
    if (!nav || !navBtn) return;   // páginas sin menú de secciones
    var open = nav.classList.contains('is-open');
    navBtn.setAttribute('aria-label', ui(open ? 'ui.menuClose' : 'ui.menuOpen'));
  }

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'es';
    nodes.forEach(function (n) {
      var value = lang === 'en' && EN[n.key] != null ? EN[n.key] : n.es;
      if (n.kind === 'text') n.el.textContent = value;
      else n.el.setAttribute(n.kind === 'aria' ? 'aria-label' : 'alt', value);
    });
    root.lang = lang;
    document.title = ui(metaPrefix + 'title');
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', ui(metaPrefix + 'description'));

    ['cv-link', 'cv-link-2'].forEach(function (id) {
      var a = document.getElementById(id);
      if (a) a.setAttribute('href', CV[lang]);
    });

    langLabel.textContent = lang === 'en' ? 'ES' : 'EN';
    var hint = lang === 'en' ? 'Cambiar a español' : 'Switch to English';
    langBtn.setAttribute('aria-label', hint);
    langBtn.setAttribute('title', hint);
    syncLabels();
  }

  langBtn.addEventListener('click', function () {
    var next = lang === 'en' ? 'es' : 'en';
    setLang(next);
    store('lang', next);
  });

  /* ---------- Tema ---------- */
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store('theme', next);
    syncLabels();
  });

  /* ---------- Menú móvil ---------- */
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    navBtn.setAttribute('aria-expanded', String(open));
    syncLabels();
  }
  if (nav && navBtn) {
    navBtn.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        navBtn.focus();
      }
    });
  }

  /* ---------- Sección activa en la navegación ---------- */
  var links = {};
  if (nav) {
    nav.querySelectorAll('a[href^="#"]').forEach(function (a) {
      links[a.getAttribute('href').slice(1)] = a;
    });
  }
  if (nav && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(links).forEach(function (id) {
          if (id === entry.target.id) links[id].setAttribute('aria-current', 'true');
          else links[id].removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  /* ---------- Inicio ---------- */
  document.getElementById('year').textContent = String(new Date().getFullYear());

  var param = new URLSearchParams(location.search).get('lang');
  var initial = param || read('lang') ||
    ((navigator.language || 'es').toLowerCase().indexOf('es') === 0 ? 'es' : 'en');
  setLang(initial);
})();
