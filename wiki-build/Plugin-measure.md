[← 返回插件展示墙](Home)

# 2D 多次测量标尺 (`measure`)

<p align="left">
  <img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/measure.svg" width="320" alt="2D 多次测量标尺" />
</p>

| 属性 | 说明 |
|---|---|
| **当前版本** | `v1.1.0` |
| **分类** | 测量工具 |
| **快捷键** | `R` |
| **最低平台版本** | `Core v2.0.0` |
| **维护者** | SMT DFM Team |
| **更新日期** | 2026-12-24 |
| **标签** | `2D` `多次测量` `多色区分` `正交吸附` `mm/mil` |

---

## 功能简介

在 ERP 2D/Gerber 视图叠加高精度多次测量，支持同时保留多条不同颜色测距线、自动水平/垂直正交吸附、mm/mil 实时切换、画布原生标尺、单条删改与一键复制全部。

## 核心特性

- 支持同时保留多条不同高对比色彩的 2D 测量线，不再覆盖上一次测量
- 自动水平/垂直正交吸附（Shift 锁 0°/45°/90°，Alt 临时自由角度）
- 切至 3D 自动暂停清理并关闭 WebGL 标尺，切回 2D 按 PCB 毫米坐标无损恢复

## 使用方式

1. 点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D）
2. 左键依次点击起点与终点留存标注，继续点击直接测下一条
3. 按 Esc 结束取点但保留彩色标注，悬停列表可高亮并单条复制或删除

## 最新更新日志

> v1.1.0：接入统一 DFMPluginSDK v1 与自定义钴蓝网格 3D 奖杯底座，延续 2D/3D 无损切换体验。

## 3D 展示底座配置（`pedestal`）

```json
{
  "preset": "gallery-white",
  "depth": 52,
  "thickness": 38,
  "plaqueText": "CAD RULER",
  "pattern": "grid"
}
```

## 安装与单独升级

1. 打开嘉立创内网 ERP 3D 预览页（需已安装主插件平台）。
2. 点击右侧悬浮条 **「插件市场」** → 在展示墙点击 **「2D 多次测量标尺」** 底座进入详情页 → 点击 **「立即安装到工作台」**（有新版时可单独升级，不与主程序捆绑）。

## 模块脚本地址

- 主源：`https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/measure/index.js`
