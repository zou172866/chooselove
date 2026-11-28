# ChooseLove v1.1.0 · 产品功能与技术实现审阅文档（修订版 r2）

> **项目定位**：本地零 Token 消耗、零运行期第三方依赖、原创实现 + 开源可商用字体的视觉审美进化与导演直觉无限排版工作室
> **开源仓库**：https://github.com/zou172866/chooselove
> **版本基线**：`v1.0.0`（`1cc2809`，初始公开版） → **`v1.1.0`（`85d3ea9`，Director's Mind 导演直觉引擎，Latest）**
> **运行形态**：本地 Node.js 服务（`node server.mjs` / 双击 `启动ChooseLove.bat`）与零安装 `file://` 离线单文件 [`dist/chooselove-standalone.html`](../dist/chooselove-standalone.html)（`1,079,649 B ≈ 1.03 MiB`）
> **修订说明**：本版已逐项对照 `85d3ea9` 源码与实跑测试校正，变更明细见 [v1.1.0_审阅修订记录.md](./v1.1.0_审阅修订记录.md)。

---

## 一、一页总览（Executive Summary）

创作者在确定封面、海报或品牌视觉风格时，通常面临三大痛点：**说不清自己喜欢什么**（写 Prompt 抽卡费钱且不可控）、**固定模板很快看腻且绑死业务文案**、以及 **AI 生图中文崩字与排版安全区失控**。

ChooseLove 的解法不是调用大模型生成像素，而是**把专业平面设计拆解成可计算的参数基因，再用本地贝叶斯偏好大脑替你"读心"**：

| 维度 | 核心能力与实测指标 |
| :--- | :--- |
| **运行依赖与成本** | `0` 运行期第三方依赖（`package.json` 无 `dependencies` / `devDependencies`）、`0` 大模型 Token 消耗、纯原生 ES Modules（Node.js `>= 20`） |
| **排版设计空间** | **87 套原创手工骨架**（覆盖 10 种宏观构图语法、归入 7 类空间拓扑） + **8 维导演直觉无限合成器（`4,608,000` 种结构 × 36 档离散变体种子）** |
| **视觉素材与色彩** | **1,633 组离线色库**（OKLCH 色彩空间）+ **55 种内置纯数学矢量艺术**（另有 `plugins/` 插件槽）+ **9 种正交材质皮肤** + **6 套免费商用开源字体**（`Geist Mono` 已内置于 `fonts/`，其余 5 套中文字库需自行放入） |
| **内容表达自由度** | **6 大内容模式**（默认 `纯抽象审美` 零业务字）、12 枚纯 SVG 矢量图腾、本地拖拽/`Ctrl+V` 贴图与离线 OKLCH 4 色阶取色 |
| **审美进化大脑** | 统一 Plackett-Luce Laplace MAP + 5 点 Gauss-Hermite BALD + 最多 6 峰 RBF + 稀疏残差（经典骨架记 `arch:`，合成器改用因子化 `synth-*` 避免死键膨胀）；主路径单轮断言 `≤ 3.0 ms`，24 种子综合收敛断言 `≤ 4.0 ms`（优化后本机实测中位数：经典 `1.82 ms/轮`、合成器 `1.29 ms/轮`、导演特调 `1.34 ms/轮`） |
| **质量与验证** | **13 项自动化测试**（连续 5 次实跑 **5 / 5 全部 13 / 13 PASS**，单次约 `9.8 s`）、Chrome 无头审计 `0` 运行期报错 / `0` 中文伪斜体 / `0` 进度条元素（设计红线：全站不使用进度条） |

---

## 二、总体系统架构

ChooseLove 采用**严格单向分层、渲染与算法解耦**的架构：所有视觉生成都是纯函数（给定 `genome` + `copyInput` → 确定性 HTML/SVG 片段），因此同一套引擎既能在浏览器前端实时交互，也能在 Node.js 中做 13 项自动化回归测试，还能一键打包为无服务器离线单文件。

