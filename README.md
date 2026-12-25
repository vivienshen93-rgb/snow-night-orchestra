# 雪夜乐团 · Snow Night Orchestra

一个可交互的 3D 圣诞音乐庭院。打开页面后，光带从底座逐渐点亮圣诞树，雪持续飘落。玩家可以操控雪人在庭院中行走，碰撞或点击拟人乐器，组合演奏《Jingle Bells》。

![全景](docs/overview.jpg)

![雪人视角](docs/follow.jpg)

## 项目策划

- **体验目标**　把节日场景、角色表演和音乐互动结合起来，让观众通过探索逐步组成自己的乐团。
- **场景设计**　中央是由光带向上显现的圣诞树，周围布置雪地、山林、灯笼和七种拟人乐器。
- **角色设计**　大提琴、钢琴、古筝、中阮、陶笛、葫芦丝和鼓具有眼睛、鼻子、嘴巴、手脚。雪人可以行走，碰撞时会弹跳、挥手并溅起雪粒。
- **音乐设计**　保留单音和 Jingle Bells 两种模式。合奏模式以四小节为单位循环，后加入的声部在小节边界对齐。已加入的乐器持续摆动，直到被取消或停止。钢琴演奏旋律、和弦和低音八度，鼓使用鼓心与鼓边采样强调节奏。

## 当前实现

场景由 Three.js 在浏览器中实时渲染，几何模型由 JavaScript 程序生成。Web Audio API 负责采样播放、声部同步和声像。音频和 Three.js 已嵌入 `index.html`，可离线运行。

目前提供浏览器版本，没有独立的 Blender 工程。七种乐器是七条可控制的音轨，部分音轨共享旋律或和弦材料，独立声部数量少于七条。音色采用生成的单音采样，鼓有两种敲击采样。

## 使用方法

直接用支持 WebGL 和 Web Audio 的现代浏览器打开 `index.html`。首次点击或碰撞会启动音频。建议使用桌面版 Chrome 或 Edge。

| 操作 | 效果 |
| --- | --- |
| V | 在全景与雪人右后方视角间切换。跟随时拖动转向，A、D 横移，S 后退 |
| F / Esc | 切换全屏 / 退出全屏 |
| H / R | 收起或展开乐器席 / 复位 |
| 拖动 / 滚轮 | 旋转视角 / 缩放 |
| WASD / 方向键 | 移动雪人 |
| 点击乐器或底部席位 | 单音模式播放单音，合奏模式加入或取消声部 |
| 雪人碰撞乐器 | 单音模式发声，合奏模式加入循环 |
| 片段 A / B | 选择第 1–4 或第 5–8 小节 |
| 副歌合奏 | 播放八小节全体合奏 |
| 停止播放 / 复位 | 停止全部声部 / 重置视角和雪人 |

触屏设备可使用屏幕方向键。碰到正在演奏的乐器不会重复启动，点击该乐器可取消。

## 从源码构建

需要 Python 3 和 NumPy。在项目根目录运行

```sh
python -m pip install -r requirements.txt
python build.py
```

脚本重新生成 `index.html`。也可以启动本地静态服务器

```sh
python -m http.server 8000
```

随后打开 http://localhost:8000 。

## 文件说明

| 路径 | 内容 |
| --- | --- |
| `index.html` | 可直接运行的离线成品 |
| `scene.html`、`scene.js` | 页面模板、3D 场景、角色和交互 |
| `audio.js` | 音频调度、模式切换与合奏控制 |
| `piano_parts.py` | 钢琴伴奏转录数据 |
| `build.py` | 音频处理、谱面整理与 HTML 构建 |
| `assets/audio/` | 乐器与鼓声采样 |
| `assets/scores/` | 历史谱源与扫描参考 |
| `vendor/` | Three.js 及其 MIT 许可证 |
| `docs/preview.png` | 场景预览 |
| `tests/test_modes.py` | 浏览器模式与合奏操作测试 |

运行浏览器测试可先安装 `playwright`，执行 `python -m playwright install chromium`，再运行 `python tests/test_modes.py`。

## 谱源与素材

《Jingle Bells》由 James Lord Pierpont 于 1857 年发表。钢琴伴奏依据 [《Heart Songs》（1909）第 148–149 页](https://sheetmusicpoint.com/collections/h/heart-songs/j/jingle-bells.pdf) 转录并移调，旋律参考 [Wikimedia Commons 公版谱](https://commons.wikimedia.org/wiki/File:Jingle_Bells_refrain_vector.svg)。转录与声部配器经过整理，具体数据见源码。

Three.js 采用 MIT 许可证，见 `vendor/THREE-LICENSE.txt`。音频为生成的采样素材。第三方谱源保留原始出处。
