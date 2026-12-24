# 插件展示墙与注册表 (Registry)

点击下方任意立体展台即可进入对应插件详情页；ERP 网页端插件市场同步读取本页机读清单。

<p align="center">
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-measure" title="2D 多次测量标尺 (v1.1.0) — 在 ERP 2D/Gerber 视图叠加高精度多次测量，支持同时保留多条不同颜色测距线、自动水平/垂直正交吸附、mm/mil 实时切换、画布原生标尺、单条删改与一键复制全部。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/measure.svg" width="274" alt="2D 多次测量标尺" /></a>
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-hide-tht" title="仅隐藏插件 (v1.0.0) — 一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片器件可见，方便快速专注核查贴片元件极性与布局。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/hide-tht.svg" width="274" alt="仅隐藏插件" /></a>
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-bom-lcsc" title="BOM C编号快查 (v1.0.0) — 自动识别 BOM 表中的立创商城 C 编号：单击静默复制到剪贴板，双击直接新标签跳转立创商城对应器件详情页。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/bom-lcsc.svg" width="274" alt="BOM C编号快查" /></a>
</p>

---

## 已上架插件索引（共 3 款）

| ID | 名称 | 版本 | 分类 | 底座材质 | 更新日期 | 源码 |
|---|---|---|---|---|---|---|
| `measure` | [2D 多次测量标尺](Plugin-measure) | `1.1.0` | 测量工具 | `gallery-white` | 2026-12-24 | [index.js](https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/measure/index.js) |
| `hide-tht` | [仅隐藏插件](Plugin-hide-tht) | `1.0.0` | 视图过滤 | `gallery-white` | 2026-12-24 | [index.js](https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/hide-tht/index.js) |
| `bom-lcsc` | [BOM C编号快查](Plugin-bom-lcsc) | `1.0.0` | BOM 效率 | `gallery-white` | 2026-12-24 | [index.js](https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/bom-lcsc/index.js) |

---

<details>
<summary>展开机读清单 (JSON · 由 publish_wiki.py 自动维护，请勿破坏标记块)</summary>