```mermaid
flowchart TD
    subgraph UI["交互工作台层 (ui/index.html · ui/styles.css · ui/app.mjs)"]
        EXPR["全局内容表达栏<br/>6 大内容模式 · 传图/粘贴 · 吸图配色 · 全幅底图"]
        TABS["7 大工作台视图<br/>盲选进化 · 无限合成器 · 排版图鉴 · 1D 滑块 · 双图杂交 · 灵感盲选 · 导出"]
        XRAY["极客透视抽屉<br/>12 维雷达 · 贝叶斯诊断 · 基因锁/拉黑"]
    end

    subgraph BRAIN["基因与审美大脑层 (core/genome.mjs · core/evolution.mjs · core/inspiration_analyzer.mjs)"]
        GEN["VisualGenome 基因编码<br/>12 维潜空间 + 离散基因 + --sref / --p 编解码"]
        BAYES["统一贝叶斯大脑<br/>Plackett-Luce Laplace MAP · 5点 GH-BALD · RBF 多峰 · 7类残差 · CUSUM 漂移"]
        CHA["通道 A 视觉分析器<br/>16维像素特征 + 偏置 -> 17x12 岭回归 -> 12维冷启动先验"]
    end

    subgraph RENDER["六层正交渲染管线 (core/cover_renderer.mjs)"]
        C1["1. 内容上下文净化<br/>core/content_modes.mjs"]
        C2["2. 空间骨架层<br/>87套手工骨架 OR 8维导演直觉合成器"]
        C3["3. 色彩科学引擎<br/>OKLCH · 伊顿和谐 · APCA 自动对比度"]
        C4["4. 矢量生成艺术 + 插件槽<br/>55 种数学图案 · plugins/"]
        C5["5. 材质皮肤与光影层<br/>9种皮肤 · 5种去框载体 · 5种电影光影"]
        C6["6. 中文微排版护栏<br/>6开源字体 · 禁伪斜体 · palt/kern"]
        C1 --> C2 --> C3 --> C4 --> C5 --> C6
    end

    subgraph DELIVERY["双形态运行与资产交付"]
        SRV["本地 HTTP 服务 (server.mjs)<br/>Profile 落盘 · 灵感扫描 · 插件热加载 · CDP 四尺寸 @2x 导出"]
        DIST["零依赖单文件打包 (scripts/build_standalone.mjs)<br/>dist/chooselove-standalone.html (1.03 MiB)"]
        OUT["资产产出<br/>--p / --sref · DESIGN.md · CSS Tokens · 4尺寸 @2x PNG"]
    end

    EXPR --> C1
    TABS --> BAYES
    TABS --> GEN
    CHA --> BAYES
    BAYES --> GEN
    GEN --> C1
    C6 --> TABS
    GEN --> OUT
    SRV --> OUT
    UI -. 23模块拓扑内联 .-> DIST
```

> 注：「六层渲染管线」是本文档的讲解分层；`core/cover_renderer.mjs` 头注释按五层（骨架 / 皮肤 / 艺术 / 色彩 / 字体）描述，二者只是切分口径不同。

---

## 三、产品功能全景（用户用得到什么？）

### 1. 全局「内容表达自由栏」（[ui/index.html](../ui/index.html)）
贯穿全部 7 个视图顶部，解决"模板绑死商业文案限制表达"的问题：
- **6 大内容模式一键切换**（`CONTENT_MODES`）：
  1. `纯抽象审美`（`pure-abstract`，默认）：完全剥离业务词与大数字，使用 12 枚纯数学矢量意象图腾 + 抽象排版节奏条，纯粹按构图、比例、留白与色彩选审美。
  2. `诗意视觉`（`poetic-essay`）：哲思散文、电影诗意海报，自动隐藏按钮与统计数字。
  3. `我的图片`（`media-showcase`）：把用户自己的照片、插画或 AI 生图嵌入全部 87 套骨架与 460 万种合成布局。
  4. `随笔音乐`（`editorial-life`）：读书笔记、黑胶专辑、播客与生活卡片。
  5. `数据卡`（`data-promo`）：科技实测、数据拆解类强对比封面。
  6. `自由定制`（`free-custom`）：标题、副标、主视觉类型、单字、数字、滤镜、角标全部独立开关。
- **拖拽 / `Ctrl+V` 贴图 + 离线吸图配色**：粘贴本地图片后，点击「吸图配色」立即离线抽取和谐 4 色阶 OKLCH 调色板，并可一键开启「无字纯画面」或「全幅底图」。

### 2. 七大工作台视图

