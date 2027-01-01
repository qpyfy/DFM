# 插件展示墙与注册表 (Registry)

点击下方任意立体展台即可进入对应插件详情页；ERP 网页端插件市场同步读取本页机读清单。

<p align="center">
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-measure" title="2D 智能测量标尺 (v1.2.0) — 在 ERP 2D/Gerber 视图叠加高精度智能测量：支持多色多次测距、智能测圆（圆内吸圆+滚轮扩环 / 圆边自动 3 点测圆 / 非圆自动切测距）、同心圆自动算圆环宽、焊盘全边缘连续吸附与下拉可调吸附范围/圆心范围，标注智能避让且右键逐级撤回。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/measure.svg" width="274" alt="2D 智能测量标尺" /></a>
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-hide-tht" title="仅隐藏插件 (v1.0.0) — 一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片器件可见，方便快速专注核查贴片元件极性与布局。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/hide-tht.svg" width="274" alt="仅隐藏插件" /></a>
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-bom-lcsc" title="BOM C编号快查 (v1.0.0) — 自动识别 BOM 表中的立创商城 C 编号：单击静默复制到剪贴板，双击直接新标签跳转立创商城对应器件详情页。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/bom-lcsc.svg" width="274" alt="BOM C编号快查" /></a>
  <a href="https://github.com/qpyfy/DFM/wiki/Plugin-erp-date-guard" title="更好的ERP (v2.2.0) — 全方位优化嘉立创 ERP 操作体验：① 订单详情页按原 ERP 平铺表格风格无痕分层为「功能区（含 PCB/钢网超链接）+ 订单详情区 + 次要数据区（默认折叠）」；② 搜索页日期防呆自动对齐 3 个月并原生融入日历左侧翻窗与一键清除起止时间。"><img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/erp-date-guard.svg" width="274" alt="更好的ERP" /></a>
</p>

---

## 已上架插件索引（共 4 款）

| ID | 名称 | 版本 | 分类 | 底座材质 | 更新日期 | 源码 |
|---|---|---|---|---|---|---|
| `measure` | [2D 智能测量标尺](Plugin-measure) | `1.2.0` | 测量工具 | `gallery-white` | 2026-12-31 | [index.js](https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/measure/index.js) |
| `hide-tht` | [仅隐藏插件](Plugin-hide-tht) | `1.0.0` | 视图过滤 | `gallery-white` | 2026-12-24 | [index.js](https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/hide-tht/index.js) |
| `bom-lcsc` | [BOM C编号快查](Plugin-bom-lcsc) | `1.0.0` | BOM 效率 | `gallery-white` | 2026-12-24 | [index.js](https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/bom-lcsc/index.js) |
| `erp-date-guard` | [更好的ERP](Plugin-erp-date-guard) | `2.2.0` | ERP 效率 | `gallery-white` | 2027-01-01 | [index.js](https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/erp-date-guard/index.js) |

---

<details>
<summary>展开机读清单 (JSON · 由 publish_wiki.py 自动维护，请勿破坏标记块)</summary>

