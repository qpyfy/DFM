[← 返回插件展示墙](Registry)

# 更好的ERP

<p align="center">
  <img src="https://raw.githubusercontent.com/qpyfy/DFM/main/docs/wiki-trophies/erp-date-guard.svg" width="300" alt="更好的ERP" />
</p>

| 属性 | 说明 |
|---|---|
| **插件 ID** | `erp-date-guard` |
| **当前版本** | `v2.1.0` |
| **分类** | ERP 效率 |
| **快捷键** | `无` |
| **最低平台版本** | `Core v2.2.6` |
| **维护者** | SMT DFM Team |
| **更新日期** | 2026-12-31 |
| **标签** | `更好的ERP` `订单详情分层` `PCB钢网直达` `日期防呆` `左侧快捷栏` |

---

## 功能简介

全方位优化嘉立创 ERP 操作体验：① 订单详情页按原 ERP 平铺表格风格无痕分层为「功能区（含 PCB/钢网超链接）+ 订单详情区 + 次要数据区（默认折叠）」；② 搜索页日期防呆自动对齐 3 个月并原生融入日历左侧翻窗与一键清除起止时间。

## 核心特性

- 1:1 原生 ERP 表格风格三层重构：顶部「功能区」聚合全部查看/下载操作与 PCB/钢网快捷跳转；中部「订单详情区」保持原表灰底白格风格呈现核心工艺参数；底部「次要数据区」默认折叠
- 通用 DOM 识别引擎：同时兼容 <table>、Element UI <el-row>/<el-col>、el-descriptions 与 Flex/Grid 布局，零侵入代理原页 Vue 点击且零额外网络请求
- 搜索日期防呆快查：改单边日期超 3 个月自动对齐，点击打开日历时在左侧原生栏提供上/下 3 个月、近 7 天/1 月/3 月及清除起止时间

## 使用方式

1. 打开 ERP 订单详情页（含提交工厂内嵌详情）自动呈现原生风格三层表格，点右上角「显示原表」可随时切回
2. 在功能区直接点 PCB / 钢网等快捷超链接直达对应位置（点「配置超链接」可自定义链接模板）
3. 在工程列表页点击日期框修改时间时，直接在日历左侧栏使用上/下 3 个月或「清除起止时间」

## 最新更新日志

> v2.1.0：升级为通用 DOM 识别引擎（修复提交工厂内嵌非 <table> div 网格详情未触发的问题），并将三层视图重构为与原 ERP 一致的平铺灰底四列表格风格。

## 3D 展台底座配置（`pedestal`）

```json
{
  "preset": "gallery-white",
  "depth": 48,
  "thickness": 38,
  "plaqueText": "BETTER ERP",
  "pattern": "bevel"
}
```

## 安装与单独升级

1. 打开嘉立创内网 ERP 3D 预览页（需已安装主插件平台）。
2. 点击右侧悬浮条打开 **插件市场** → 点击 **「更好的ERP」** 展台进入详情页 → 点击 **立即安装到工作台**。

## 模块源码地址

- `https://raw.githubusercontent.com/qpyfy/DFM/main/src/modules/erp-date-guard/index.js`
