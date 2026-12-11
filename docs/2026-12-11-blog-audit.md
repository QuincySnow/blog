# 博客审计：可访问性、Metadata 与界面排版

- 日期：2026-12-11
- 对象：https://quincysnow.github.io/blog/
- 环境：桌面 1440×900、移动 390×844，浅色/深色两套主题
- 依据：线上页面实测 + 仓库源码；规则来自 `fixing-metadata`、`fixing-accessibility`、`improve-ui`
- 说明：仓库没有 `DESIGN.md`，所以第 3 节是「渲染观察」，不冒充设计系统违规；`improve-ui` 的正式流程需要先有设计依据

## 结论

必须修 3 项：

1. 搜索弹窗声明了 `aria-modal="true"`，但焦点能 Tab 到弹窗外的页面内容，关闭后也不归还焦点
2. 深色主题下强调色链接对比度只有 2.59:1，低于 4.5:1
3. 文章页 metadata 不完整：`og:type` 写死 `website`、所有页面共用一张分享图、标题格式不统一

结构性问题 2 项：站点名用 `<h2>` 且排在页面 `<h1>` 之前；首页与 Header 出现同名标题。

排版问题 3 项：中文正文每行约 54 字、移动端 Header 占 146px、移动端 4 列表格挤在 342px 内。

其余为 polish，见第 4 节。

> 修复状态（2026-12-11）：上面 3 项必修已修完，记录见第 7 节。结构性和排版问题仍未动。

## 1. 可访问性

### A1 搜索弹窗不锁焦点，也不归还焦点（严重）

证据：

- `site/src/components/Header.astro:38`：`<div role="dialog" aria-modal="true">`，没有 `<dialog>`，没有焦点陷阱
- `Header.astro:158` / `171`：打开时 `input.focus()`，关闭时只删 class、改 `aria-hidden`
- 实测：打开弹窗后连按 8 次 Tab，焦点依次落到 `A:鸣潮`、`A:游戏优化`、`A:1%Low`、`A:AMD`、`A:RX6650XT`、`A:教程`、`BUTTON:复制`，全部在弹窗外
- 实测：按 Escape 后 `aria-hidden="true"`，但焦点停在 `code-copy-btn`，没有回到触发按钮

影响：键盘和读屏用户会从「搜索」直接掉进正文，弹窗在语义上仍是模态，行为却不是。

建议：

- 换成原生 `<dialog>` + `showModal()`，浏览器自带焦点陷阱与 Escape 关闭；或手写 trap（Tab/Shift+Tab 首尾循环）
- 关闭时 `trigger.focus()`
- 弹窗内加可见的关闭按钮，触发按钮补 `aria-controls="search-overlay"`
- `aria-label` 跟随语言，不要在中文页固定为 `Search`

### A2 深色主题强调色对比不足（严重）

证据：`site/src/styles/global.css:11` 只有一组 `--accent: #2337ff`，深浅主题共用。

| 元素 | 字号 | 深色下对比度 |
| --- | --- | --- |
| 标签链接 `.tag-link` | 14.4px | **2.59:1** |
| 目录链接 / 当前项 | 13.6px | **2.59:1** |
| 正文 | 17px | 11.05:1 |
| 日期 | 17px | 5.86:1 |

浅色主题下 `#2337ff` 对白底是 6.86:1，合格。问题只在深色。

建议：为深色主题单独定义 accent（例如 `#8b9bff` 在 `#16181d` 上约 6.9:1，需实测确认），不要直接复用品牌蓝。

### A3 标题层级与重复标题（高）

- `Header.astro:16`：站点名是 `<h2><a>QuincySnow</a></h2>`，每页都出现在内容之前
- `site/src/pages/index.astro:94`：首页又有一个 `<h1>QuincySnow</h1>`
- 文章页实测 DOM 顺序：`H2:QuincySnow` → `H1:文章标题` → `H2:...`

