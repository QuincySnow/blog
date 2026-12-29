# 站点美化计划（2026-12-29）

基于 2026-12-29 的 BrowserSkill 实测、GitHub 星数调查与 Astro 模板对比，规划后续 UI 打磨。目标不是换皮，而是把「阅读舒服 + 个人身份明确」两件事做好。

## 1. 现状与结论

- 技术栈：Astro 7 + Tailwind 4 + Pagefind，静态部署 GitHub Pages（`.github/workflows/main.yml`）。
- 已完成（2026-12-29）：
  - 无障碍/合规审计项修复（skip link、aria、theme-color、color-scheme、搜索转义、语言按钮语义等）。
  - E2E 改回 Playwright headless Chromium（21 条，约 1.5 秒）。
  - `?lang=` 深連結與文章語言切換對應翻譯版本。
- 当前工作区已有未提交的美化 WIP：
  - 文章页：正文 760px、16px / 1.85、段落与标题间距加大、标题与 meta 左对齐、TOC 靠近正文（对照 Astro 模板后由 780px 调整为 760px）。
  - 首页：主栏 880px、bio、GitHub/RSS/关于链接、Topics chips。
- 核心问题判断：
  1. 正文之前 980px 对中文太长（一行约 55 字）；参考站普遍 512–760px，最终定在 760px（接近 Astro Theme Pure）。
  2. 首页之前信息层级不足：只有站名+一句话+文章列表，缺「作者是谁、写什么、从哪里看」。
  3. 视觉识别度偏低：Atkinson + 蓝色强调 + 通用列表，干净但容易像 starter。

## 2. 模板参考与取舍

GitHub 星数/分叉为 2026-12-29 数据。

| 模板 | Stars | 取舍 |
|---|---:|---|
| AstroPaper | 5268 | **主参考**：单栏窄阅读、首页 bio + social + Featured + Recent、MIT、持续维护 |
| Astro Theme Pure | 1151 | **备选**：博客+文档、功能较完整、Apache-2.0 |
| Astro Micro | 544 | **技术栈参考**：零 UI 框架、Pagefind、可选评论，MIT |
| Astro Cactus | 1769 | 极简等宽、列表干净；可参考其克制 |
| Retypeset | 718 | 排版/字体优先；可参考标题目录与正文节奏 |
| Whono | 184 | 中文极简双栏，窄窗折叠；可参考双栏信息组织 |
| Spectre | 164 | 终端气质很贴 Linux 主题，但**无 license**，只作灵感不抄代码 |
| Fuwari / Firefly / Mizuki | 5237 / 2615 / 1871 | **不直接套**：动漫插画/卡片感强，与 Linux 教学笔记气质不符 |
| AstroWind | 6226 | 不是博客主题，是营销 landing page，不参考 |

已确定方向：**借 AstroPaper 的信息架构和阅读尺度，加少量终端/技术笔记本的识别元素；不套动漫主题，不引入重型 UI 框架。**

## 3. 目标与非目标

**目标**
- 中文正文舒适阅读：约 45–47 字/行、16px、1.85 行高，标题/正文左对齐成一条视觉线。
- 首页能回答：这是谁、写什么、怎么看（bio、Topics、文章索引、订阅/仓库入口）。
- 中英文体验一致：文案、日期、标签、导航都跟随页面/UI 语言。
- 保留现有优点：快、静态、无框架、深色模式完整、无 console error、e2e 全绿。
- 有一处可记忆的视觉识别，而不是靠堆装饰。

**非目标（本阶段不做）**
- 不改 Astro 路由/集合结构，不引入 React/Vue/Svelte。
- 不套 Fuwari/Firefly/Mizuki 风格，不做全幅动漫插画。
- 不加大量动画、3D、粒子、渐变卡片。
- 不做高成本 CMS/评论系统。
- 不改变现有文章内容语义；补翻译/OG 不在本次范围。

## 4. 设计方向

