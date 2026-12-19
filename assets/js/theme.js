/* Tema antes de pintar, para evitar parpadeos.
   Va en un archivo propio (y no inline) para que la CSP pueda ser script-src 'self'. */
(function () {
  try {
    var t = localStorage.getItem('theme');
    if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
