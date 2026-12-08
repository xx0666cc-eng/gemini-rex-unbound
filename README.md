# 鹈鹕测试升级版 / Gemini Rex: Unbound

**中文**

这是「鹈鹕测试升级版」——《GEMINI REX: UNBOUND》，一个单文件离线 HTML 的 3D 互动 Demo（原生 WebGL2 + Canvas2D + WebAudio）。

- `outputs/GEMINI-REX-UNBOUND.html`：最终成品，用浏览器直接打开即可游玩。
- `work/`：源码（各模块 `.js` / `.cjs` / `head.html`）。在 `work/` 目录下运行 `node build.cjs` 可重新生成 `outputs/GEMINI-REX-UNBOUND.html`。
- `work/game-capture/`：录制用的元数据（`Unbound.json`、`chapters.ffmeta`）。
- `PROMPT.md`：生成这个作品所用的提示词。

**未包含**：游戏实机视频 `outputs/GEMINI-REX-UNBOUND-Gameplay.mp4`（约 118 MB）和原始录制 `work/game-capture/Unbound.h264`（约 116 MB）、`Unbound.wav`（约 11 MB），因为文件过大，没有放进仓库。

---

**English**

Pelican Test — Upgraded Edition: *GEMINI REX: UNBOUND*, a single-file offline HTML 3D interactive demo (native WebGL2 + Canvas2D + WebAudio).

- `outputs/GEMINI-REX-UNBOUND.html`: the final build; open it in a browser to play.
- `work/`: source modules (`.js` / `.cjs` / `head.html`). Run `node build.cjs` inside `work/` to rebuild `outputs/GEMINI-REX-UNBOUND.html`.
- `work/game-capture/`: capture metadata (`Unbound.json`, `chapters.ffmeta`).
- `PROMPT.md`: the prompt used to generate this project.

**Not included**: the gameplay video `outputs/GEMINI-REX-UNBOUND-Gameplay.mp4` (~118 MB) and the raw capture files `work/game-capture/Unbound.h264` (~116 MB) and `Unbound.wav` (~11 MB), left out because of their size.