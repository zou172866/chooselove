# ChooseLove v2.0 · 31.1 万+ 纯结构封面排版引擎 × 选出你热爱的视觉审美

> **本地零 Token 消耗、零运行期第三方依赖、原创实现 + 开源可商用字体的封面排版总库与审美进化工作室**  
> Local zero-token cover typography & visual aesthetic evolution console — browse & evolve across **`311,040` pure-structural cover layouts** (`36` macro cover zones × `18` CJK headline architectures × `10` visual frames × `8` editorial margin systems × `6` whitespace rhythms, bijectively indexed `L-000001`..`L-311040`, Xiaohongshu `3:4`-first & 4-aspect safe) + `105` handcrafted archetypes + the `9,216,000`-combo Director's Mind synthesizer. Type your own cover title live in the top bar, converge via exact Joint Newton-PCG Bayesian Laplace MAP (`< 3 ms/round`), and export `--p` profiles, YAML-frontmatter `DESIGN.md`, CSS Design Tokens & 4-size `@2x` PNGs.

[![Version](https://img.shields.io/badge/Version-2.0.0-ff69b4.svg)](#)
[![CI](https://github.com/zou172866/chooselove/actions/workflows/ci.yml/badge.svg)](https://github.com/zou172866/chooselove/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/Node-%3E%3D20-green.svg)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Runtime%20Dependencies-0-brightgreen.svg)](#)

---

## 为什么做 ChooseLove？

创作者做封面、海报与视觉风格常卡在三件事上：
1. **写封面核心是排版，但模板库永远只有那几十个固定框格**，靠换配色凑出的“海量模板”一眼就腻；
2. **脑海里说不清想要什么构图与标题层级**，写 Prompt 抽盲盒既费钱又跑偏；
3. **AI 生图中文容易崩字、难控小红书/B站/抖音防裁切安全区、还怕隐性版权雷**。

**ChooseLove v2.0** 把「31.1 万+ 纯结构封面排版总库 + 真实中文快写预览 + 零 Token 贝叶斯审美进化」完整搬进本地浏览器：
- **连刷 100～500 轮 0 大模型 Token 消耗**：无矩阵精确联合 Newton-PCG 贝叶斯大脑（Laplace MAP 重拟合 + RBF 多峰 + 5 轴排版结构残差学习），单轮耗时 `< 3 ms`；
- **100% 矢量 + 免费商用开源字体 & 品牌字体热拖入**：严禁中文伪斜体（`font-synthesis: none` + `palt/kern`）、零 Emoji 豆腐块、全站零进度条、180px 手机双列缩略图可读性达标，支持一键 `npm run setup-fonts` 下载开源中文字库与热拖入自定义品牌字体；
- **收敛即资产**：一键导出 `--p` 个人品味档案短码、`--sref` 单图配方、`L-XXXXXX` 排版目录编号、CSS Design Tokens、带标准 **YAML Frontmatter** 的 **`DESIGN.md` 审美宪法**，以及本机 Chrome/Edge 原生 CDP 四尺寸 `@2x` 无损 PNG。

---

## 核心特性（v2.0.0 · 311,040 套纯结构封面排版引擎）

### 1. 311,040 套纯结构封面排版总库（`core/layout_catalog.mjs` · 不含换色凑数）
- **5 条真正改变画面结构的正交排版轴**：
  1. **36 套主构图骨架 (`LAYOUT_ZONES`)**：覆盖小红书上标下图、图上文下、杂志顶天报头、左右对开、瑞士斜角、纯文字巨碑/三段大报、中轴书腰封、宽银幕字幕、东亚左右竖排书脊、L 型折框、Bento 三格、干货清单卡等 28 套核心结构，外加 **8 套「♥ 私心最爱」编辑部精选**（半透明描图纸护封、大留白一字千钧印、双图对照分屏卡、杂志纸页折角翻页、暗房四格胶片联系表、建筑剖面双栏目录、画中画聚焦放大窗、剧场顶底双腰封）。
  2. **18 套真实中文标题排版结构 (`LAYOUT_HEADLINES`)**：轻重大小撞排、居中纪念碑、逐行阶梯错位、首字巨放大（Drop-Cap）、左右双栏竖线拆排、荧光压词高亮、实心+空心描边双层撞排、瑞士横线表格夹排、超大序号前置、巨型书名括号、4° 整体斜排、三段夹心眉标、巨字重影叠排、分词胶囊拼贴、竖横混排、满宽大报头，外加 **2 套私心最爱**（中英双语叠韵排、汉字错落呼吸棋盘）。
  3. **10 套主视觉画框形态 (`LAYOUT_FRAMES`)**：全出血、小红书大圆角、罗马拱门、正圆孔洞、拍立得白边、美术馆细框卡纸、粗黑硬投影、45° 切角、35mm 胶片齿孔、锯齿邮票打孔。
  4. **8 套杂志边栏与信息栏 (`LAYOUT_CHROMES`)** × **6 套留白与比例节奏 (`LAYOUT_SPACES`)**。
- **双射编号 `L-000001` ～ `L-311040`**：支持在「排版总库」按 5 轴任意组合筛选、点 **`♥ 私心最爱精选`** 一键只刷私藏结构、输入任意编号秒直达、切换 **`黑白线框比排版`** 剥离颜色干扰直看骨架差异，并在盲选中通过 `lzone:` / `lhead:` / `lframe:` / `lchrome:` / `lspace:` 残差自动学会你的排版品味！

### 2. 105 套原创手工精排经典 + 8 维 16 构图「导演直觉」合成器（全量保留兼容）
- **105 套原创手工骨架（`core/archetypes/`）**：可在「排版总库」一键切入 `105 套手工经典` 浏览，含 18 套编辑部与当代画廊特选、20 套私藏特调与 12 套大师破格版式。
- **8 维导演直觉无限合成器（`core/layout_synthesizer.mjs`）**：`9,216,000` 种氛围/光影/去框组合，支持 2–4 张多图拼贴写真槽位与联合 OKLCH 4 色板提取。

### 3. 顶部常驻「我的封面标题」快写栏 & 全题材表达自由（`core/content_modes.mjs` · `core/typography.mjs`）
- **打开即真实中文封面排版（v2.0.0）**：默认进入 **`小红书封面`** 模式（6 组高质量 3:4 示范文案，零促销废话），顶部表达栏常驻 **「我的标题」快写框**（支持用 `|` 分轻重行，输入即刻刷新全部 31.1 万套排版），一键也能切换 **`纯抽象`** / `诗意` / `我的图片` / `随笔` / `数据卡` / `自由`。
- 支持本地拖拽或 `Ctrl+V` 粘贴 1–4 张图片并自动提取 **OKLCH 4 色板**；支持直接拖入 `.woff2` / `.ttf` / `.otf` 自定义品牌字体免重启实时生效。

### 3. 五层正交参数化视觉与色彩科学
- **9 大正交灵魂材质皮肤（`core/rough_riso.mjs`）**：`matte-clean`、衍射烫印 `holo-foil`、真折射 `liquid-glass`、`riso-print`、`rough-sketch`、`crt-glitch`、`sunlit-blinds`、`clay-soft`、`aqua-watercolor`。
- **55 种内置纯数学矢量生成艺术层 + 开放 `plugins/` 插件槽（`core/generative_art.mjs`，附 1 个示例插件）**。
- **1,633 组离线殿堂色库 + 伊顿数量和谐 + Print/Pop 双轨 + 纸雕 3 层 AO 阴影（`core/color_engine.mjs`）**：180px 字号自适应 APCA/WCAG 对比度自动兜底。
- **5 轴软审美和谐先验（`core/harmony.mjs`）** 与 **6 大免费商用开源字体（`core/typography.mjs`）**。

### 4. 统一贝叶斯进化大脑（`core/evolution.mjs`）
- **统一 Plackett-Luce / 空选项似然 + 严格正定分块 Laplace MAP 重拟合**：支持二选一、`both`/`neither`、Davidson 平局、`2×2` 四图快刷与 1D 9 帧精修/跨界双轨滑块。
- **多峰不坍缩 + 拓扑/单品稀疏残差**：支持 `arch:` / `topo:` / `synth-surf:` / `skin:` / `art:` / `pal:` / `font:` 7 类细粒度偏好记忆，同时具备双保险概念漂移检测、`Z` 键无损撤销，以及顶栏/盲选区一键「**重置重来 + 重置前自动另存历史快照档案**」（v1.2.1，支持保留或清空收藏，随时从顶部档案栏切回旧快照）。
- **通道 A 17×12 岭回归自标定视觉分析器（16 维像素特征 + 偏置 → 12 维潜空间，`core/inspiration_analyzer.mjs`）**：扫描本地参考图自动生成品味先验。

---

## 快速开始（双形态运行）

### 形态 1：本地完整服务模式（推荐，需 Node.js >= 20，0 `npm install`）
```bash
# Windows 直接双击：
启动ChooseLove.bat

# 或命令行启动：
node server.mjs --port=4173
```
浏览器打开 `http://127.0.0.1:4173`，解锁本地灵感目录扫描、多套 `--p` 档案落盘 `data/profiles/`、`plugins/` 热加载与四尺寸 `@2x` 无损 PNG 一键直出。

> **字体说明**：仓库已直接内置 **Geist Mono**（[`fonts/geist-mono-variable.woff2`](./fonts/geist-mono-variable.woff2)，约 69.7 KiB，SIL OFL 1.1），独立 `git clone` 即可开箱加载等宽数字与标签字体；运行 **`npm run setup-fonts`** 可一键下载全部 5 套 SIL OFL 1.1 开源中文字库到 `fonts/`（详见 [`fonts/README.md`](./fonts/README.md)），也支持直接将自定义品牌 `.woff2` / `.ttf` / `.otf` 拖进工作台热加载。

### 形态 2：零安装单文件离线版（无 Node.js 也能直接玩）
```bash
npm run build
# 生成 dist/chooselove-standalone.html，双击离线打开即玩！
```

### 快捷键（盲选进化页）
| 快捷键 | 动作 |
| :---: | :--- |
| `←` / `A` | 选左图 |
| `→` / `B` | 选右图 |
| `↑` | **两张都爱**（近峰混血 / 远峰登记双峰） |
| `↓` | **两张都无感**（空选项 $\emptyset$ 胜出，立即切换全新方向） |
| `T` | **差不多（Davidson 平局）** |
| `Z` / `Ctrl+Z` | **精确撤销上一轮**（弹出观测并无损重拟合） |
| `Q` | 留版换色（锁定当前骨架，只换配色） |
| `W` | **留色换排版**（锁定当前配色，跨拓扑换骨架） |
| `E` | 保留主体，只突变 1 个基因微调 |
| `1` / `2` / `3` / `4` | 在 `2×2` 四图快刷模式下直接选中对应象限 |
| `Space` | 收藏当前左图并登记多峰原型 |

---

## 常用脚本

```bash
npm test                       # 运行全量自动化测试（18 项核心/渲染/合成器拼贴/品牌字体/Frontmatter/贝叶斯回归）
npm run build                  # 打包零依赖离线单文件 -> dist/chooselove-standalone.html
npm run setup-fonts            # 一键下载 5 套 SIL OFL 1.1 开源中文字库到 fonts/（支持 --list / --dry-run / --only）
npm run export -- --showcase   # 使用本机 Chrome/Edge 原生 CDP 渲染四尺寸 @2x PNG + 180px 缩略图检验表
npm run fetch-palettes         # 重新打包 1,633 组离线色库 -> data/palettes_bundle.json & .mjs
npm run calibrate-channel-a    # 使用本机 Chrome/Edge 原生 CDP 重新自标定通道 A 17x12 岭回归权重矩阵
```

---

## 开放式插件开发指南（`plugins/`）

在 `plugins/` 目录新建任意 `.mjs` 文件并导出 `artPlugin`，刷新即自动加入进化基因池（示例见 `plugins/example_custom_art.mjs`）：

```js
export const artPlugin = {
  id: 'plugin-my-pattern',
  name: '我的自定义数学底纹',
  group: 'plugin',
  isPlugin: true,
  traits: { geometric: 0.85, symmetry: 0.9 },
  render({ w, h, seed, uid, palette, opacity, rng }) {
    return `<circle cx="${w / 2}" cy="${h / 2}" r="140" stroke="${palette.accent1}" stroke-width="2" stroke-opacity="${opacity}"/>`;
  },
};
```

---

## 开源致谢（Acknowledgements）

ChooseLove 保持运行期零第三方依赖，所有核心渲染与算法均为纯原生原创实现；其色板数据、数学灵感与设计语言致敬以下优秀开源项目与研究者（完整清单 65+）：

- **色彩库与色彩科学**：`mattdesl/dictionary-of-colour-combinations`（和田三造 348）、`Experience-Monks/nice-color-palettes`、`lanqy/chinese-colors`、`ewenme/ghibli`、`karthik/wesanderson`、`dracula/dracula-theme`、`catppuccin/catppuccin`、`altercation/solarized`、`morhetz/gruvbox`、`nordtheme/nord`、`rebelot/kanagawa.nvim`、`yeun/open-color`、`sainnhe/everforest`、`kepano/flexoki`、`rose-pine/rose-pine-theme`、`saadeghi/daisyui`、`meodai/poline`、`meodai/pro-color-harmonies`、`gka/chroma.js`
- **偏好学习与通道 A 分析**：`yuki-koyama/sequential-line-search`（SIGGRAPH 2017）、`yuki-koyama/sequential-gallery`、`sergiomrebelo/evo-poster`、`QuentinWach/image-ranker`、`node-vibrant/node-vibrant`、`lokesh/color-thief`
- **设计系统、复古 UI 与特效灵感**：`excalidraw/excalidraw`、`shadcn-ui/ui`、`carbon-app/carbon`、`magicuidesign/magicui`、`nostalgic-css/NES.css`、`jdan/98.css`、`sakofchit/system.css`、`vinibiavatti1/TuiCss`、`propjockey/augmented-ui`、`simeydotme/pokemon-cards-css`、`ybouane/liquidglass`、`rough-stuff/rough`、`rough-stuff/rough-notation`、`antiboredom/p5.riso`、`GFXfly/svg-stamp-geometry`、`LingDong-/shan-shui-inf`
- **生成艺术与数学物理**：`qrohlf/trianglify`、`btmills/geopattern`、`Shpigford/dither`、`evoluteur/sashiko-maker`、`evoluteur/kumiko-maker`、`evoluteur/islamic-patterns`、`evoluteur/labyrinth-maker`、`prabinpebam/guilloche`、`apaleyes/penrose-tiling`、`dmackinnon1/chladni`、`dni/phyllotaxis-svg-generator`、`doersino/cellular-automata-posters`
- **免费商用开源字体与中文排版**：`adobe-fonts/source-han-sans`、`adobe-fonts/source-han-serif`、`atelier-anchor/smiley-sans`、`lxgw/LxgwWenKai`、`subframe7536/maple-font`、`vercel/geist-font`、`vinta/pangu.js`

> **色板数据来源与合规署名**：`data/palettes_bundle.*` 由 `scripts/fetch_palettes.mjs` 从上述开源仓库整理而来，完整的随仓字体许可（SIL OFL 1.1）、17 组上游色库来源与商用尽调提示详见 [**`NOTICE.md`**](./NOTICE.md)。

---

## License

[MIT](./LICENSE) © ChooseLove Contributors · Third-party notices: [`NOTICE.md`](./NOTICE.md)
