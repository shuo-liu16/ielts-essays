# 范文馆 · IELTS ESSAY LIBRARY

把《雅思写作真经总纲》第 8 卷「素材背诵」的 96 页扫描稿整理成的一座静态网页馆：**33 篇范文、6 大话题分类、一篇范文一页**。

在线阅读：[https://shuo-liu16.github.io/ielts-essays/](https://shuo-liu16.github.io/ielts-essays/)

## 每篇范文页包含什么

| 板块 | 内容 |
| --- | --- |
| 题目 | 中文话题标题 + 英文 Writing Task 2 题目（含参考译文） |
| 经典范文与译文 | 完整英文原文（按自然段拆分，标注词数），逐段配中文参考译文 |
| 名师点评 | 刘洪波老师点评原文（写作观点、构思、语言亮点） |
| 词汇和短语 | 原书「词汇和短语」全部词条，含音标、词性、释义；短语单独标记 |
| 必背三句 | 「三分钟熟读或背诵本文最实用的三个句子」英文 + 中文译文 |

阅读体验方面：

- **日间 / 夜间模式**：顶栏右上角的日/月按钮一键切换「灯下夜读」暖墨暗色；默认跟随系统外观，手动切换后记住选择（`localStorage` 键 `fanwen-theme`），打印时自动回到纸白配色
- **三种模式**：对照 / 仅英文 / 仅中文（快捷键 `1` `2` `3`），适合精读与背诵
- **四档字号**：A- / A+ 调整，正文衬线字体、首段下沉首字
- **熟读进度**：每篇可「标记已熟读」，进度存在浏览器本地（`localStorage`），首页显示总进度
- **检索与筛选**：首页按话题分类筛选、搜索标题 / 题目 / 词汇短语（按 `/` 快速聚焦，支持 `?cat=&q=` 链接参数），还有「随机一篇」
- **打印样式**：打印时自动隐藏导航与工具栏，保留英中对照
- **响应式**：桌面端右侧有吸顶目录 + 同类文章，手机端为吸顶工具栏与通栏按钮
- 上一篇 / 下一篇按原书顺序跨分类串联，页脚注明原书页码

## 话题分类

| 分类 | 英文 | 篇数 | 范文 |
| --- | --- | --- | --- |
| 教育类 | EDUCATION | 5 | 教育目的、教育方法、教育内容、实习实践、教育·就业 |
| 社会类 | SOCIETY | 7 | 老人、妇女、儿童、工作·家庭、经济发展、媒体、犯罪 |
| 文化 / 生活方式 | CULTURE / LIFESTYLE | 7 | 多元文化、旅游发展、语言学习、快餐食品、建筑风格、流行时尚、意识形态 |
| 环境类 | ENVIRONMENT | 4 | 个人环保、燃油加价、减少航班、动物保护 |
| 技术类 | TECHNOLOGY | 4 | 网络生活、网络现实、科技产品、太空探索 |
| 政府类 | GOVERNMENT | 6 | 健康医疗、住房短缺、交通问题、资源分配、国防经费、国际援助 |

## 仓库结构

```
data/
  categories.json        6 个话题分类（id / 中英文名 / 描述 / 日间色 color / 夜间色 colorDark）
  essays/NN-slug.json    33 篇范文的结构化数据（每篇一个文件）
assets/
  style.css              全站样式（含日间 / 夜间两套主题变量、响应式与打印样式）
  theme.js               主题脚本（置于 <head>：跟随系统、切换、持久化，避免首屏闪烁）
  home.js                首页 / 分类页：筛选、搜索、进度、随机
  essay.js               范文页：对照模式、字号、熟读标记、目录高亮
  favicon.svg
scripts/
  check.js               数据校验（字段完整性、词数、必背句、重复 id 等）
  build.js               零依赖静态站点生成器：data/ → dist/
  serve.js               本地预览服务器（127.0.0.1:4173）
.github/workflows/pages.yml   GitHub Actions：校验 → 构建 → 部署 GitHub Pages
dist/                    构建产物（已忽略，由 Actions 生成并部署）
```

### 范文数据格式

```jsonc
{
  "id": 1,
  "slug": "purpose-of-university",
  "category": "education",
  "title": "教育目的",
  "question": "英文题目…",
  "questionZh": "题目参考译文…",
  "paragraphs": [{ "en": "英文段落…", "zh": "中文参考译文…" }],
  "words": 292,
  "commentary": ["写作观点：…", "本文给读者留下最深刻印象的是…"],
  "vocab": [{ "w": "workplace", "ph": "/ˈwɜːkpleɪs/", "pos": "n.", "zh": "职场，工作场所" }],
  "sentences": [{ "en": "必背句…", "zh": "中文译文…" }],
  "sourcePages": "204-206"
}
```

- `vocab` 中只有 `w` + `zh` 的条目视为短语，页面上标「短语」
- 分类的 `colorDark` 是夜间模式下的提亮色：构建时由 `themeVars()` 生成 `--k-<id>` 变量（白天 / 夜间各一套），页面里统一以 `--c: var(--k-<id>)` 引用，不要在 HTML 里写死颜色；夜间配色变量集中在 `assets/style.css` 的 `@media screen { :root[data-theme="dark"] }` 块，只作用于屏幕，打印自动回退到纸白
- `commentary` 为字符串数组，每条对应点评的一个自然段，页面会逐段排版
- `scripts/check.js` 会校验：33 篇、id 连续不重复、slug 唯一、分类存在、每段英中齐全、必背句 3 句、词数与 `words` 误差不超过 ±3 等

## 本地开发

需要 Node.js ≥ 18，无任何 npm 依赖：

```bash
npm run check    # 校验 data/ 下的范文数据
npm run build    # 生成 dist/（33 篇范文页 + 6 个分类页 + 首页 + 404）
npm run serve    # 本地预览 http://127.0.0.1:4173
```

## 部署

推送 `main` 分支即自动触发 `.github/workflows/pages.yml`：先 `node scripts/check.js` 校验内容，再 `node scripts/build.js` 构建，最后通过官方 Pages Actions 发布 `dist/`。仓库 Settings → Pages 的 Source 需为 **GitHub Actions**。站点全部使用相对路径，可直接部署在 `/<仓库名>/` 子路径下（404 页资源与「回到首页」链接按 `/ielts-essays/` 写死，如改仓库名需同步修改 `scripts/build.js` 的 `build404`）。

## 关于内容

- 英文范文、刘洪波老师点评、词汇和短语、必背三句均逐页转录自原书扫描稿；**中文段落译文、题目译文为参考译文**，供理解之用。
- 原书文字由扫描件 OCR 后逐篇对照页面图像人工校对，个别标点、拼写以原书为准；如发现舛误欢迎提 Issue 指正。
- 原书内容版权归原作者及出版方所有，本仓库仅作个人学习与背诵用途，请勿用于商业传播。