影响：标题大纲从 h2 开始，首页同名标题重复；读屏按标题导航时先听到站点名。

建议：Header 品牌改成 `<span>`/`<div>`（或保留链接、不用标题），只让页面内容拥有唯一 `<h1>`；首页 `h1` 换成一句定位文案，或改成视觉隐藏的站点名。

### A4 没有跳转正文链接（中）

每页键盘用户要依次 Tab 过 4 个导航链接和 3 个图标按钮才能到正文。建议在 `<body>` 开头加一个只在聚焦时显示的「跳到正文」链接，指向 `#main`。

### A5 搜索弹窗的次要问题（低）

- `aria-label="Search"` 固定英文，中文页不一致
- 触发按钮有 `aria-expanded`，但没有 `aria-controls`
- 只能靠 Escape 或点遮罩关闭，没有可见关闭按钮

### A6 图标按钮尺寸（低）

搜索、主题、语言三个按钮实测 40×36px。WCAG 2.5.8 的 24×24 下限能过，但低于 iOS 建议的 44×44，触摸时偏小。

### 已通过项

- 三个图标按钮都有 `aria-label`
- 搜索打开/关闭与 `aria-expanded` 同步，结果区有 `aria-live="polite"`
- 关闭后的遮罩是 `visibility: hidden`，不会进入 Tab 顺序
- 有 `prefers-reduced-motion` 处理，动画整体克制
- 焦点环存在（`global.css:374`）
- 英文页 `<html lang="en">` 正确

## 2. Metadata

线上实测结果：

| # | 问题 | 证据 | 建议 |
| --- | --- | --- | --- |
| B1 | 文章页 `og:type` 是 `website` | `BaseHead.astro:65` 写死 | 按页面传 `article` / `website` |
| B2 | 所有页面共用 `blog-placeholder-1.jpg` | `BaseHead.astro:21` 默认图 | 至少给文章生成或指定一张图，再逐步做逐篇 OG |
| B3 | 文章页缺 `article:published_time`、`og:locale` | 线上 head 无 | 用 frontmatter 日期和 `lang` 补 |
| B4 | Twitter 标签用 `property` 而不是 `name` | `BaseHead.astro:72-76` | 改成 `name="twitter:*"` |
| B5 | 标题格式不统一 | 首页 `QuincySnow`；文章只有标题；标签 `标签 - QuincySnow`；关于只有 `关于` | 统一为 `页面标题 - QuincySnow` |
| B6 | 没有 JSON-LD | 四个页面均无 `application/ld+json` | 首页 `WebSite`，文章 `BlogPosting` |
| B7 | 没有 hreflang / 语言互链 | 中英两版 head 均无 `hreflang` | frontmatter 增加翻译配对字段后输出 `hreflang` |
| B8 | 首页 description 过短 | 「QuincySnow 的博客」 | 写一句具体定位 |
| B9 | 缺 `theme-color`、`apple-touch-icon`、manifest | 线上 head 无 | 低优先级，先加 `theme-color`（深浅两套） |
| B10 | `meta name="title"` 冗余 | `BaseHead.astro:61` | 可删 |

已经做对的部分：canonical 正确、`og:url` 与 canonical 一致、robots 明确、RSS、favicon、Google 验证、sitemap。

## 3. 界面与排版（渲染观察）

### C1 中文正文行宽偏大（高）

文章正文容器 920px、字号 17px，换算约 **54 个全角字符/行**。中文舒适区间通常在 30–40 字/行，54 字需要眼球长距离回扫。

建议：正文内容列限制到 720–780px（约 42–46 字），TOC 仍放右侧；或保留 920 但把字号提到 18–19px 并加行高。

### C2 首页主标题重复（中）

Header 已有 18px 的 `QuincySnow`，正文又用 28px 再写一遍，首屏两行完全相同。移动端两者相距不到 200px，视觉上像重复加载。