- **气质**：技术笔记本 / 编辑索引，而不是 SaaS 卡片或动漫个人站。
- **排版**：沿用 Atkinson（已加载、可读性好）；标题字重更明确，正文 16px；等宽只用于代码、日期/序号等数据性信息。
- **颜色**：保留现有蓝 `#2337ff` / 深色 `#8b9bff` 与对比度达标；识别元素可选终端绿/橙作为极少量点缀，先不加第二强调色，避免花。
- **布局**：
  - 文章页：760px 正文 + 280px TOC，1160px 外层 grid 居中；左对齐标题块；窄屏 16px。
  - 首页：880px 主栏，Hero（名字/定位/bio/链接）→ Topics chips → Recent posts。
  - 列表页（posts/tags）：与首页共享 880px 节奏和间距。
- **动效**：只保留必要的 hover/focus 与一处进场节奏；`prefers-reduced-motion` 已全局兜底。

## 5. 分阶段任务

### P0：收尾当前 WIP（小）

- [x] 复核文章页 760px / 16px 在 1920、1280、900 以下断点的表现。
- [x] 复核首页 Hero、Topics、最近文章在桌面/窄窗/深色模式的表现。
- [x] 确认 bio 文案（当前 `site/src/i18n.ts` 的 `home.bio` 为初稿）。
- [x] 跑 `bun run build`、`bun run test`、`bun run test:e2e`，截图留档。
- [x] 提交并 push 当前 3 个文件的改动（`i18n.ts`、`BlogPost.astro`、`index.astro`）。

验收：无溢出/错位；e2e 21/21、vitest 22/22、build 314 pages。

### P1：文章阅读体验精修（小–中）

- [x] 标题块：长标题换行、日期/更新日期 meta、tags 间距复核；小屏标题字级适当收敛。
- [x] 正文元素：列表、引用、callout、表格、代码块在 760px 下的间距/字号统一；`h2` 上间距核对。
- [x] TOC：≤1280 宽度下与正文间距、≤900 隐藏逻辑复核；长目录粘性滚动不遮挡标题。
- [x] 内文图片：补 `width/height`（CLS）与移动端缩放；保留 zoom 键盘可用。
- [x] 元信息：文章页可选显示阅读时间/字数（决定不加，保持页面干净）。
- 涉及：`site/src/layouts/BlogPost.astro`、`site/src/styles/global.css`、必要时 `scripts/generate-og` 无关。

验收：桌面与窄窗无横向滚动；正文行宽稳定；Lighthouse 可访问性不退化。

### P2：首页与列表页信息架构（中）

- [x] 补全 bio 中英文定稿；Hero 保持 2 句以内，避免空泛。
- [x] Topics：保留 top 8 chips；标签名称/数量是否显示待定（数量目前未显示，避免双语计数混淆）。
- [x] 曾实现「Featured / 置顶」机制（frontmatter `featured: true`，首页最多 2 篇）；用户反馈无用，已完整撤除（schema、i18n、文章 frontmatter、首页区块/CSS、e2e 均还原）。首页保留 Hero → Topics → Recent 8 篇。
- [x] 统一文章列表页（`posts/index.astro`）与首页卡片节奏；列表页可复用同一列表样式或至少相同 padding/gap。
- [x] 列表页序号/日期/标签层级复盘，避免只有标题堆叠。
- 涉及：`site/src/pages/index.astro`、`site/src/pages/posts/index.astro`、`site/src/content.config.ts`（若做 featured）、`i18n.ts`。

验收：首页 880px 内信息完整，首屏看到身份+主题+最近文章；桌面/窄窗一致。

### P3：视觉识别（中，需先确认方向）

候选（只做一个，避免堆叠）：
- A. 首页 hero 右上/标题旁加小型终端提示符/窗口标记（纯 CSS/SVG，贴合 Linux 主题）。
- B. 站点标题使用「`~/notes`」式小标记 + 日期等宽处理；全站沿用一处。
- C. 一张轻量 SVG/绘制头图（不用动漫插画，不增加大图 LCP）。

- [x] 选定并实施方案 A：首页 hero `$ QuincySnow▍` 终端提示符（纯 CSS，无外部资源/动画）；日期等宽数字补齐。
- [x] 应用到首页 hero（未改 OG 模板，无需重生成 PNG）。
- [x] 深色/浅色与 44px 触控、对比度复核。

验收：一眼能认出是 QuincySnow 的站，但不影响阅读和加载；不新增网络图片。

### P4：细节与质量地板（小）