<!-- DFMP_REGISTRY_START -->
```json
{
  "registryVersion": "2.0.0",
  "updatedAt": "2026-12-31",
  "name": "SMT DFM ERP 奖杯展示墙插件市场",
  "wikiUrl": "https://github.com/qpyfy/DFM/wiki",
  "repoUrl": "https://github.com/qpyfy/DFM",
  "sdkVersion": "1.0.0",
  "plugins": [
    {
      "id": "measure",
      "name": "2D 智能测量标尺",
      "shortName": "测量",
      "version": "1.2.0",
      "category": "测量工具",
      "tags": [
        "2D",
        "智能测圆",
        "同心圆环",
        "焊盘边缘吸附",
        "吸附范围可调",
        "mm/mil"
      ],
      "shortcut": "R",
      "author": "SMT DFM Team",
      "updatedAt": "2026-12-31",
      "minCoreVersion": "2.2.5",
      "defaultInstalled": true,
      "description": "在 ERP 2D/Gerber 视图叠加高精度智能测量：支持多色多次测距、智能测圆（圆内吸圆+滚轮扩环 / 圆边自动 3 点测圆 / 非圆自动切测距）、同心圆自动算圆环宽、焊盘全边缘连续吸附与下拉可调吸附范围/圆心范围，标注智能避让且右键逐级撤回。",
      "highlights": [
        "智能测圆合二为一：点圆内自动吸圆并支持滚轮外扩圆环，点圆边自动进入 3 点测圆，点非圆板面自动切换测距起点",
        "测量两个及以上同心圆时自动计算并绘制圆环单边宽 / 最小环宽 / 偏心距，且全部标注智能避让不重叠",
        "统一「吸附」下拉菜单：自由开关正交/圆边/焊盘吸附（支持铜盘全边缘连续吸附，无遮挡高亮框），并可实时调节吸附范围（默认 8px）与圆心范围（默认 14px）"
      ],
      "usage": [
        "点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D），按 D 在测距与测圆间快速切换",
        "测圆模式下：点圆内吸圆（滚轮外扩同心环）、点圆边 3 点定圆、点非圆板面自动切测距；测两同心圆自动算圆环",
        "点击「吸附」下拉菜单可独立开关吸附项并调节吸附范围 / 圆心范围，右键可逐级撤回取点与标注"
      ],
      "changelog": "v1.2.0：新增智能测圆（吸圆+3点合一、非圆自动切测距）、同心圆自动圆环宽、铜盘优先全边缘连续吸附（无高亮框）、下拉可调吸附范围（8px）/圆心范围（14px）、标签智能避让与右键逐级撤回，精简移除画布标尺与复制按钮。",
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
    },
    {
      "id": "erp-date-guard",
      "name": "更好的ERP",
      "shortName": "更好的ERP",
      "version": "2.2.0",
      "category": "ERP 效率",
      "tags": [
        "更好的ERP",
        "订单详情分层",
        "PCB钢网直达",
        "日期防呆",
        "左侧快捷栏"
      ],
      "shortcut": "",
      "author": "SMT DFM Team",
      "updatedAt": "2027-01-01",
      "minCoreVersion": "2.2.6",
      "defaultInstalled": false,
      "description": "全方位优化嘉立创 ERP 操作体验：① 订单详情页按原 ERP 平铺表格风格无痕分层为「功能区（含 PCB/钢网超链接）+ 订单详情区 + 次要数据区（默认折叠）」；② 搜索页日期防呆自动对齐 3 个月并原生融入日历左侧翻窗与一键清除起止时间。",
      "highlights": [
        "1:1 原生 ERP 表格风格三层重构：顶部「功能区」聚合全部查看/下载操作与 PCB/钢网快捷跳转；中部「订单详情区」保持原表灰底白格风格呈现核心工艺参数；底部「次要数据区」默认折叠",
        "通用 DOM 识别引擎：同时兼容 <table>、Element UI <el-row>/<el-col>、el-descriptions 与 Flex/Grid 布局，零侵入代理原页 Vue 点击且零额外网络请求",
        "搜索日期防呆快查：改单边日期超 3 个月自动对齐，点击打开日历时在左侧原生栏提供上/下 3 个月、近 7 天/1 月/3 月及清除起止时间"
      ],
      "usage": [
        "打开 ERP 订单详情页（含提交工厂内嵌详情）自动呈现原生风格三层表格，点右上角「显示原表」可随时切回",
        "在功能区直接点 PCB / 钢网等快捷超链接直达对应位置（点「配置超链接」可自定义链接模板）",
        "在工程列表页点击日期框修改时间时，直接在日历左侧栏使用上/下 3 个月或「清除起止时间」"
      ],
      "changelog": "v2.2.0：彻底修复提交工厂页顶部搜索框与列表表头「SMT订单编号」抢占锚点导致的未命中问题；升级为详情专属锚点多候选遍历、单元格嵌套表回退、同源 iframe 穿透，并在面板增加版本号与一键本地 DOM 诊断（零网络请求）。",
      "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2.5\"></rect><line x1=\"3\" y1=\"9.5\" x2=\"21\" y2=\"9.5\"></line><line x1=\"9\" y1=\"9.5\" x2=\"9\" y2=\"20\"></line><polyline points=\"12.5 14.5 14.3 16.3 17.8 12.8\"></polyline></svg>",
      "pedestal": {
        "preset": "gallery-white",
        "depth": 48,
        "thickness": 38,
        "plaqueText": "BETTER ERP",
        "pattern": "bevel"
      },
      "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/erp-date-guard/index.js",
      "mirrorUrls": [
        "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/erp-date-guard/index.js",
        "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/erp-date-guard/index.js"
      ],
      "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-erp-date-guard"
    }
  ]
}
```
<!-- DFMP_REGISTRY_END -->

</details>