<!-- DFMP_REGISTRY_START -->
```json
{
  "registryVersion": "2.0.0",
  "updatedAt": "2026-12-24",
  "name": "SMT DFM ERP 奖杯展示墙插件市场",
  "wikiUrl": "https://github.com/qpyfy/DFM/wiki",
  "repoUrl": "https://github.com/qpyfy/DFM",
  "sdkVersion": "1.0.0",
  "plugins": [
    {
      "id": "measure",
      "name": "2D 多次测量标尺",
      "shortName": "测距",
      "version": "1.1.0",
      "category": "测量工具",
      "tags": [
        "2D",
        "多次测量",
        "多色区分",
        "正交吸附",
        "mm/mil"
      ],
      "shortcut": "R",
      "author": "SMT DFM Team",
      "updatedAt": "2026-12-24",
      "minCoreVersion": "2.0.0",
      "defaultInstalled": false,
      "description": "在 ERP 2D/Gerber 视图叠加高精度多次测量，支持同时保留多条不同颜色测距线、自动水平/垂直正交吸附、mm/mil 实时切换、画布原生标尺、单条删改与一键复制全部。",
      "highlights": [
        "支持同时保留多条不同高对比色彩的 2D 测量线，不再覆盖上一次测量",
        "自动水平/垂直正交吸附（Shift 锁 0°/45°/90°，Alt 临时自由角度）",
        "切至 3D 自动暂停清理并关闭 WebGL 标尺，切回 2D 按 PCB 毫米坐标无损恢复"
      ],
      "usage": [
        "点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D）",
        "左键依次点击起点与终点留存标注，继续点击直接测下一条",
        "按 Esc 结束取点但保留彩色标注，悬停列表可高亮并单条复制或删除"
      ],
      "changelog": "v1.1.0：接入统一 DFMPluginSDK v1 与自定义钴蓝网格 3D 奖杯底座，延续 2D/3D 无损切换体验。",
      "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z\"></path><path d=\"m14.5 12.5 2-2\"></path><path d=\"m11.5 9.5 2-2\"></path><path d=\"m8.5 6.5 2-2\"></path><path d=\"m17.5 15.5 2-2\"></path></svg>",
      "pedestal": {
        "preset": "gallery-white",
        "depth": 52,
        "thickness": 38,
        "plaqueText": "CAD RULER",
        "pattern": "grid"
      },
      "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/measure/index.js",
      "mirrorUrls": [
        "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/measure/index.js",
        "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/measure/index.js"
      ],
      "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-measure"
    },
    {
      "id": "hide-tht",
      "name": "仅隐藏插件",
      "shortName": "藏插件",
      "version": "1.0.0",
      "category": "视图过滤",
      "tags": [
        "仅隐藏插件",
        "THT",
        "SMT专注",
        "快捷键 H"
      ],
      "shortcut": "H",
      "author": "SMT DFM Team",
      "updatedAt": "2026-12-24",
      "minCoreVersion": "2.0.0",
      "defaultInstalled": false,
      "description": "一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片器件可见，方便快速专注核查贴片元件极性与布局。",
      "highlights": [
        "精准识别 THT 波峰焊 / 插装 / 手焊插件，隐藏时绝不影响 SMT 贴片显示",
        "支持快捷键 H 一键切换，悬浮条角标实时展示当前隐藏插件数量",
        "停用或卸载插件时自动恢复全部被隐藏的插件器件"
      ],
      "usage": [
        "点击右侧悬浮条图标或按快捷键 H，一键仅隐藏全部插件器件",
        "再次点击或按 H，立即恢复全部插件显示"
      ],
      "changelog": "v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 3D/2D 视图一键仅隐藏 THT 插件。",
      "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"4\" width=\"12\" height=\"9\" rx=\"2\"></rect><line x1=\"9\" y1=\"13\" x2=\"9\" y2=\"20\"></line><line x1=\"15\" y1=\"13\" x2=\"15\" y2=\"20\"></line><line x1=\"3\" y1=\"3\" x2=\"21\" y2=\"21\"></line></svg>",
      "pedestal": {
        "preset": "gallery-white",
        "depth": 48,
        "thickness": 38,
        "plaqueText": "THT FILTER",
        "pattern": "stripes"
      },
      "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/hide-tht/index.js",
      "mirrorUrls": [
        "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/hide-tht/index.js",
        "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/hide-tht/index.js"
      ],
      "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-hide-tht"
    },
    {
      "id": "bom-lcsc",
      "name": "BOM C编号快查",
      "shortName": "C编号",
      "version": "1.0.0",
      "category": "BOM 效率",
      "tags": [
        "BOM",
        "C编号",
        "单击复制",
        "双击跳立创商城"
      ],
      "shortcut": "",
      "author": "SMT DFM Team",
      "updatedAt": "2026-12-24",
      "minCoreVersion": "2.0.0",
      "defaultInstalled": false,
      "description": "自动识别 BOM 表中的立创商城 C 编号：单击静默复制到剪贴板，双击直接新标签跳转立创商城对应器件详情页。",
      "highlights": [
        "BOM 表格内任意 C 编号单击即复制，带绿色高亮反馈与顶部提示，不误跳网页",
        "双击 C 编号直达立创商城对应器件页（so.szlcsc.com）",
        "零 DOM 侵入，100% 兼容 ERP 虚拟滚动表格，不破坏原表渲染"
      ],
      "usage": [
        "安装后自动生效，点击右侧悬浮条图标可随时开启或暂停增强",
        "在 BOM 表中单击任意 C 编号复制，双击即可打开立创商城器件页面"
      ],
      "changelog": "v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 虚拟滚动 BOM 表单击复制与双击跳立创商城。",
      "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"14\" height=\"14\" rx=\"2\"></rect><path d=\"M10.5 9.5a2.5 2.5 0 1 0 0 5\"></path><path d=\"M15 9l6-6\"></path><polyline points=\"16 3 21 3 21 8\"></polyline></svg>",
      "pedestal": {
        "preset": "gallery-white",
        "depth": 46,
        "thickness": 38,
        "plaqueText": "LCSC BOM",
        "pattern": "circuit"
      },
      "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/bom-lcsc/index.js",
      "mirrorUrls": [
        "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/bom-lcsc/index.js",
        "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/bom-lcsc/index.js"
      ],
      "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-bom-lcsc"
    }
  ]
}
```
<!-- DFMP_REGISTRY_END -->

</details>