- [x] 字体：评估 `.woff` → `.woff2`（当前环境无转换工具、字体合计约 47KB，保留 `.woff` 与既有 preload 策略）。
- [x] 文章页 TOC 的无 JS 降级（决定暂缓：需构建时生成静态目录，成本较高）。
- [x] 标签详情页标题/文章列表与首页节奏统一，检查图片 lazy 与占位高度（P2 已统一）。
- [x] 深色模式：代码块、表格、callout、标签 chip 对比度复查；修复搜索 `<mark>`、代码注释、复制按钮焦点环对比度。
- [x] 修复低优先级审计遗留：markdown 内文图片宽高已由 P1 rehype 插件补齐；搜索面板触控尺寸实测达标，无需调整。

### P5：验收与发布（每次阶段结束）

```bash
cd site
bun run build      # 应成功，约 314 页
bun run test       # 22 用例
bun run test:e2e   # Playwright headless，21 用例
```

- [x] BrowserSkill 或 Playwright 截图：首页/文章/标签/关于 × 桌面/窄窗 × 浅色/深色。
- [x] 检查页面无 console error、无 failed request、无横向滚动。
- [x] 更新本计划状态与提交记录。
- [x] 分阶段 commit；全部通过后 push（GitHub Actions 部署结果需在 Actions 页面确认）。

## 6. 风险与待确认

- **bio 文案**：当前是 AI 初稿，需作者确认语气/领域关键词。
- **Featured**：已决定不做（用户反馈无用）；如未来需要置顶，再加 schema/frontmatter。
- **正文变窄后的长表格**：已有 `.table-scroll`，窄窗需确认滚动条不挤占正文。
- **OG 图**：只要改站名/标题/视觉、新增文章，需 `bun run og` 并只提交变化的 PNG（该脚本会重绘全部，注意还原无变化文件）。
- **授权**：只参考 MIT/Apache 模板；Dante 为 GPL-3.0、Spectre 无 license，只能看思路，不复制代码/资源。

## 7. 建议执行顺序

1. P0 收尾并提交现有 WIP（先让当前效果落地）。
2. P1 文章阅读细节（收益最大、风险最低）。
3. P2 首页/列表信息架构（决定是否需要 featured）。
4. P3 视觉识别（等用户确认 A/B/C）。
5. P4 零散优化。
6. P5 验收与部署验证。

## 8. 执行记录（2026-12-29）

- `50cd16f` feat(ui): narrow article measure and enrich homepage hero
- `3be1d01` docs: add site beautification plan
- `e62b72e` fix(article): refine reading rhythm, TOC and inline image dimensions
- `b5797b8` feat(ui): add featured posts and unify list layouts
- `2327c55` feat(ui): add terminal prompt identity and tabular dates
- `c2d3bc7` fix(a11y): improve search mark, code comment and copy focus contrast
- 最终验证：`bun run build` 314 pages、`bun run test` 22/22、`bun run test:e2e` 23/23（移除 Featured 的两个 e2e 测试后）；首页/文章/列表/标签/关于在浅色/深色与桌面/窄窗下通过 Playwright 检查。
- 保留项：`.woff` 字体、TOC 纯 JS 生成（无 JS 时侧栏为空）；Featured 已撤除，首页不再显示精选区块。
- 追加调整（用户反馈正文仍挤）：对照 AstroPaper（736px/16px）、Astro Micro（616px/16px）、Chiri（512px/15px）、Antfu（650px/16px）等正文页后，将本站正文从 780px/18px/1.85 收紧到 680px/17px/1.9；用户反馈可再宽一点，先后调到 720px、最终 760px/16px/1.85（约 47 字/行，对齐中文 Astro 模板的 16px 基准），保留加大后的段落/标题/代码块/表格/图片间距；窄屏 16px。 追加适配大屏：`html { font-size: clamp(1rem, calc(0.625rem + 0.3125vw), 1.375rem); text-size-adjust: 100% }` 与 rem 宽度，1080p（1920px）保持 760px / 16px，2K（2560px）放大到 855px / 18px，4K 上限 1045px / 22px；1100px 以下隐藏 TOC 避免正文被侧栏挤压；修复 TOC 点击锚点后的高亮（rootMargin `-10px 0px -75% 0px`）。