| 工作台视图 | 解决什么问题 | 核心交互能力 |
| :--- | :--- | :--- |
| **1. 盲选进化** | 凭直觉快速收敛出个人审美 | 二选一 / `2×2` 四图快刷 / `180px` 小红书双列缩略图真机预演；支持「两张都爱 (`↑`)」「都无感 (`↓`)」「差不多 (`T`)」「精准撤销 (`Z`)」「留版换色 (`Q`)」「**留色换排版 (`W`)**」「单基因微调 (`E`)」；顶部 4 档骨架池胶囊：`87经典` / `混合无限∞` / `纯无限∞` / **`导演特调∞`** |
| **2. 无限合成器 (∞)** | 突破固定模板上限，按维度自由组合 | **4×2 八维乐高工作台**（空间切分、视线流向、去框载体、光影空气、装帧构造、色彩节奏、留白比例、装饰语言，每维可单独锁定）；粉色 **`导演特调 12 套`** 主按钮 + 黄色 `自由随机 12 套 ∞`；每张卡自带一句**中文导演手记**；支持单卡收藏、定维重抽、两张无限排版基因杂交 |
| **3. 排版图鉴 (87)** | 一眼浏览并按拓扑检索全部手工骨架 | 87 套骨架按 7 类空间拓扑分组展示，支持一键点选锁定或发往盲选/杂交 |
| **4. 1D 微调滑块** | 连续微调而不是粗暴抽盲盒 | SIGGRAPH 双轨 1D 滑块（**精修轨**连续无离散跳变 / **跨界轨**单基因柔和淡化）+ 9 帧幽灵胶片一次反馈 |
| **5. 双图杂交台** | 把 A 图的骨头和 B 图的色彩皮肤融合 | 支持任意两张手工或无限合成图自由插值杂交，实时预览单轴高级混血 |
| **6. 灵感盲选** | 用你已有的喜欢图片做冷启动 | 扫描本地参考图文件夹 → 盲选排序 → 通道 A 视觉分析器自动算出 12 维审美先验注入大脑 |
| **7. 档案与导出** | 把"喜欢的直觉"固化成可复用设计资产 | 多套独立品味档案管理；一键导出 `--p` 档案短码、`--sref` 单图配方、`DESIGN.md` AI 审美宪法、带 3 层 AO 阴影的 CSS Design Tokens，以及本地四尺寸 `@2x` 无损 PNG |

---

## 四、核心技术实现深潜（它是怎么实现的？）

### 支柱 1：基因编码与可逆资产协议（[core/genome.mjs](../core/genome.mjs)）

每一张封面/海报在系统内部不是像素图，而是一个确定性的 `VisualGenome` 对象：
- **12 维连续审美潜空间**（`LATENT_DIMS`）：极简留白 `minimalism`、冷暖色温 `warmth`、色彩饱和 `saturation`、明暗基调 `darkness`、复古怀旧 `retro`、硬核科技 `tech`、手绘有机 `organic`、秩序对称 `symmetry`、戏剧冲力 `drama`、东方诗意 `eastern`、材质拟物 `tactile`、几何抽象 `geometric`。通过 `genomeToVector12()` 映射到 `[-1, 1]^12`，供贝叶斯大脑计算内积与距离。
- **离散结构基因**：`archetype`（87 套手工骨架 ID 或 `synth:` 无限合成短码）、`paletteId`、`colorMode`（`auto/print/pop`）、`fontId`、`skin`（9 种材质）、`art`（55 种内置数学艺术 + 插件）与 `artPlacement`（5 种融图位）。
- **无损短码协议**：`encodeSrefCode` / `decodeSrefCode` 编码单图配方；`encodeProfileCode` / `decodeProfileCode` 编码整套品味大脑；`exportDesignMarkdown` 直接输出给大模型可读的 `DESIGN.md` 视觉规范。

---

### 支柱 2：87 套手工骨架 × 8 维「导演直觉」无限合成器

#### 2.1 手工骨架库（[core/archetypes/index.mjs](../core/archetypes/index.mjs)）
87 套骨架拆分为 5 组独立模块（`tech_retro` 15 套、`editorial_art` 17 套、`pop_objects` 23 套、`layouts_master` 12 套国际海报大师、`layouts_signature` 20 套原创签名骨架），覆盖 10 种宏观构图语法（`MACRO_GRAMMARS`：出血巨字、对角硬切、杂志多栏、竖排书脊、中心图腾、阶梯 Z 形、字形视窗、满版字墙、长条票据、前后分屏），并在注册层通过 `TOPOLOGY_CATEGORIES` 显式归类到 **7 类空间拓扑**：

`左右分栏·侧翼` / `四象限·网格报刊` / `圆盘拱门·轨道` / `斜切拼贴·腰带` / `巨数置顶压轴` / `竖排书脊·竖牌` / `经典上标下数`

这样盲选与"留色换排版"不会陷入单一布局同质化。

#### 2.2 8 维「导演直觉」无限程序化合成器（[core/layout_synthesizer.mjs](../core/layout_synthesizer.mjs)）
合成器把平面构图正交拆解为 **8 条独立维度**，由短码 `synth:<9位Base36>` 无损表示（前 6 位为结构轴、第 7 位为 36 档变体种子、后 2 位为载体与光影；并向下兼容 v1.0 的 7 位短码）。下表维度名与 UI 工作台一致：

