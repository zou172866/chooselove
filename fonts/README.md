# Optional Open-Source Fonts (`fonts/`)

ChooseLove strictly uses 100% free-for-commercial-use open-source fonts (SIL OFL 1.1 / Apache 2.0) and never falls back to proprietary Windows fonts (`Microsoft YaHei`, `Consolas`, `Bahnschrift`, `Segoe UI`).

Drop any `.woff2`, `.ttf`, or `.otf` font files from the recommended free-commercial list into this folder and `server.mjs` + `scripts/export_4sizes.mjs` will automatically detect and load them via `@font-face`:

| Personality ID | Recommended Open-Source Font | License | Official Repo |
| :--- | :--- | :--- | :--- |
| `source-sans` | Source Han Sans CN / Noto Sans SC | SIL OFL 1.1 | `adobe-fonts/source-han-sans` |
| `source-serif` | Source Han Serif CN / Noto Serif SC | SIL OFL 1.1 | `adobe-fonts/source-han-serif` |
| `smiley-sans` | Smiley Sans (得意黑) | SIL OFL 1.1 | `atelier-anchor/smiley-sans` |
| `lxgw-wenkai` | LXGW WenKai (霞鹜文楷) | SIL OFL 1.1 | `lxgw/LxgwWenKai` |
| `maple-mono` | Maple Mono CN | SIL OFL 1.1 | `subframe7536/maple-font` |
| `geist-mono` | Geist Mono | SIL OFL 1.1 | `vercel/geist-font` |

Filename matching hints (case-insensitive):
- `*SourceHanSans*` / `*NotoSansSC*` -> `Source Han Sans CN`
- `*SourceHanSerif*` / `*NotoSerifSC*` -> `Source Han Serif CN`
- `*SmileySans*` -> `Smiley Sans`
- `*LXGWWenKai*` -> `LXGW WenKai`
- `*MapleMono*` -> `Maple Mono CN`
- `*GeistMono*` -> `Geist Mono`
