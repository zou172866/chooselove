# Third-Party Notices & Attributions (`NOTICE.md`)

ChooseLove itself is released under the [MIT License](./LICENSE) with **zero runtime third-party code dependencies** — all core engines (`core/`), UI (`ui/`), server (`server.mjs`), and build tooling (`scripts/`) are original ES Module implementations.

This file consolidates third-party font files bundled in this repository, recommended optional open-source fonts, upstream palette datasets referenced by `scripts/fetch_palettes.mjs`, and open-source research/design acknowledgements for commercial compliance review.

---

## 1. Bundled Third-Party Asset

| File in Repository | Project / Copyright | License | Upstream Repository |
| :--- | :--- | :--- | :--- |
| [`fonts/geist-mono-variable.woff2`](./fonts/geist-mono-variable.woff2) | Geist Mono — Copyright Vercel Inc. | **SIL OFL 1.1** | [`vercel/geist-font`](https://github.com/vercel/geist-font) |

> Geist Mono (~69.7 KiB) is redistributed directly under the SIL Open Font License 1.1 so monospace metrics and labels work out of the box after `git clone`.

---

## 2. Optional Open-Source Fonts (User-Supplied in `fonts/`)

The 5 CJK font families below are **not** bundled in this repository (due to file size). Users who download them locally into `fonts/` do so directly from their upstream releases under **SIL OFL 1.1** (see [`fonts/README.md`](./fonts/README.md)):

| Personality ID | Font Family | License | Upstream Repository |
| :--- | :--- | :--- | :--- |
| `source-sans` | Source Han Sans CN / Noto Sans SC | SIL OFL 1.1 | [`adobe-fonts/source-han-sans`](https://github.com/adobe-fonts/source-han-sans) |
| `source-serif` | Source Han Serif CN / Noto Serif SC | SIL OFL 1.1 | [`adobe-fonts/source-han-serif`](https://github.com/adobe-fonts/source-han-serif) |
| `smiley-sans` | Smiley Sans (得意黑) | SIL OFL 1.1 | [`atelier-anchor/smiley-sans`](https://github.com/atelier-anchor/smiley-sans) |
| `lxgw-wenkai` | LXGW WenKai (霞鹜文楷) | SIL OFL 1.1 | [`lxgw/LxgwWenKai`](https://github.com/lxgw/LxgwWenKai) |
| `maple-mono` | Maple Mono CN | SIL OFL 1.1 | [`subframe7536/maple-font`](https://github.com/subframe7536/maple-font) |

ChooseLove never falls back to proprietary Windows system fonts (`Microsoft YaHei`, `Consolas`, `Bahnschrift`, `Segoe UI`).

---

## 3. Upstream Color Palette Datasets (`data/palettes_bundle.*`)

`data/palettes_bundle.json` and `data/palettes_bundle.mjs` (1,633 palettes) are compiled by [`scripts/fetch_palettes.mjs`](./scripts/fetch_palettes.mjs) from curated original palettes plus hex-value extractions referencing the following 17 upstream open-source repositories (raw source snapshots in `data/raw_sources/` are git-ignored and not redistributed):

| Collection / Dataset | Upstream Repository | Upstream License | Notes |
| :--- | :--- | :--- | :--- |
| Sanzo Wada 348 (`wada`) | [`mattdesl/dictionary-of-colour-combinations`](https://github.com/mattdesl/dictionary-of-colour-combinations) | MIT | Digitized from Sanzo Wada's *A Dictionary of Color Combinations* (1933–1934) |
| Nice Color Palettes 1000 (`nice`) | [`Experience-Monks/nice-color-palettes`](https://github.com/Experience-Monks/nice-color-palettes) | MIT (package) | Top 1,000 palettes originally sourced from the COLOURlovers community — see commercial notice below |
| Chinese Traditional Colors 526 (`chinese`) | [`lanqy/chinese-colors`](https://github.com/lanqy/chinese-colors) | MIT | Traditional Chinese color nomenclature and hex values |
| Studio Ghibli Palettes (`ghibli`) | [`ewenme/ghibli`](https://github.com/ewenme/ghibli) | MIT | Film-inspired color palettes |
| Wes Anderson Palettes (`wes`) | [`karthik/wesanderson`](https://github.com/karthik/wesanderson) | MIT | Film-inspired color palettes |
| Catppuccin (`geek`) | [`catppuccin/palette`](https://github.com/catppuccin/palette) / [`catppuccin/catppuccin`](https://github.com/catppuccin/catppuccin) | MIT | 4-flavor pastel theme palette (Latte, Frappé, Macchiato, Mocha) |
| Open Color (`opencolor`) | [`yeun/open-color`](https://github.com/yeun/open-color) | MIT | Perceptual UI color ramps |
| DaisyUI Themes (`daisy`) | [`saadeghi/daisyui`](https://github.com/saadeghi/daisyui) | MIT | Theme color tokens converted from CSS `oklch()` / hex |
| Dracula (`geek`) | [`dracula/dracula-theme`](https://github.com/dracula/dracula-theme) | MIT | Dark color scheme specification |
| Solarized (`geek`) | [`altercation/solarized`](https://github.com/altercation/solarized) | MIT | Ethan Schoonover precision color palette |
| Gruvbox (`geek`) | [`morhetz/gruvbox`](https://github.com/morhetz/gruvbox) | MIT | Retro groove color scheme |
| Nord (`poetic`) | [`nordtheme/nord`](https://github.com/nordtheme/nord) | MIT | Copyright Sven Greb / Arctic Ice Studio |
| Kanagawa (`poetic`) | [`rebelot/kanagawa.nvim`](https://github.com/rebelot/kanagawa.nvim) | MIT | Ukiyo-e inspired palette |
| Everforest (`poetic`) | [`sainnhe/everforest`](https://github.com/sainnhe/everforest) | MIT | Forest green palette |
| Flexoki (`poetic`) | [`kepano/flexoki`](https://github.com/kepano/flexoki) | MIT | Steph Ango inky analog-paper color scheme |
| Rosé Pine (`poetic`) | [`rose-pine/rose-pine-theme`](https://github.com/rose-pine/rose-pine-theme) | MIT | Main / Moon / Dawn palettes |
| Tokyo Night (`poetic`) | [`folke/tokyonight.nvim`](https://github.com/folke/tokyonight.nvim) / [`enkia/tokyo-night-vscode-theme`](https://github.com/enkia/tokyo-night-vscode-theme) | Apache-2.0 / MIT | Night / Storm / Day color definitions |

> **Commercial Due-Diligence Notice**: Raw hex color values and short color combinations are generally considered non-copyrightable facts in most jurisdictions, and ChooseLove distributes only normalized hex tuples in `data/palettes_bundle.*`. However, if you redistribute `data/palettes_bundle.*` in a commercial product, please retain upstream attributions and independently review upstream dataset terms (in particular `nice-color-palettes`, whose source palettes originated on the COLOURlovers community platform).

---

## 4. Algorithmic & Design-Language Inspirations (Clean-Room Original Implementations)

No code from the projects below is bundled into ChooseLove; they are credited strictly as academic, mathematical, or aesthetic references (see also [`README.md`](./README.md#开源致谢acknowledgements)):

- **Color Science**: `meodai/poline`, `meodai/pro-color-harmonies`, `gka/chroma.js`
- **Preference Learning & Image Analysis**: `yuki-koyama/sequential-line-search` (SIGGRAPH 2017), `yuki-koyama/sequential-gallery`, `sergiomrebelo/evo-poster`, `QuentinWach/image-ranker`, `node-vibrant/node-vibrant`, `lokesh/color-thief`
- **Visual Styles & Tactile UI Inspiration**: `excalidraw/excalidraw`, `shadcn-ui/ui`, `carbon-app/carbon`, `magicuidesign/magicui`, `nostalgic-css/NES.css`, `jdan/98.css`, `sakofchit/system.css`, `vinibiavatti1/TuiCss`, `propjockey/augmented-ui`, `simeydotme/pokemon-cards-css`, `ybouane/liquidglass`, `rough-stuff/rough`, `rough-stuff/rough-notation`, `antiboredom/p5.riso`, `GFXfly/svg-stamp-geometry`, `LingDong-/shan-shui-inf`
- **Generative Geometry & Typography**: `qrohlf/trianglify`, `btmills/geopattern`, `Shpigford/dither`, `evoluteur/sashiko-maker`, `evoluteur/kumiko-maker`, `evoluteur/islamic-patterns`, `evoluteur/labyrinth-maker`, `prabinpebam/guilloche`, `apaleyes/penrose-tiling`, `dmackinnon1/chladni`, `dni/phyllotaxis-svg-generator`, `doersino/cellular-automata-posters`, `vinta/pangu.js`
