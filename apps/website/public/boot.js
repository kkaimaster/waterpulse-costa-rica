(function () {
  try {
    var theme = localStorage.getItem('wp.theme');
    if (theme !== 'light' && theme !== 'dark') {
      theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.dataset.theme = theme;
    var lang = localStorage.getItem('wp.lang');
    if (lang === 'en' || lang === 'es') document.documentElement.lang = lang;
  } catch {
    document.documentElement.dataset.theme = 'light';
  }
})();