| 轴 | UI 维度名 | 常量 | 数量 | 全部取值 |
| :-: | :--- | :--- | :-: | :--- |
| 1 | 空间切分 | `SYNTH_PARTITIONS` | 12 | 递归蒙德里安（BSP）、黄金面积树图（Squarified Treemap）、Voronoi 晶体（`computeVoronoiCells`，Sutherland-Hodgman 半平面裁剪）、Φ 黄金螺旋格、斜角刀切色域、极坐标同心轨、建筑拱门视窗、攀升建筑阶梯、瑞士十字四象限、折页建筑竖栏、腰封横带叠层、悬浮拼贴叠卡 |
| 2 | 视线流向 | `SYNTH_PLACEMENTS` | 8 | 左上焦点·右下文、右上焦点·左下文、左主视觉·右排版、左排版·右主视觉、上巨像·下文排、中心雕塑·底展签、90° 侧翼·画廊、东亚竖排书脊 |
| 3 | 去框载体（v1.1） | `SYNTH_SURFACES` | 5 | `cardless-air` 无框直接呼吸、`frame-bleed` 巨物破框出血、`editorial-hairline` 极细展签分割、`frosted-float` 柔光毛玻璃层、`solid-card` 经典色块实体 |
| 4 | 光影空气（v1.1） | `SYNTH_LIGHTINGS` | 5 | `none` 纯净克制平面、`mesh-glow` 双色弥散光晕、`spotlight` 剧场聚光暗角、`sunbeam-slant` 午后斜射窗光、`horizon-haze` 地平线呼吸雾 |
| 5 | 装帧构造 | `SYNTH_FRAMES` | 8 | 无界全出血、粗黑硬投影、瑞士细线标尺、美术馆宽卡纸、锯齿邮票边、半圆打孔票券、手撕锯齿边界、建筑巨型括号 |
| 6 | 色彩节奏 | `SYNTH_RHYTHMS` | 6 | 留白纸面单焦点、高饱和撞色块、暗夜单色纪念碑、极简双色对撞、柔彩纸雕叠层、深墨反白锐利 |
| 7 | 留白比例 | `SYNTH_SCALES` | 5 | 纪念碑巨像、62:38 经典、满版高密展报、画廊大呼吸、75:25 强冲突 |
| 8 | 装饰语言 | `SYNTH_ORNAMENTS` | 8 | 绝对克制无饰、精密标尺准星、黄金虚线导弧、对角印记编号、包豪斯几何点、谐波曲线分割、斜贴和纸胶带、局部网点衬底 |

- **组合空间**：v1.0 六轴 $12 \times 8 \times 8 \times 6 \times 5 \times 8 = 184{,}320$；v1.1 叠加载体与光影 $184{,}320 \times 5 \times 5 = 4{,}608{,}000$ 种结构骨架，再乘 36 档离散变体种子（`variant`，驱动切分与几何细节的确定性随机）。
- **导演直觉如何落进代码？**
  - **破除"盒子套盒子"**：在 `cardless-air` / `frame-bleed` / `editorial-hairline` 下自动撤掉僵硬实心底框、降低几何分割线蒙层不透明度，并执行 **70 / 25 / 5 负空间呼吸节奏**（约 70% 呼吸留白、25% 视觉主体、5% 精致点缀），同时仍经过 `ensureReadable()` 强制兜底文字与底色对比度。
  - **导演特调采样器（`sampleDirectorCutSynthId`）**：用加权先验替代均匀随机——载体轴 `solid-card` 仅占 6%（即 **94% 非实心卡片载体**），光影轴 `none` 仅占 8%（即 **92% 叠加电影级光影**）；分割轴偏好 Φ 黄金螺旋格 / 建筑拱门 / 极坐标同心轨 / Voronoi 等**画廊式优雅分割**，留白轴偏好「画廊大呼吸」（36%）与「纪念碑巨像」（30%）。采样器刻意不抽 Treemap、悬浮拼贴、粗黑硬投影、包豪斯几何点、局部网点、满版高密等"喧闹"选项，**有效覆盖约 `2,016,000` 种结构**；锁定维度时以锁定值为准。
  - **构图心法解释（`generateDirectorNote`）**：将 8 维参数实时翻译成一句自然中文导演手记（例如为什么用破框巨物 + 斜射窗光），直接呈现在合成器与盲选卡片上。
  - **向后兼容编解码**：`decodeSynthSpec()` 同时识别 v1.0 的 7 位短码（自动补全为 `solid-card` + `none`）与 v1.1 的 9 位短码，老档案永不失效。

---

### 支柱 3：内容解放画布与离线图生配色（[core/content_modes.mjs](../core/content_modes.mjs)）

