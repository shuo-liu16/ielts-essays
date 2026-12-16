#!/usr/bin/env node
/* 内容校验：篇数、分类、字段完整性、英文词数与原书标注是否一致 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const cats = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'categories.json'), 'utf8'));
const dir = path.join(ROOT, 'data', 'essays');
const essays = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => {
  const e = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  e.__file = f;
  return e;
}).sort((a, b) => a.id - b.id);

let errors = 0, warnings = 0;
const err = m => { errors++; console.log('  ✗ ' + m); };
const warn = m => { warnings++; console.log('  ! ' + m); };

console.log(`分类：${cats.length} 个；范文：${essays.length} 篇`);

const catIds = new Set(cats.map(c => c.id));
const seenIds = new Set(), seenSlugs = new Set();
essays.forEach((e, i) => {
  const tag = `#${e.id} ${e.title || e.__file}`;
  if (e.id !== i + 1) err(`${tag}: id 不连续（期望 ${i + 1}）`);
  if (seenIds.has(e.id)) err(`${tag}: id 重复`); seenIds.add(e.id);
  if (seenSlugs.has(e.slug)) err(`${tag}: slug 重复`); seenSlugs.add(e.slug);
  if (!catIds.has(e.category)) err(`${tag}: 未知分类 ${e.category}`);
  if (!e.slug || !/^[a-z0-9-]+$/.test(e.slug)) err(`${tag}: slug 非法 "${e.slug}"`);
  ['title', 'question', 'questionZh', 'commentary', 'vocab', 'sentences', 'paragraphs'].forEach(k => {
    if (e[k] === undefined || (Array.isArray(e[k]) && !e[k].length)) err(`${tag}: 缺少 ${k}`);
  });
  (e.paragraphs || []).forEach((p, j) => {
    if (!p.en || !p.zh) err(`${tag}: 第 ${j + 1} 段缺少 en 或 zh`);
  });
  const wc = (e.paragraphs || []).map(p => p.en).join(' ').trim().split(/\s+/).length;
  if (Math.abs(wc - (e.words || 0)) > 3) warn(`${tag}: 英文词数 ${wc}，原书标注 ${e.words}（差 ${wc - e.words}）`);
  if ((e.sentences || []).length !== 3) warn(`${tag}: 必背句 ${e.sentences.length} 条（原书为 3 条）`);
  (e.vocab || []).forEach((v, j) => { if (!v.w || !v.zh) err(`${tag}: vocab[${j}] 不完整`); });
  (e.sentences || []).forEach((s, j) => { if (!s.en || !s.zh) err(`${tag}: sentence[${j}] 缺少 en/zh`); });
});

cats.forEach(c => {
  const n = essays.filter(e => e.category === c.id).length;
  if (!n) err(`分类 ${c.id} 没有范文`);
  console.log(`  ${c.zh}: ${n} 篇`);
});
console.log(`词汇短语合计：${essays.reduce((n, e) => n + e.vocab.length, 0)}；必背句合计：${essays.reduce((n, e) => n + e.sentences.length, 0)}`);
console.log(errors ? `\n校验失败：${errors} 个错误，${warnings} 个提醒` : `\n校验通过（${warnings} 个提醒）`);
process.exit(errors ? 1 : 0);