### C3 首页纵向空档（中）

「技术笔记与代码分享」到「最近文章」之间实测 83px；移动端同样偏松。可以压到 40–48px，让首屏多露出一条文章。

### C4 列表日期跟随标题（中）

首页每条是 `标题 + 日期` 行内排列，日期 13.6px。标题短时对齐正常；第 4 条标题换行后，日期被挤到第三行末尾，和上面的日期不在一条竖线上。

建议：标题与日期改成两列网格（日期右对齐、顶部对齐），或日期固定单独一行。

### C5 文章头部信息顺序与重复（中）

`BlogPost.astro:485-494`：日期 → 更新日期 → 标题。

- 两个日期值相同时仍同时显示（本次审计的文章两处都是 2026-12-11）
- 元信息排在标题之前，弱化了标题

建议：只在 `updatedDate !== pubDate` 时显示更新日期；日期移到标题下方，与标签同组。

### C6 移动端 Header 过高（中）

390px 宽度下 Header 实测 146px：品牌一行、导航一行、三个按钮一行，占 844px 视口的 17%。首屏正文因此被压低。

建议：品牌和三个按钮放同一行，导航单独一行；或导航与按钮同行、品牌缩小。

### C7 移动端表格过挤（中）

4 列表格在 342px 容器内：列宽 45/100/68/128px，单元格字号 16.15px，行高 75–133px，表头「一句话原因」换行。能读，但扫读成本高。

建议：包一层 `overflow-x: auto` 并给表格 `min-width`；或在窄屏把每行改成「字段名：值」的卡片。

### C8 首页与文章宽度差异（观察）

首页主列 720px，文章 920px + 300px 目录。首页在 1440px 下左右各空约 360px。是否调整取决于你要「杂志感」还是「文档感」，不算缺陷。

### C9 标签居中和换行（低）

文章头部标签居中，移动端「RX6650XT」单独掉到第二行。可改为左对齐或允许横向滚动。

## 4. 不建议现在做

- **不要装 baseline-ui**：规则写死 React 栈（`cn`、`motion/react`、Base UI），和 Astro + daisyUI 不符；「禁止渐变」「动画不超过 200ms」这类硬性条款会和现有风格打架
- **逐篇 OG 图生成**：成本高。先统一一张品牌图并修正 `og:type`，等分享需求明确再做
- **先写 DESIGN.md 再做视觉改造**：`create-design-md` 需要从现有 token 归纳；没有它，`improve-ui` 对「行宽 54 字」这类问题只能给观察，给不出有依据的修正

## 5. 建议顺序

| 优先级 | 动作 | 涉及文件 | 验证 |
| --- | --- | --- | --- |
| P0 | 搜索弹窗焦点陷阱 + 关闭归还焦点 + 关闭按钮 | `Header.astro` | 键盘 Tab 循环、Escape 后焦点回到搜索按钮 |
| P0 | 深色主题单独 accent，达到 4.5:1 | `global.css`、`BaseHead.astro` 的 critical CSS | 对比度脚本复测 |
| P1 | `og:type`、Twitter `name`、标题格式、文章日期/语言字段 | `BaseHead.astro`、`[...slug].astro`、`about.astro` | 线上 head 复查 |
| P1 | JSON-LD（WebSite + BlogPosting） | `BaseHead.astro` 或新组件 | Rich Results 测试 |
| P1 | 中英互链 `hreflang` | frontmatter + `BaseHead.astro` | 两版 head 各带两条 alternate |
| P2 | Header 品牌去掉 `h2`；首页标题去重；加 skip link | `Header.astro`、`index.astro` | 标题大纲只剩一个 h1 |
| P2 | 文章头部日期合并与下移 | `BlogPost.astro` | 同值日期只出现一次 |
| P2 | 正文列宽 720–780px | `BlogPost.astro` | 中文约 42–46 字/行 |
| P2 | 移动端 Header 压到 100px 内、表格可横滚 | `Header.astro`、`BlogPost.astro` | 390×844 截图复查 |
| P3 | `theme-color`、`apple-touch-icon`、按钮 44×44 | `BaseHead.astro`、`Header.astro` | Lighthouse / 手动检查 |

