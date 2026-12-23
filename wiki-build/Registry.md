# 📡 插件市场注册表 (Registry)

> 本页面由 `publish_wiki.py` 自动维护，供 ERP 网页端 **「🛒 插件市场」** 实时拉取可用插件列表与最新版本信息。  
> 请勿手工破坏下方 `DFMP_REGISTRY_START` / `DFMP_REGISTRY_END` 标记块。

## 当前注册插件一览

| ID | 名称 | 版本 | 分类 | 更新日期 | 脚本地址 |
|---|---|---|---|---|---|
| `measure` | [2D 多次测量标尺](Plugin-measure) | `1.0.3` | 测量工具 | 2026-12-23 | [源码](https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/measure/index.js) |

## 机读清单 (JSON)

<!-- DFMP_REGISTRY_START -->
```json
{
  "registryVersion": "1.0.0",
  "updatedAt": "2026-12-23",
  "name": "SMT DFM ERP 官方插件市场",
  "wikiUrl": "https://github.com/qpyfy/DFM/wiki",
  "repoUrl": "https://github.com/qpyfy/DFM",
  "plugins": [
    {
      "id": "measure",
      "name": "2D 多次测量标尺",
      "shortName": "测距",
      "version": "1.0.3",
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
      "updatedAt": "2026-12-23",
      "minCoreVersion": "1.1.0",
      "defaultInstalled": false,
      "description": "在 ERP 2D/Gerber 视图叠加高精度多次测量，支持同时保留多条不同颜色测距线、自动水平/垂直正交吸附、mm/mil 实时切换、画布原生标尺、单条删改与一键复制全部。",
      "changelog": "v1.0.3：彻底修复 2D 测量后切 3D 的一系列问题——切 3D 自动暂停测距、关闭画布标尺防止 WebGL 异常、隐藏 2D 浮层与停止 60fps getBBox RPC 报错，切回 2D 自动恢复所有彩色标注；隔离测量时 Ctrl+Z 不误触 ERP 撤销。",
      "entryUrl": "https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/measure/index.js",
      "mirrorUrls": [
        "https://cdn.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/measure/index.js",
        "https://fastly.jsdelivr.net/gh/qpyfy/DFM@main/src/modules/measure/index.js"
      ],
      "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-measure"
    }
  ]
}
```
<!-- DFMP_REGISTRY_END -->
