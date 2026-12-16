/* 主题（日间 / 夜间）：默认跟随系统，手动切换后记住选择。置于 <head> 同步加载，避免首屏闪烁。 */
(function () {
  var KEY = 'fanwen-theme';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var COLORS = { light: '#faf7f0', dark: '#15120e' };
  var LABELS = { light: '切换到夜间模式', dark: '切换到日间模式' };

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function system() {
    return media && media.matches ? 'dark' : 'light';
  }
  function preferred() {
    var s = stored();
    return s === 'dark' || s === 'light' ? s : system();
  }
  function paint(theme) {
    root.setAttribute('data-theme', theme);
    var meta = document.getElementById('themeColor');
    if (meta) meta.setAttribute('content', COLORS[theme] || COLORS.light);
    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-label', LABELS[theme]);
      btns[i].setAttribute('title', LABELS[theme]);
      btns[i].setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
  }
  function apply(theme, persist) {
    paint(theme);
    if (persist) {
      try { localStorage.setItem(KEY, theme); } catch (e) { /* 隐私模式等场景忽略 */ }
    }
  }
  function toggle() {
    apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  }
  function wire() {
    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', toggle);
    paint(root.getAttribute('data-theme') || preferred());
  }

  // 首屏：立即写入 data-theme（此时 <body> 尚未解析，按钮稍后补上标签）
  apply(preferred(), false);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();

  // 未手动选择时，跟随系统外观变化
  if (media) {
    var onChange = function (e) {
      var s = stored();
      if (s !== 'dark' && s !== 'light') apply(e.matches ? 'dark' : 'light', false);
    };
    if (media.addEventListener) media.addEventListener('change', onChange);
    else if (media.addListener) media.addListener(onChange);
  }
})();