- **全局上下文注入**：渲染入口 [core/cover_renderer.mjs](../core/cover_renderer.mjs) 先调用 `resolveContentContext()` 根据当前内容模式净化标题、副标与焦点槽，再把上下文透传给 87 套骨架与合成器共用组件 `renderUniversalFocalHtml()`。这样所有新旧骨架都无需重复写 `if (mode === ...)` 逻辑。
- **12 枚纯数学矢量图腾**：在 `pure-abstract` 模式下自动替换商业百分比数字为纯粹几何/天体/流体矢量图腾（`FOCAL_ART_TOTEMS`）与抽象节奏色条（`renderAbstractHeroBarsHtml`），保证零营销词泄漏。
- **离线 OKLCH 图像取色（`extractPaletteFromRgba`）**：前端通过离屏 `<canvas>` 采样像素 buffer，在 **OKLCH 感知均匀空间**里按色相/亮度分桶筛选主色、底色、辅助色与点缀色，并经对比度校验生成可锁定的 4 色板，零网络请求。

---

### 支柱 4：零依赖色彩科学、材质皮肤、生成艺术与中文微排版

| 模块 | 文件 | 核心实现机制 |
| :--- | :--- | :--- |
| **色彩科学引擎** | [core/color_engine.mjs](../core/color_engine.mjs) | 手写 `sRGB ↔ Linear RGB ↔ Oklab ↔ OKLCH` 双向转换与平滑色域钳制；内置 **1,633 组离线色板**（[data/palettes_bundle.mjs](../data/palettes_bundle.mjs)，约 181 KB）；2–3 色板坚持伊顿数量和谐，不凭空合成刺眼假色；同色相 3 层 AO 阴影；文字经 `ensureReadable()` 强制满足 `APCA Lc` 与 `WCAG` 双重可读阈值 |
| **材质皮肤** | [core/rough_riso.mjs](../core/rough_riso.mjs) | 9 种纯 CSS/SVG 材质：`matte-clean`、`holo-foil`（衍射烫印，严格限定在 `.cl-big-num` 数字/单字上，避免吞掉 SVG 图腾）、`liquid-glass`（真高频折射）、`riso-print`（调幅网点）、`rough-sketch`（`doublePressureLine` / `doublePressureRect` 双笔压感手绘）、`crt-glitch`、`sunlit-blinds`、`clay-soft`、`aqua-watercolor` |
| **生成艺术 + 插件** | [core/generative_art.mjs](../core/generative_art.mjs) | 55 种内置纯数学 SVG 生成艺术（彭罗斯拼贴、克拉尼声波图、叶序螺旋、刺子绣、组子木格、元胞自动机、三角剖分等）+ 5 种融图位（`window`/`golden`/`band`/`field`/`full-glass`）+ `plugins/` 目录热插拔注册（`registerArtPlugin`，仓库附 1 个示例插件） |
| **审美和谐先验** | [core/harmony.mjs](../core/harmony.mjs) | 从时代、文化、能量、表面、笔触 5 条美学轴评估基因组合冲突度：探索期低温（`T=0.35`）压制"缝合怪"，杂交台高温（`T=1.5`）鼓励单轴"高级混血" |
| **中文微排版护栏** | [core/typography.mjs](../core/typography.mjs) | 限定 6 套免费商用开源字体人格（思源黑体/宋体、得意黑、霞鹜文楷、Maple Mono、Geist Mono，均为 SIL OFL 1.1）；全局 `font-synthesis: none` 杜绝中文伪斜体；支持 `palt/kern` 标点挤压、词级主次字号 `.cl-setup`/`.cl-punch` 与竖排纵中横 `.tcy` |

---

### 支柱 5：统一贝叶斯审美进化大脑 & 通道 A 视觉分析

全部纯 JS 数值实现（手写 Cholesky 分解与求逆，零矩阵库依赖），位于 [core/evolution.mjs](../core/evolution.mjs) 与 [core/inspiration_analyzer.mjs](../core/inspiration_analyzer.mjs)：

1. **统一选择集概率模型（Plackett-Luce + 空选项 + Davidson 平局）**
   二选一、`both`（两张都爱）、`neither`（空选项 $\emptyset$ 胜出，顺带学习"挑剔门槛" `bias`）、`tie`（Davidson 平局参数 `tieLogNu`）、`2×2` 四图快刷（$K=4$ PL）与 1D 滑块 9 帧选择（$K=9$ PL），全部写入同一观测序列 `profile.obs`，并附带反应时置信权重 `reactionTimeWeight(rtMs)`。
2. **分块 Cholesky Laplace MAP 重拟合（`refitLaplace` / `refitProfileLaplace`，默认 `iters = 3`）**
   每次反馈后做 3 步牛顿迭代，手写 `cholesky` / `cholSolve` / `cholInverse` 维护后验均值与协方差，保证严格正定且无历史顺序漂移——按 `Z` 撤销只需弹出末条观测直接重拟合，**无损回退**。