## 6. 验证方式

```bash
cd site
bun run build
bun run test
bun run test:e2e
```

- 焦点行为用键盘纯手工走一遍：Tab 到搜索 → 打开 → Tab 循环 → Escape → 确认焦点回到触发按钮
- 对比度改完用同一套计算脚本复测（本次数据：深色标签 2.59、浅色标签 6.86）
- metadata 用 `curl` 抓 head 或浏览器 DevTools 复查，不要只看本地 `localhost`（canonical/OG 依赖 `site` 配置）

## 7. 修复记录（2026-12-11）

### 已修：搜索弹窗焦点（A1）

- `Header.astro`：新增关闭按钮（44×44），触发按钮补 `aria-controls="search-overlay"`，弹窗 `aria-label` 与关闭按钮文案跟随中英文
- Tab/Shift+Tab 在输入框、提交按钮、关闭按钮之间循环，不再逃逸到正文
- Escape、遮罩点击、关闭按钮都会把焦点还给打开前的元素

实测（本地 `astro preview`）：

- Tab 顺序 `input → submit → close → input`，6 次全部 `inDialog: true`
- Escape 后 `aria-hidden="true"`，焦点回到 `#search-trigger`
- 中文页 `aria-label="搜索"`，关闭按钮 `aria-label="关闭搜索"`

### 已修：深色主题对比度（A2）

- `global.css` 深色主题单独定义 `--accent: #8b9bff`、`--accent-dark: #a9b6ff`
- 新增 `--on-accent`：浅色 `#fff`、深色 `#11131a`，用于实心 accent 按钮文字（搜索提交、代码复制成功）
- `BaseHead` 首屏 critical CSS 同步这组变量，避免刷新时闪一下低对比链接

实测：`#8b9bff` 在 `#16181d` 上 **6.96:1**（原来 2.59:1）；浅色仍是 6.86:1。

### 已修：文章 metadata（B1/B4/B5）

- `BaseHead` 新增 `type`、`lang`、`publishedTime`、`modifiedTime`，`og:type` 按页面传入，文章为 `article`
- `og:locale` 按文章语言输出 `zh_CN` / `en_US`
- 标题统一为「页面 - QuincySnow」：文章、关于、标签详情都带后缀，首页保留站点名
- Twitter 标签从 `property` 改为 `name`；删除冗余的 `meta name="title"` 与不存在的 `twitter:url`
- 文章输出 `article:published_time`，只有在 `modDatetime` 与 `pubDatetime` 不同时才输出 `article:modified_time`
- 分享图由本地脚本 `bun run og` 生成：sharp 把标题渲染成 1200×630 PNG，输出到 `site/public/og/<lang>/<slug>.png`，共 80 张并随仓库提交；文章分享图不再共用占位图
- 脚本依赖系统 CJK 字体（Windows 用 Microsoft YaHei），所以放在本地跑；CI 只构建静态文件，不安装字体

实测 head：

```text
<title>鸣潮 2K 顿卡怎么调：只在游戏设置里改这 5 项 - QuincySnow</title>
og:type       = article
og:locale     = zh_CN
og:image      = https://quincysnow.github.io/blog/og/zh/2026-12-11-wuthering-waves-stutter-1percent-low.png
article:published_time = 2026-12-11T00:00:00.000Z
```

### 仍未做

- JSON-LD（WebSite / BlogPosting）
- 中英 `hreflang` 互链（需要先加翻译配对字段）
- 首页/标签/关于的 OG 图仍是占位图
- 标题层级、skip link、正文行宽、移动端 Header 与表格（第 3 节的结构和排版项）
