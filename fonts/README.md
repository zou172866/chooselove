# Open-Source Fonts (`fonts/`)

ChooseLove strictly uses 100% free-for-commercial-use open-source fonts (SIL OFL 1.1 / Apache 2.0) and never falls back to proprietary Windows fonts (`Microsoft YaHei`, `Consolas`, `Bahnschrift`, `Segoe UI`).

**Bundled in this repo**: `geist-mono-variable.woff2` (~69.7 KiB, SIL OFL 1.1, copyright Vercel Inc. / `vercel/geist-font`) is shipped directly in `fonts/` so monospace metrics & labels work out of the box after `git clone`.

**One-command setup (v1.2.0)**: Run `npm run setup-fonts` to automatically download all missing SIL OFL 1.1 CJK fonts below into `fonts/` (supports `--list`, `--dry-run`, `--only source-sans,smiley-sans`, and `--force`):

```bash
npm run setup-fonts -- --list
npm run setup-fonts
```

**Custom brand fonts (v1.2.0)**: Drag-and-drop any `.woff2` / `.ttf` / `.otf` file into the ChooseLove workbench (or click **「+ 品牌字体」**):
- In local server mode (`npm start`), custom fonts are validated and saved into `fonts/custom/` (git-ignored) so restarts and 4-size `@2x` PNG exports load them automatically.
- In standalone offline mode (`dist/chooselove-standalone.html`), custom fonts load immediately in-memory via the browser `FontFace` API.

For the 5 CJK font families below (tens of MB each), you can also manually drop any `.woff2`, `.ttf`, or `.otf` files into this folder and `server.mjs` + `scripts/export_4sizes.mjs` will automatically detect and load them via `@font-face`:

| Personality ID | Recommended Open-Source Font | Status | License | Official Repo |
| :--- | :--- | :--- | :--- | :--- |
| `source-sans` | Source Han Sans CN / Noto Sans SC | Optional download | SIL OFL 1.1 | `adobe-fonts/source-han-sans` |
| `source-serif` | Source Han Serif CN / Noto Serif SC | Optional download | SIL OFL 1.1 | `adobe-fonts/source-han-serif` |
| `smiley-sans` | Smiley Sans (得意黑) | Optional download | SIL OFL 1.1 | `atelier-anchor/smiley-sans` |
| `lxgw-wenkai` | LXGW WenKai (霞鹜文楷) | Optional download | SIL OFL 1.1 | `lxgw/LxgwWenKai` |
| `maple-mono` | Maple Mono CN | Optional download | SIL OFL 1.1 | `subframe7536/maple-font` |
| `geist-mono` | Geist Mono (`geist-mono-variable.woff2`) | **Bundled** | SIL OFL 1.1 | `vercel/geist-font` |

Filename matching hints (case-insensitive):
- `*SourceHanSans*` / `*NotoSansSC*` -> `Source Han Sans CN`
- `*SourceHanSerif*` / `*NotoSerifSC*` -> `Source Han Serif CN`
- `*SmileySans*` -> `Smiley Sans`
- `*LXGWWenKai*` -> `LXGW WenKai`
- `*MapleMono*` -> `Maple Mono CN`
- `*GeistMono*` / `*geist-mono*` -> `Geist Mono`
