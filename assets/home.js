(function () {
  'use strict';
  var KEY_READ = 'fanwen-read-v1';
  var root = (document.body.dataset.root || '').replace(/\/$/, '');
  var grid = document.getElementById('cardGrid');
  if (!grid) return;

  function getRead() {
    try { var arr = JSON.parse(localStorage.getItem(KEY_READ) || '[]'); return Array.isArray(arr) ? arr : []; }
    catch (e) { return []; }
  }

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  var read = getRead();

  /* ---------- 已熟读状态 ---------- */
  cards.forEach(function (c) {
    if (read.indexOf(Number(c.dataset.id)) !== -1) c.classList.add('is-read');
  });
  var readCount = document.getElementById('readCount');
  var progressBar = document.getElementById('progressBar');
  var total = cards.length;
  var done = cards.filter(function (c) { return c.classList.contains('is-read'); }).length;
  if (readCount) readCount.textContent = done;
  if (progressBar) {
    progressBar.setAttribute('aria-valuenow', done);
    progressBar.firstElementChild.style.width = total ? (done / total * 100) + '%' : '0%';
  }

  /* ---------- 分类 + 搜索 ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
  var searchInput = document.getElementById('searchInput');
  var resultNote = document.getElementById('resultNote');
  var emptyState = document.getElementById('emptyState');
  var state = { cat: 'all', q: '' };

  function readUrl() {
    var p = new URLSearchParams(location.search);
    var cat = p.get('cat');
    if (cat && chips.some(function (c) { return c.dataset.filter === cat; })) state.cat = cat;
    if (p.get('q')) state.q = p.get('q');
  }
  function syncUrl() {
    var p = new URLSearchParams();
    if (state.cat !== 'all') p.set('cat', state.cat);
    if (state.q) p.set('q', state.q);
    var s = p.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) {}
  }

  function apply() {
    var tokens = state.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var visible = 0;
    cards.forEach(function (c) {
      var okCat = state.cat === 'all' || c.dataset.cat === state.cat;
      var hay = c.dataset.search || '';
      var okQ = tokens.every(function (t) { return hay.indexOf(t) !== -1; });
      var show = okCat && okQ;
      c.classList.toggle('is-hidden', !show);
      if (show) visible++;
    });
    chips.forEach(function (ch) {
      var on = ch.dataset.filter === state.cat;
      ch.classList.toggle('is-active', on);
      ch.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (emptyState) emptyState.hidden = visible !== 0;
    if (resultNote) {
      if (state.cat === 'all' && !state.q) { resultNote.hidden = true; }
      else {
        var catName = state.cat === 'all' ? '全部范文' : (chips.filter(function (c) { return c.dataset.filter === state.cat; })[0].textContent.trim().replace(/\s*\d+\s*$/, ''));
        resultNote.hidden = false;
        resultNote.innerHTML = '当前筛选：' + (state.q ? '“<b>' + escapeHtml(state.q) + '</b>”' : '<b>' + escapeHtml(catName) + '</b>') + ' · 共 <b>' + visible + '</b> 篇';
      }
    }
  }
  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; });
  }

  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      state.cat = ch.dataset.filter;
      apply(); syncUrl();
    });
  });

  if (searchInput) {
    var timer;
    searchInput.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { state.q = searchInput.value; apply(); syncUrl(); }, 120);
    });
    var clearBtn = document.getElementById('clearSearch');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      searchInput.value = ''; state.q = ''; apply(); syncUrl(); searchInput.focus();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && searchInput && document.activeElement !== searchInput) {
      e.preventDefault(); searchInput.focus();
    }
  });

  /* ---------- 随机抽一篇 ---------- */
  var randomBtns = Array.prototype.slice.call(document.querySelectorAll('#randomBtn, [data-random-cat]'));
  randomBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-random-cat') || state.cat;
      var pool = cards.filter(function (c) {
        var okCat = cat === 'all' || c.dataset.cat === cat;
        return okCat && !c.classList.contains('is-hidden');
      });
      if (!pool.length) pool = cards;
      var pick = pool[Math.floor(Math.random() * pool.length)];
      var link = pick.querySelector('.card-link');
      if (link) location.href = link.getAttribute('href');
    });
  });

  readUrl();
  if (searchInput && state.q) searchInput.value = state.q;
  apply();
  syncUrl();

  /* 支持从别的页面回来时刷新已读状态（bfcache） */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) location.reload();
  });
})();