3. **7 类稀疏分类残差 + 最多 6 峰 RBF 不坍缩**
   连续权重外挂 7 类稀疏残差键（`genomeResidualKeys`）：`arch:`、`topo:`、**`synth-surf:`（v1.1）**、`skin:`、`art:`、`pal:`、`font:`，数轮即可记住单品偏爱。当用户同时喜欢两种截然不同的风格时，`maybeRegisterRbfCenter` 维护最多 `RBF_MAX = 6` 个原型中心，防止审美均值坍缩成平庸中间态。
4. **精确 5 点 Gauss-Hermite BALD 主动采样 + 位置去偏（`baldGH` / `selectNextPair`）**
   每轮用 5 点高斯-埃尔米特积分估算候选对的**互信息增益（BALD）**，挑最能暴露真实偏好的对比组合；同时随机交换左右槽位并拟合独立 `posBias` 项，消除"惯性点左边"的手癖偏差。
5. **双保险概念漂移检测**
   Winsorized CUSUM（`CUSUM_KAPPA = 0.1`，单轮增量截断 1.15）+ 6 轮滑窗命中监控口味反转；确认漂移后对历史观测施加 `λ = 0.95` 时间折扣（不改写原始观测），让大脑快速跟上新口味。
6. **通道 A 视觉分析器（冷启动加速）**
   对参考图提取 16 维无外库像素特征（明度、饱和、边缘密度、颜色熵、暖冷比、留白比例等），经本地 Chrome 渲染图预标定的 **`17×12` 岭回归矩阵** `CHANNEL_A_RIDGE_W`（16 维特征 + 1 偏置 → 12 维）预测审美先验（特征提取测试断言 `< 20 ms/图`），再经 `applyPriorVector(..., 0.3)` 温和注入贝叶斯大脑。

---

### 支柱 6：双形态交付架构（本地服务 + 离线单文件 + CDP 导出）

- **零依赖本地服务（[server.mjs](../server.mjs)）**：基于 Node 原生 `node:http`，提供 8 个「方法 + 路径」API 处理分支：`GET /api/health`（环境/字体/插件探测）、`GET /api/profiles`、`POST /api/profiles/:id`、`DELETE /api/profiles/:id`（本地档案持久化）、`POST /api/inspiration/scan` 与 `GET /api/inspiration/file`（安全路径校验 + token 化的本地图库读取）、`POST /api/export-4sizes`（拉起无头 Chrome CDP 导出四尺寸 `@2x` PNG）、`GET /fonts/builtin-geist-mono.woff2`（仓库内 `fonts/geist-mono-variable.woff2` 的兼容路由）；另有 `fonts/` 目录字体与静态文件分发。
- **自研零依赖单文件打包器（[scripts/build_standalone.mjs](../scripts/build_standalone.mjs)）**：无需 Webpack/Vite/Rollup，按显式拓扑顺序（`MODULE_PATHS`，共 23 个模块，从叶子 `data/palettes_bundle.mjs` 到入口 `ui/app.mjs`）将静态 ES Modules 确定性转译为内存 CommonJS 工厂函数，连同 CSS 与 HTML 模板打进单个 `dist/chooselove-standalone.html`。用户无 Node.js 也能在 `file://` 下绕开 ESM CORS 限制双击运行。
- **四尺寸 `@2x` 导出管线（[scripts/export_4sizes.mjs](../scripts/export_4sizes.mjs)）**：自动查找本机 Chrome/Edge，经 DevTools Protocol（CDP）控制设备像素比 `2x` 与防裁切安全区，批量输出小红书 `3:4`、B站 `16:9`、抖音 `9:16` 与方形 `1:1` 高清 PNG 及 `180px` 手机双列缩略图检验表。

---

## 五、代码模块地图（核心代码与受管文件）

> 行数口径：**物理行 / 非空行**（当前工作区实测）。

