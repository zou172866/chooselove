# ChooseLove v1.3 · 选出你热爱的视觉审美

> **本地零 Token 消耗、零运行期第三方依赖、原创实现 + 开源可商用字体的视觉审美进化与导演直觉无限排版工作室**  
> Local zero-token visual aesthetic evolution console & Director's Mind parametric layout studio — pick what you love across 105 handcrafted archetypes + a 16-placement 8-axis Director's Mind infinite layout synthesizer (`9,216,000` structures × 36 discrete variant seeds, with anti-repetition cooldown, 2–4 photo collage slots & joint OKLCH extraction), drop in custom brand fonts live, converge via Bayesian Plackett-Luce Laplace MAP in 30–100 rounds (`< 3 ms/round`), export `--p` profiles, YAML-frontmatter `DESIGN.md`, CSS Design Tokens & 4-size `@2x` PNGs.

[![Version](https://img.shields.io/badge/Version-1.3.0-ff69b4.svg)](#)
[![CI](https://github.com/zou172866/chooselove/actions/workflows/ci.yml/badge.svg)](https://github.com/zou172866/chooselove/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/Node-%3E%3D20-green.svg)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Runtime%20Dependencies-0-brightgreen.svg)](#)

---

## 为什么做 ChooseLove？

创作者做封面、海报与视觉风格常卡在三件事上：
1. **脑海里说不清想要什么风格**，写一堆 Prompt 抽盲盒既费钱又跑偏；
2. **模板库永远不够用**，看腻了固定框格，且模板内容绑死营销文案会限制表达；
3. **AI 生图中文容易崩字、难控小红书/B站/抖音防裁切安全区、还怕隐性版权雷**。

**ChooseLove v1.2** 把「审美盲选 + 内容解放 + 导演直觉无限排版引擎」完整搬到本机浏览器里：
- **连刷 100～500 轮 0 大模型 Token 消耗**：统一选择集贝叶斯大脑（Laplace MAP 重拟合 + RBF 多峰 + 稀疏残差），单轮耗时 `< 3 ms`；
- **100% 矢量 + 免费商用开源字体 & 品牌字体热拖入**：严禁中文伪斜体（`font-synthesis: none` + `palt/kern`）、零 Emoji 豆腐块、全站零进度条、180px 手机双列缩略图可读性达标，支持一键 `npm run setup-fonts` 下载开源中文字库与热拖入自定义品牌字体；
- **收敛即资产**：一键导出 `--p` 个人品味档案短码、`--sref` 单图配方、含 3 层同色相 AO 阴影的 CSS Design Tokens、带标准 **YAML Frontmatter**（Remotion / 封面管线机读直连）的 **`DESIGN.md` 审美宪法**，以及脱离外部依赖的本机 Chrome/Edge 原生 CDP 四尺寸 `@2x` 无损 PNG。

---

## 核心特性（v1.3.0 · 105 套原创手工骨架 × 16 构图合成器 × 盲选防重复冷却）

### 1. 105 套原创手工艺骨架 + 8 维 16 构图「导演直觉」无限排版合成器（`9,216,000+` 结构组合）
- **105 套原创手工骨架（`core/archetypes/`）**：涵盖 10 大宏观构图语法、12 套国际经典海报大师骨架、20 套私藏签名骨架与 **18 套编辑部与当代画廊特选骨架（v1.3.0 新增：杂志报头、宽银幕电影字幕、瑞士对角斜切、画廊非对称基座、三联拍立得、三栏大报、京都特装书腰封、剧场双幕、地平线日蚀、建筑蓝图、黑胶双折、三格 Bento 等）**，自带「排版图鉴 (105)」一览与 `W` 键「留色换排版」。
- **8 维导演直觉无限排版合成器（`core/layout_synthesizer.mjs`）**：
  - 8 条正交构图与空气感维度：**空间切分（12 种）× 空间布局（16 种，v1.3.0 翻倍新增杂志通栏、宽银幕字幕、对角阶梯、角钉大留白、中轴反白腰封、浮岛展签、左竖书脊等，向下 100% 兼容历史短码）× 去框/破框载体（5）× 电影光影空气层（5）× 装帧构造（8）× 色彩节奏（6）× 留白比例（5）× 装饰语言（8）** = 12×16×5×5×8×6×5×8 = **`9,216,000` 种骨架结构** × 36 档离散变体种子。
- **盲选防重复冷却 + 全库公平探索（v1.3.0）**：内置 10 轮滑动冷却窗口与未曝光骨架优先调度，彻底消除小语法池垄断曝光，搭配 6 种纯抽象结构轮廓与盲选页一键 **「文字实感」** 切换。
  - **合成器「多图拼贴写真槽位」（v1.2.0）**：一次拖入或选择 **2–4 张图**，自动按 Voronoi 晶体、瑞士四象限、建筑竖栏、黄金分割、罗马拱廊、错落相纸等 12 种空间切分精准裁剪落位，对无框载体自动叠加磨砂对比度护底，并调用 `extractPaletteFromMultipleRgba()` 联合提取整组照片的协调 OKLCH 4 色板。
  - **打破“盒子套盒子”的 5 大载体语言**：`cardless-air`（无框直接呼吸）、`frame-bleed`（巨物破框出血）、`editorial-hairline`（极细展签分割）、`frosted-float`（柔光毛玻璃层）、`solid-card`（经典色块实体），配合 **70/25/5 负空间呼吸节奏**。
  - **5 大电影光影空气层**：`none`、`mesh-glow`（双色弥散光晕）、`spotlight`（剧场聚光暗角）、`sunbeam-slant`（午后斜射窗光）、`horizon-haze`（地平线呼吸雾）。
  - **导演特调采样 & 一句话导演手记**：`sampleDirectorCutSynthId()` 优先生成去框留白、破框张力与电影光影方案；`generateDirectorNote()` 为每张排版附上中文构图心法（导演特调先验：94% 非实心卡片载体、92% 叠加光影，偏好黄金格 / 拱门 / 同心轨等画廊式分割与大留白，有效覆盖约 `2,016,000` 种结构）；盲选页支持 `87经典 / 混合无限∞ / 纯无限∞ / 导演特调∞` 四档切换，贝叶斯大脑通过 `synth-surf:` 残差自动学习你偏爱的无框/破框载体风格。

### 2. 全题材内容解放万能画布 & 品牌字体热拖入（`core/content_modes.mjs` · `core/typography.mjs`）
- 彻底打破“只能做工具测评封面”的限制，全局表达栏一键切换 **6 大内容模式**（默认 **`纯抽象审美`**，零营销字、12 枚纯数学矢量图腾与抽象排版节奏条）：
  - `纯抽象审美` / `诗意视觉` / `我的图片` / `随笔音乐` / `数据卡` / `自由定制`
- 支持本地拖拽或 `Ctrl+V` 粘贴 1–4 张图片作为单主图、全出血底图或合成器多图拼贴主角，离线自动提取单图/多图联合 **OKLCH 4 色阶专属调色板**。
- **自定义品牌字体热拖入（v1.2.0）**：直接把任意 `.woff2` / `.ttf` / `.otf` 拖入工作台或点击「+ 品牌字体」，无需重启即可实时应用到全 87 套骨架与 8 维合成器（本地服务模式经魔数校验后持久化到 `fonts/custom/` 并自动打入四尺寸 PNG 导出；离线单文件通过浏览器 `FontFace` API 内存生效）。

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
