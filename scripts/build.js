#!/usr/bin/env node
/* 静态站点生成器：读取 data/ 下的分类与范文 JSON，输出到 dist/ */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const DIST = path.join(ROOT, 'dist');

const SITE = {
  name: '范文馆',
  en: 'IELTS ESSAY LIBRARY',
  tagline: '雅思写作真经 · 33 篇范文与解析',
  source: '《雅思写作真经总纲》第 8 卷「素材背诵」'
};

const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const pad2 = n => String(n).padStart(2, '0');

function loadData() {
  const categories = JSON.parse(fs.readFileSync(path.join(DATA, 'categories.json'), 'utf8'));
  const dir = path.join(DATA, 'essays');
  const essays = fs.readdirSync(dir)
    .filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .sort((a, b) => a.id - b.id);
  return { categories, essays };
}

function countWords(essay) {
  return essay.paragraphs.map(p => p.en).join(' ').trim().split(/\s+/).length;
}

function writeFile(rel, content) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

/* ---------- 公共片段 ---------- */

/* 话题主题色：白天用 color，夜间用提亮后的 colorDark（生成 CSS 变量，避免在 HTML 里写死） */
let CATEGORIES = [];

function themeVars() {
  const light = CATEGORIES.map(c => `--k-${c.id}:${c.color}`).join(';');
  const dark = CATEGORIES.map(c => `--k-${c.id}:${c.colorDark || c.color}`).join(';');
  return `<style>:root{${light}}@media screen{:root[data-theme="dark"]{${dark}}}</style>`;
}

const catVar = id => `--c:var(--k-${id})`;

function head({ title, desc, root, canonicalPath, extra = '' }) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#faf7f0" id="themeColor">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<script src="${root}assets/theme.js"></script>
${themeVars()}
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${root}assets/style.css">
${extra}</head>`;
}

function topbar(root, active = '') {
  const link = (href, label, key) =>
    `<a href="${root}${href}"${active === key ? ' aria-current="page" class="is-active"' : ''}>${label}</a>`;
  return `<a class="skip" href="#main">跳到正文</a>
<header class="topbar">
  <div class="wrap topbar-in">
    <a class="brand" href="${root}index.html" aria-label="${SITE.name} 首页">
      <span class="brand-seal" aria-hidden="true">范</span>
      <span class="brand-text"><strong>${SITE.name}</strong><small>${SITE.en}</small></span>
    </a>
    <nav class="topnav" aria-label="主导航">
      ${link('index.html', '全部范文', 'home')}
      ${link('index.html#categories', '话题分类', 'cat')}
      ${link('index.html#progress', '学习进度', 'progress')}
      <button class="theme-btn" type="button" data-theme-toggle aria-label="切换到夜间模式" title="切换到夜间模式" aria-pressed="false">
        <svg class="ic-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/></svg>
        <svg class="ic-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6"/></svg>
      </button>
    </nav>
  </div>
</header>`;
}

function footer(root) {
  return `<footer class="footer">
  <div class="wrap footer-in">
    <div class="footer-brand">
      <span class="brand-seal small" aria-hidden="true">范</span>
      <div><strong>${SITE.name}</strong><p>${SITE.tagline}</p></div>
    </div>
    <p class="footer-note">范文、点评、词汇与必背句整理自 ${SITE.source}（扫描版 PDF），逐字转录、仅作学习交流，版权归原作者及出版方所有；参考译文与题目译文由本站整理，仅供理解参考。</p>
    <p class="footer-copy">© ${new Date().getFullYear()} ${SITE.name} · Built as a static site for GitHub Pages</p>
  </div>
</footer>`;
}

function essayCard(e, cat, root, read = false) {
  const search = [e.title, e.question, e.questionZh || '', ...(e.vocab || []).map(v => v.w), e.paragraphs[0]?.en || ''].join(' ').toLowerCase();
  return `<article class="card${read ? ' is-read' : ''}" data-id="${e.id}" data-cat="${cat.id}" data-search="${esc(search)}">
  <a class="card-link" href="${root}essays/${e.slug}/">
    <div class="card-top">
      <span class="card-no">${pad2(e.id)}</span>
      <span class="pill" style="${catVar(cat.id)}">${esc(cat.zh)}</span>
      <span class="card-flag" aria-hidden="true">已熟读</span>
    </div>
    <h3 class="card-title">${esc(e.title)}</h3>
    <p class="card-q" lang="en">${esc(e.question)}</p>
    <div class="card-meta">
      <span>${e.words} words</span><i></i><span>${e.vocab.length} 个词汇短语</span><i></i><span>${e.sentences.length} 个必背句</span>
      <span class="card-arrow" aria-hidden="true">→</span>
    </div>
  </a>