| 目录 / 文件 | 物理行 / 非空行 | 职责说明 |
| :--- | --: | :--- |
| [core/evolution.mjs](../core/evolution.mjs) | 2,401 / 2,232 | 统一贝叶斯大脑：Laplace MAP、5 点 GH-BALD、RBF 多峰、稀疏残差、CUSUM 漂移、1D 滑块与 `2×2` 快刷 |
| [ui/app.mjs](../ui/app.mjs) | 2,291 / 2,130 | 前端 7 大工作台、全局表达栏、8 维合成器交互、本地图片吸色与状态同步 |
| [core/layout_synthesizer.mjs](../core/layout_synthesizer.mjs) | 1,292 / 1,190 | 8 维导演直觉无限合成器（Voronoi/BSP/Treemap + 5 载体 + 5 光影 + 惰性导演手记 + 7/9 位短码编解码） |
| [test/core.test.mjs](../test/core.test.mjs) | 1,153 / 1,059 | 13 项全量自动化测试（含热身 + 三批中位数性能回归防抖） |
| [core/content_modes.mjs](../core/content_modes.mjs) | 988 / 947 | 6 大内容模式、12 枚 SVG 图腾、上下文净化与离线 OKLCH 图像取色 |
| [core/archetypes/](../core/archetypes/index.mjs)（7 文件） | 4,650 / 4,246 | 87 套原创手工骨架（15 + 17 + 23 + 12 + 20）+ 共用工具与索引 |
| [core/generative_art.mjs](../core/generative_art.mjs) | 949 / 879 | 55 种内置数学矢量艺术 + `plugins/` 注册机 |
| [core/inspiration_analyzer.mjs](../core/inspiration_analyzer.mjs) | 766 / 712 | 通道 A 16 维视觉特征 + 17×12 岭回归 + TrueSkill 灵感排序 |
| [core/color_engine.mjs](../core/color_engine.mjs) | 699 / 616 | OKLCH、伊顿数量和谐、3 层 AO 阴影、APCA/WCAG 对比度自愈 |
| [core/rough_riso.mjs](../core/rough_riso.mjs) | 675 / 635 | 9 种材质皮肤 |
| [core/genome.mjs](../core/genome.mjs) | 571 / 516 | 基因模型、12 维潜空间、`--sref`/`--p` 协议、`DESIGN.md`（统一 `APP_VERSION = '1.1.0'`）& CSS Tokens 导出 |
| [ui/index.html](../ui/index.html) & [ui/styles.css](../ui/styles.css) | 1,086 / 1,003 | 工作台 DOM 结构与深浅双主题样式 |
| [core/harmony.mjs](../core/harmony.mjs) & [core/typography.mjs](../core/typography.mjs) | 832 / 772 | 5 轴审美和谐矩阵 & 6 字体人格/中文微排版护栏 |
| [core/cover_renderer.mjs](../core/cover_renderer.mjs) & [core/grammars.mjs](../core/grammars.mjs) & [core/swiss_grammar.mjs](../core/swiss_grammar.mjs) | 551 / 524 | 渲染总装配器、10 种宏观构图语法与瑞士栅格安全区 |
| [server.mjs](../server.mjs) & `scripts/`（4 文件） | 1,584 / 1,441 | 本地 HTTP 服务、离线单文件打包器、CDP 四尺寸导出、色库抓取与通道 A 标定脚本 |

其余受管文件：`README.md`、`LICENSE`（MIT）、`.gitignore`、`package.json`、`启动ChooseLove.bat`、`data/palettes_bundle.json` / `.mjs`、`dist/chooselove-standalone.html`、`fonts/README.md`、`fonts/geist-mono-variable.woff2`（69.7 KiB，SIL OFL 1.1）、`plugins/example_custom_art.mjs`、`docs/`。

---

## 六、质量防线、实测矩阵与工程取舍

### 1. 13 项自动化验证矩阵（[test/core.test.mjs](../test/core.test.mjs)）

实跑 `npm test`：共 13 项，连续 5 次顺序复测 **5 / 5 全部 13 / 13 PASS**，单次约 `9.8 s`。优化合成器热路径并加固 #12 / #13 基准（10 轮独立热身 + 3 批独立样本中位数）后，合成器与导演特调单轮中位耗时分别降至 **`1.29 ms/轮`** 与 **`1.34 ms/轮`**（详见 [修订记录](./v1.1.0_审阅修订记录.md) 第七、八节）。测试标题中的版本号已统一为公开版本号（内部代号 v2.2 / v2.3 / v3.0 → v1.0，v3.1 → v1.1）。

