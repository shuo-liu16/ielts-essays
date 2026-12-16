(function () {
  'use strict';
  var KEY_READ = 'fanwen-read-v1';
  var KEY_MODE = 'fanwen-mode';
  var KEY_FONT = 'fanwen-font';
  var FONTS = ['sm', 'md', 'lg', 'xl'];
  var root = (document.body.dataset.root || '').replace(/\/$/, '');

  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  /* ---------- 阅读模式：对照 / 仅英文 / 仅中文 ---------- */
  var essay = document.getElementById('essay');
  var modeBtns = document.querySelectorAll('.seg-btn[data-mode]');
  function setMode(mode) {
    if (!essay) return;
    if (['both', 'en', 'zh'].indexOf(mode) === -1) mode = 'both';
    essay.setAttribute('data-mode', mode);
    modeBtns.forEach(function (b) {
      var on = b.getAttribute('data-mode') === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    save(KEY_MODE, mode);
  }
  modeBtns.forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
  });
  setMode(load(KEY_MODE, 'both'));

  /* ---------- 字号档位 ---------- */
  var fontIdx = FONTS.indexOf(load(KEY_FONT, 'md'));
  if (fontIdx < 0) fontIdx = 1;
  function applyFont() {
    var f = FONTS[fontIdx];
    if (f === 'md') document.documentElement.removeAttribute('data-font');
    else document.documentElement.setAttribute('data-font', f);
    save(KEY_FONT, f);
  }
  document.querySelectorAll('[data-font]').forEach(function (b) {
    b.addEventListener('click', function () {
      fontIdx = Math.max(0, Math.min(FONTS.length - 1, fontIdx + Number(b.getAttribute('data-font'))));
      applyFont();
    });
  });
  applyFont();

  /* ---------- 已熟读 ---------- */
  var readBtns = document.querySelectorAll('.read-btn');
  function getRead() {
    var arr = load(KEY_READ, []);
    return Array.isArray(arr) ? arr : [];
  }
  function paintRead() {
    var id = readBtns.length ? Number(readBtns[0].getAttribute('data-id')) : null;
    var isRead = id !== null && getRead().indexOf(id) !== -1;
    readBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', isRead ? 'true' : 'false');
      if (b.classList.contains('tool-btn')) b.textContent = isRead ? '✓ 已熟读' : '标记已熟读';
      else b.textContent = isRead ? '✓ 已标记为熟读（点击取消）' : '标记已熟读';
    });
  }
  readBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = Number(b.getAttribute('data-id'));
      var arr = getRead();
      var i = arr.indexOf(id);
      if (i === -1) arr.push(id); else arr.splice(i, 1);
      save(KEY_READ, arr);
      paintRead();
    });
  });
  paintRead();

  /* ---------- 目录高亮 ---------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('#toc a'));
  var sections = tocLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if (sections.length) {
    var ticking = false;
    function updateToc() {
      ticking = false;
      var pos = window.scrollY + 180;
      var current = sections[0];
      sections.forEach(function (s) { if (s.offsetTop <= pos) current = s; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1];
      }
      tocLinks.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + current.id;
        a.classList.toggle('is-active', on);
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateToc); }
    }, { passive: true });
    updateToc();
  }

  /* ---------- 打印 ---------- */
  var printBtn = document.getElementById('printBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  /* 键盘快捷键：1 对照 / 2 仅英文 / 3 仅中文 */
  document.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '1') setMode('both');
    if (e.key === '2') setMode('en');
    if (e.key === '3') setMode('zh');
  });
})();