</article>`;
}

/* ---------- 首页 ---------- */

function buildHome({ categories, essays }) {
  const counts = Object.fromEntries(categories.map(c => [c.id, essays.filter(e => e.category === c.id).length]));
  const catById = Object.fromEntries(categories.map(c => [c.id, c]));
  const totalVocab = essays.reduce((n, e) => n + e.vocab.length, 0);
  const totalSent = essays.reduce((n, e) => n + e.sentences.length, 0);

  const chips = `<div class="chips" role="tablist" aria-label="按话题筛选">
    <button class="chip is-active" role="tab" aria-selected="true" data-filter="all">全部 <b>${essays.length}</b></button>
    ${categories.map(c => `<button class="chip" role="tab" aria-selected="false" data-filter="${c.id}"><i style="${catVar(c.id)}"></i>${esc(c.zh)} <b>${counts[c.id]}</b></button>`).join('\n    ')}
  </div>`;

  const catNav = `<section class="section" id="categories">
  <div class="wrap">
    <div class="sec-head"><h2>按话题分类</h2><p>六大话题域，覆盖雅思写作 Task 2 的核心题库</p></div>
    <div class="cat-grid">
      ${categories.map(c => `<a class="cat-card" href="category/${c.id}/" style="${catVar(c.id)}">
        <span class="cat-en">${esc(c.en)}</span>
        <h3>${esc(c.zh)}</h3>
        <p>${esc(c.desc)}</p>
        <span class="cat-count">${counts[c.id]} 篇范文 <em>→</em></span>
      </a>`).join('\n      ')}
    </div>
  </div>
</section>`;

  const progress = `<section class="progress-band" id="progress" aria-label="学习进度">
  <div class="wrap progress-in">
    <div class="progress-copy">
      <span class="eyebrow">STUDY PROGRESS</span>
      <strong><span id="readCount">0</span><span class="dim"> / ${essays.length}</span> 篇已熟读</strong>
    </div>
    <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${essays.length}" aria-valuenow="0" id="progressBar"><span></span></div>
    <p class="progress-tip">读完一篇后，在文章底部点「标记已熟读」，进度只保存在本机浏览器。</p>
  </div>
</section>`;

  const body = `${topbar('', 'home')}
<main id="main">
  <section class="hero">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <p class="eyebrow">${esc(SITE.source)}</p>
        <h1>33 篇范文，<br>一座<span class="mark">写作素材馆</span>。</h1>
        <p class="hero-sub">按话题归类，一篇范文一页。英文原文、逐段参考译文、名师点评、词汇短语与必背三句，都在同一张纸上。</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#library">开始阅读</a>
          <button class="btn btn-ghost" id="randomBtn" type="button">随机抽一篇</button>
        </div>
      </div>
      <dl class="hero-stats">
        <div><dt>范文</dt><dd>${essays.length}<small>篇</small></dd></div>
        <div><dt>话题</dt><dd>${categories.length}<small>大</small></dd></div>
        <div><dt>词汇短语</dt><dd>${totalVocab}<small>个</small></dd></div>
        <div><dt>必背句</dt><dd>${totalSent}<small>句</small></dd></div>
      </dl>
    </div>
  </section>

  ${progress}
  ${catNav}

  <section class="section library" id="library">
    <div class="wrap">
      <div class="sec-head"><h2>全部范文</h2><p>按原书顺序排列 · 点击任一卡片进入单独页面</p></div>
      <div class="library-bar">
        ${chips}
        <label class="search">
          <span class="sr-only">搜索范文</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <input id="searchInput" type="search" placeholder="搜索标题、题目、关键词…" autocomplete="off">
        </label>
      </div>
      <p class="result-note" id="resultNote" hidden></p>
      <div class="card-grid" id="cardGrid">
        ${essays.map(e => essayCard(e, catById[e.category], '')).join('\n        ')}
      </div>
      <p class="empty" id="emptyState" hidden>没有找到匹配的范文，换个关键词或切换分类试试。</p>
    </div>
  </section>
