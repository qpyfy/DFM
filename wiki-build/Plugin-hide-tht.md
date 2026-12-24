[← 返回插件展示墙](Home)

# 仅隐藏插件 (`hide-tht`)

<p align="left">
  <img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/hide-tht.svg" width="320" alt="仅隐藏插件" />
</p>

| 属性 | 说明 |
|---|---|
| **当前版本** | `v1.0.0` |
| **分类** | 视图过滤 |
| **快捷键** | `H` |
| **最低平台版本** | `Core v2.0.0` |
| **维护者** | SMT DFM Team |
| **更新日期** | 2026-12-24 |
| **标签** | `仅隐藏插件` `THT` `SMT专注` `快捷键 H` |

---

## 功能简介

一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片器件可见，方便快速专注核查贴片元件极性与布局。

## 核心特性

- 精准识别 THT 波峰焊 / 插装 / 手焊插件，隐藏时绝不影响 SMT 贴片显示
- 支持快捷键 H 一键切换，悬浮条角标实时展示当前隐藏插件数量
- 停用或卸载插件时自动恢复全部被隐藏的插件器件

## 使用方式

1. 点击右侧悬浮条图标或按快捷键 H，一键仅隐藏全部插件器件
2. 再次点击或按 H，立即恢复全部插件显示

## 最新更新日志

> v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 3D/2D 视图一键仅隐藏 THT 插件。

## 3D 展示底座配置（`pedestal`）

```json
{
  "preset": "gallery-white",
  "depth": 48,
  "thickness": 38,
  "plaqueText": "THT FILTER",
  "pattern": "stripes"
}
```

## 安装与单独升级

1. 打开嘉立创内网 ERP 3D 预览页（需已安装主插件平台）。
2. 点击右侧悬浮条 **「插件市场」** → 在展示墙点击 **「仅隐藏插件」** 底座进入详情页 → 点击 **「立即安装到工作台」**（有新版时可单独升级，不与主程序捆绑）。

## 模块脚本地址

- 主源：`https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/hide-tht/index.js`
