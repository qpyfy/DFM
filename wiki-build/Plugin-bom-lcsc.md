[← 返回插件展示墙](Home)

# BOM C编号快查 (`bom-lcsc`)

<p align="left">
  <img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/bom-lcsc.svg" width="320" alt="BOM C编号快查" />
</p>

| 属性 | 说明 |
|---|---|
| **当前版本** | `v1.0.0` |
| **分类** | BOM 效率 |
| **快捷键** | `无` |
| **最低平台版本** | `Core v2.0.0` |
| **维护者** | SMT DFM Team |
| **更新日期** | 2026-12-24 |
| **标签** | `BOM` `C编号` `单击复制` `双击跳立创商城` |

---

## 功能简介

自动识别 BOM 表中的立创商城 C 编号：单击静默复制到剪贴板，双击直接新标签跳转立创商城对应器件详情页。

## 核心特性

- BOM 表格内任意 C 编号单击即复制，带绿色高亮反馈与顶部提示，不误跳网页
- 双击 C 编号直达立创商城对应器件页（so.szlcsc.com）
- 零 DOM 侵入，100% 兼容 ERP 虚拟滚动表格，不破坏原表渲染

## 使用方式

1. 安装后自动生效，点击右侧悬浮条图标可随时开启或暂停增强
2. 在 BOM 表中单击任意 C 编号复制，双击即可打开立创商城器件页面

## 最新更新日志

> v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 虚拟滚动 BOM 表单击复制与双击跳立创商城。

## 3D 展示底座配置（`pedestal`）

```json
{
  "preset": "gallery-white",
  "depth": 46,
  "thickness": 38,
  "plaqueText": "LCSC BOM",
  "pattern": "circuit"
}
```

## 安装与单独升级

1. 打开嘉立创内网 ERP 3D 预览页（需已安装主插件平台）。
2. 点击右侧悬浮条 **「插件市场」** → 在展示墙点击 **「BOM C编号快查」** 底座进入详情页 → 点击 **「立即安装到工作台」**（有新版时可单独升级，不与主程序捆绑）。

## 模块脚本地址

- 主源：`https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/bom-lcsc/index.js`