</main>
<script src="assets/home.js" defer></script>
${footer('')}`;

  writeFile('index.html', head({
    title: `${SITE.name} · ${SITE.tagline}`,
    desc: '雅思写作真经 33 篇范文与解析：按教育、社会、文化、环境、技术、政府六大话题分类，一篇范文一页，含英文原文、参考译文、名师点评、词汇短语与必背句型。',
    root: '', canonicalPath: 'index.html'
  }) + '\n<body class="page-home">\n' + body + '\n</body>\n</html>\n');
}

/* ---------- 分类页 ---------- */

function buildCategory(cat, list, allCats, counts) {
  const root = '../../';
  const body = `${topbar(root, 'cat')}
<main id="main">
  <section class="cat-hero" style="${catVar(cat.id)}">
    <div class="wrap">
      <nav class="crumbs" aria-label="面包屑"><a href="${root}index.html">首页</a><span>/</span><a href="${root}index.html#categories">话题分类</a><span>/</span><em>${esc(cat.zh)}</em></nav>
      <p class="eyebrow">${esc(cat.en)}</p>
      <h1>${esc(cat.zh)}<span class="cat-num">${counts[cat.id]} 篇</span></h1>
      <p class="cat-desc">${esc(cat.desc)}</p>
      <div class="chips cat-switch">
        ${allCats.map(c => `<a class="chip${c.id === cat.id ? ' is-active' : ''}" href="${root}category/${c.id}/"><i style="${catVar(c.id)}"></i>${esc(c.zh)} <b>${counts[c.id]}</b></a>`).join('\n        ')}
      </div>
    </div>
  </section>
  <section class="section">
    <div class="wrap">
      <div class="card-grid">
        ${list.map(e => essayCard(e, cat, root)).join('\n        ')}
      </div>
      <div class="list-nav">
        <a class="btn btn-ghost" href="${root}index.html">← 返回全部范文</a>
        <button class="btn btn-ghost" id="randomBtn" type="button" data-random-cat="${cat.id}">在本类中随机抽一篇</button>
      </div>
    </div>
  </section>
</main>
<script src="${root}assets/home.js" defer></script>
${footer(root)}`;
  writeFile(`category/${cat.id}/index.html`, head({
    title: `${cat.zh}范文（${counts[cat.id]} 篇）· ${SITE.name}`,
    desc: `雅思写作${cat.zh}（${cat.en}）范文 ${counts[cat.id]} 篇：${cat.desc}`,
    root
  }) + `\n<body class="page-cat" data-root="${root}">\n` + body + '\n</body>\n</html>\n');
}

/* ---------- 范文页 ---------- */

function essayPage(e, cat, prev, next, siblings) {
  const root = '../../';
  const meta = [
    `${e.words} words`,
    `${e.vocab.length} 个词汇短语`,
    `${e.sentences.length} 个必背句`,
    e.sourcePages ? `原书 p.${e.sourcePages}` : null
  ].filter(Boolean);

  const paras = e.paragraphs.map((p, i) => `<div class="para">
        <p class="en" lang="en">${esc(p.en)}</p>
        <p class="zh" lang="zh-CN">${esc(p.zh)}</p>
      </div>`).join('\n      ');

  const commentary = e.commentary.map((c, i) => `<p${i === 0 ? ' class="lead-line"' : ''}>${esc(c)}</p>`).join('\n      ');

  const vocab = e.vocab.map(v => `<li class="vocab-item">
        <div class="vocab-head"><span class="vocab-w" lang="en">${esc(v.w)}</span>${v.ph ? `<span class="vocab-ph">${esc(v.ph)}</span>` : ''}${v.pos ? `<span class="vocab-pos">${esc(v.pos)}</span>` : v.ph ? '' : '<span class="vocab-tag">短语</span>'}</div>
        <div class="vocab-zh">${esc(v.zh)}</div>
      </li>`).join('\n      ');

  const sentences = e.sentences.map((s, i) => `<li class="sent">
        <span class="sent-no">${pad2(i + 1)}</span>
        <div><p class="sent-en" lang="en">${esc(s.en)}</p><p class="sent-zh">${esc(s.zh)}</p></div>
      </li>`).join('\n      ');

  const sib = siblings.filter(x => x.slug !== e.slug).slice(0, 6);

  const navLink = (item, dir) => item ? `<a class="pn-card ${dir}" href="${root}essays/${item.slug}/">
      <span class="pn-dir">${dir === 'prev' ? '← 上一篇' : '下一篇 →'}</span>
      <strong>${esc(item.title)}</strong>
      <small>${esc(item.question)}</small>
    </a>` : '<span class="pn-empty"></span>';

  const body = `${topbar(root, 'home')}