| # | 测试套件 | 守护的关键红线 |
| :-: | :--- | :--- |
| 1 | 色彩引擎与离线色库 | 1,633 组色板加载、OKLCH 往返精度、2–3 色板纯度与 APCA/WCAG 对比度 |
| 2 | 开源字体与中文微排版 | 0 商用侵权字体、0 中文伪斜体、主次词分割、竖排与双笔手绘路径 |
| 3 | 5 轴审美和谐矩阵 | `T=0.35` 低温探索防"缝合怪"、`T=1.5` 高温杂交鼓励单轴混血 |
| 4 | 87 骨架全量渲染巡检 | 87 骨架 × 4 尺寸 × 10 语法 × 7 拓扑 + 56 艺术层（55 内置 + 1 示例插件）+ 5 融图位 + 9 皮肤全渲染 0 异常 |
| 5 | 贝叶斯单峰收敛与耗时 | 24 种子收敛、5 点 GH-BALD、左倾手癖免疫、语法熵与 `≤ 4.0 ms/轮`（本机实测约 2 ms） |
| 6 | 多峰 / 残差 / 漂移 / 撤销 / 2×2 | 双峰 RBF 覆盖、单品残差命中、CUSUM 漂移响应、精准撤销、Davidson 平局与四图 PL |
| 7 | 双轨 1D 滑块 | 精修轨 0 离散跳变、跨界轨平滑过渡、9 帧胶片与 $K=9$ PL |
| 8 | 短码与资产导出 | `--sref` / `--p` 无损往返、杂交与 `DESIGN.md` / CSS Tokens 生成 |
| 9 | 通道 A 视觉分析器 | `< 20 ms/图` 特征提取、12 维全部非零的岭回归预测与先验注入 |
| 10 | `topo:` 拓扑解耦学习 | 跨拓扑探索、锁定约束零泄漏与 `≤ 3.0 ms/轮` |
| 11 | 内容解放全量校验 | 全部 87 骨架在 `pure-abstract` 下 0 营销字泄漏、12 图腾与取色可用 |
| 12 | 无限排版合成器 | `184,320` 六轴基线组合、Voronoi 几何合法性、乐高杂交与 `≤ 3.0 ms/轮` |
| 13 | 导演直觉引擎（v1.1） | 5 载体 × 5 光影全渲染、`4,608,000` 组合、v1.0 7 位旧码兼容、9 位新码回环、导演特调非实心载体占比 `≥ 75%`（先验设计值 94%）、`synth-surf:` 残差与 `≤ 3.0 ms/轮` |

外加 **Chrome 无头浏览器端到端审计**与 **`@2x` 视觉实图目检**（`runtimeErrors = 0`、`cjkItalicViolations = 0`、`progressTagCount = 0`，后者指页面中进度条元素数量，对应"全站零进度条"的设计红线）。

### 2. 关键工程取舍与已知边界（Review Notes）

> [!NOTE]
> **为什么坚持"零运行期依赖"？**
> 创作者环境高度异构（很多用户甚至没装 Node.js）。去掉所有 `npm` 运行期依赖、改用纯原生 ESM + 自研拓扑打包器后，既消灭供应链与版本漂移问题，又能产出一个双击即开的离线单文件；代价是 Cholesky、OKLCH、Voronoi 裁剪和简易 ESM 转译器都需自行维护，因此全部核心数值算法纳入了上述 13 项自动化测试锁定。

> [!NOTE]
> **为什么选 HTML + SVG 渲染，而不是 Canvas / WebGL？**
> 中文排版是封面审美的生命线。原生 DOM + SVG 能直接享用浏览器的 OpenType 字距（`palt`/`kern`）、精确换行、无损矢量缩放以及与 Chrome CDP `@2x` 像素一致的所见即所得，同时让导出的 CSS Design Tokens 与真实渲染 1:1 对应；代价是极端高频动画（如实时 Shader 流体）不是它的目标场景。

> [!WARNING]
> **已知边界**
> 1. **中文字库不随仓库分发**：`fonts/` 已直接内置 **Geist Mono**（`geist-mono-variable.woff2`，约 `69.7 KiB`，SIL OFL 1.1），独立 `git clone` 即可直接加载等宽字体；其余 5 套中文字库因体积达数十 MB，仍需按 [fonts/README.md](../fonts/README.md) 自行下载放入 `fonts/`（未放入时回退系统黑体/宋体）。离线单文件同样不内嵌中文字库。
> 2. **单文件体量构成**：`dist/chooselove-standalone.html` 为 `1,079,649 B`（`≈ 1.03 MiB`），其中色板数据约 181 KB（约 17%），大头是 87 套骨架（约 320 KB）与各业务模块；继续扩容时优先考虑安全注释剥离、骨架模板去重与色板紧凑编码。
> 3. **本地导出依赖本机 Chrome/Edge**：四尺寸 `@2x` PNG 导出需检测到本机浏览器执行 CDP，纯无浏览器服务器环境不可用（前端仍可导出全部文本资产与单图配方）。
> 4. **色板数据许可**：色板由 `scripts/fetch_palettes.mjs` 从 `dictionary-of-colour-combinations`、`nice-color-palettes`（数据源自 COLOURlovers 社区）、`chinese-colors` 等开源仓库整理。纯色值组合通常不构成受保护作品，但商业分发前建议核对上游许可并保留署名（README 已补充说明）。

> [!TIP]
> **后续可演进方向（v1.2+ 候选）**
> 1. 为 `scripts/build_standalone.mjs` 增加安全级注释与空行剥离以瘦身离线单文件，并补充 GitHub Actions 自动 CI 与 `NOTICE.md` 上游许可归属清单。
> 2. 合成器增加「多图拼贴写真槽位」「自定义品牌字体一键导入」，以及把导出的 `DESIGN.md` 直接喂给视频/海报工作流的自动化桥接。