<main id="main" class="essay-main" data-root="${root}">
  <div class="wrap">
    <nav class="crumbs" aria-label="面包屑">
      <a href="${root}index.html">首页</a><span>/</span>
      <a href="${root}category/${cat.id}/">${esc(cat.zh)}</a><span>/</span><em>${esc(e.title)}</em>
    </nav>

    <header class="essay-head" style="${catVar(cat.id)}">
      <div class="essay-kicker">
        <span class="pill" style="${catVar(cat.id)}">${esc(cat.zh)} · ${esc(cat.en)}</span>
        <span class="essay-index">No.${pad2(e.id)} / ${e.total || 33}</span>
      </div>
      <h1>${esc(e.title)}</h1>
      <div class="question-box">
        <span class="label">WRITING TASK 2 · 题目</span>
        <p class="q-en" lang="en">${esc(e.question)}</p>
        ${e.questionZh ? `<p class="q-zh">${esc(e.questionZh)}</p>` : ''}
      </div>
      <ul class="essay-meta">${meta.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
    </header>

    <div class="reading-layout">
      <div class="reading-main">
        <div class="toolbar" id="toolbar">
          <div class="seg" role="group" aria-label="阅读模式">
            <button type="button" class="seg-btn is-active" data-mode="both">对照</button>
            <button type="button" class="seg-btn" data-mode="en">仅英文</button>
            <button type="button" class="seg-btn" data-mode="zh">仅中文</button>
          </div>
          <div class="tool-right">
            <div class="seg seg-font" role="group" aria-label="字号">
              <button type="button" class="seg-btn" data-font="-1" aria-label="减小字号">A−</button>
              <button type="button" class="seg-btn" data-font="1" aria-label="增大字号">A+</button>
            </div>
            <button type="button" class="tool-btn" id="printBtn">打印</button>
            <button type="button" class="tool-btn read-btn" id="readBtn" data-id="${e.id}" aria-pressed="false">标记已熟读</button>
          </div>
        </div>

        <nav class="toc-mobile" aria-label="本篇目录">
          <a href="#essay">范文</a><a href="#commentary">点评</a><a href="#vocab">词汇</a><a href="#sentences">必背句</a>
        </nav>

        <section class="chapter" id="essay" data-mode="both">
          <div class="chapter-head">
            <div><span class="chapter-no">01</span><h2>经典范文 <small>· 参考译文</small></h2></div>
            <span class="chapter-note">${e.words} words · 共 ${e.paragraphs.length} 段</span>
          </div>
          <div class="essay-body" id="essayBody">
      ${paras}
          </div>
          <p class="translate-note">参考译文为本站依据原文整理，旨在帮助理解行文逻辑与词汇用法，并非原书内容。</p>
        </section>

        <section class="chapter" id="commentary">
          <div class="chapter-head">
            <div><span class="chapter-no">02</span><h2>名师点评 <small>· 解析</small></h2></div>
            <span class="chapter-note">刘洪波老师点评</span>
          </div>
          <div class="commentary">
      ${commentary}
          </div>
        </section>

        <section class="chapter" id="vocab">
          <div class="chapter-head">
            <div><span class="chapter-no">03</span><h2>词汇和短语</h2></div>
            <span class="chapter-note">共 ${e.vocab.length} 个 · 先学词，再重读范文</span>
          </div>
          <ul class="vocab-grid">
      ${vocab}
          </ul>
        </section>

        <section class="chapter" id="sentences">
          <div class="chapter-head">
            <div><span class="chapter-no">04</span><h2>三分钟熟读或背诵 <small>· 三个最实用的句子</small></h2></div>
            <span class="chapter-note">背熟即可直接迁移到同类话题</span>
          </div>
          <ol class="sent-list">
      ${sentences}
          </ol>
        </section>

        <div class="read-cta">
          <div><strong>读完了？</strong><p>把这篇标记为已熟读，首页会记录你的进度。</p></div>
          <button type="button" class="btn btn-primary read-btn" data-id="${e.id}" aria-pressed="false">标记已熟读</button>
        </div>

        <nav class="pn" aria-label="上一篇与下一篇">
          ${navLink(prev, 'prev')}
          ${navLink(next, 'next')}
        </nav>
      </div>

      <aside class="reading-aside" aria-label="辅助导航">
        <div class="aside-box">
          <span class="aside-title">本篇目录</span>
          <nav class="toc" id="toc">
            <a href="#essay" class="is-active"><i>01</i>经典范文与译文</a>
            <a href="#commentary"><i>02</i>名师点评</a>
            <a href="#vocab"><i>03</i>词汇和短语</a>
            <a href="#sentences"><i>04</i>必背三句</a>
          </nav>
        </div>
        <div class="aside-box">
          <span class="aside-title">同话题范文</span>
          <ul class="sib-list">
            ${sib.map(s => `<li><a href="${root}essays/${s.slug}/"><b>${pad2(s.id)}</b>${esc(s.title)}</a></li>`).join('\n            ')}
          </ul>
          <a class="aside-more" href="${root}category/${cat.id}/">查看${esc(cat.zh)}全部 ${siblings.length} 篇 →</a>
        </div>
        <div class="aside-quote">
          <p>“好作文不是高难词汇的堆砌，<br>最简单的词汇也可以直指人心。”</p>
          <span>—— 原书点评</span>
        </div>
      </aside>
    </div>
  </div>
</main>
<script src="${root}assets/essay.js" defer></script>
${footer(root)}`;

  writeFile(`essays/${e.slug}/index.html`, head({
    title: `${e.title} · ${cat.zh}范文 · ${SITE.name}`,
    desc: `雅思写作${cat.zh}范文《${e.title}》：${e.words} 词英文原文、逐段参考译文、刘洪波老师点评、${e.vocab.length} 个词汇短语与三个必背句。`,
    root
  }) + `\n<body class="page-essay" data-root="${root}">\n` + body + '\n</body>\n</html>\n');
}

/* ---------- 404 ---------- */

function build404() {
  const html = `${head({ title: `页面没有找到 · ${SITE.name}`, desc: '404', root: '/ielts-essays/' })}
<body class="page-404">
<main class="notfound">
  <span class="brand-seal" aria-hidden="true">范</span>
  <p class="eyebrow">404 · PAGE NOT FOUND</p>
  <h1>这一页被折进了书缝里</h1>
  <p>你访问的页面不存在，可能是链接写错了，或者这篇范文还没被收录。</p>
  <a class="btn btn-primary" href="/ielts-essays/">回到范文馆首页</a>
</main>
</body>
</html>
`;
  writeFile('404.html', html);
}

/* ---------- 资源文件 ---------- */

function copyAssets() {
  for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) {
    const src = path.join(ROOT, 'assets', f);
    if (fs.statSync(src).isFile()) writeFile(`assets/${f}`, fs.readFileSync(src, 'utf8'));
  }
}

function main() {
  const { categories, essays } = loadData();
  CATEGORIES = categories;
  const catById = Object.fromEntries(categories.map(c => [c.id, c]));
  const counts = Object.fromEntries(categories.map(c => [c.id, essays.filter(e => e.category === c.id).length]));

  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  writeFile('.nojekyll', '');

  buildHome({ categories, essays });
  for (const c of categories) {
    buildCategory(c, essays.filter(e => e.category === c.id), categories, counts);
  }
  essays.forEach((e, i) => {
    const cat = catById[e.category];
    if (!cat) throw new Error(`Essay #${e.id} has unknown category ${e.category}`);
    const siblings = essays.filter(x => x.category === e.category);
    // 上一篇 / 下一篇按原书顺序（跨类别）
    essayPage({ ...e, total: essays.length }, cat, essays[i - 1], essays[i + 1], siblings);
  });
  build404();
  copyAssets();

  // 搜索索引（供后续扩展 / 调试）
  const index = essays.map(e => ({
    id: e.id, slug: e.slug, title: e.title, category: e.category, words: e.words,
    question: e.question, vocab: e.vocab.map(v => v.w)
  }));
  writeFile('data/index.json', JSON.stringify(index, null, 1));

  console.log(`✓ 已生成 ${essays.length} 篇范文页、${categories.length} 个分类页与首页 → dist/`);
}

main();
