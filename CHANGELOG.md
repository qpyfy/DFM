# 更新日志 (Changelog)

## v2.2.0 (2026-12-24)

### 极简降熵与整体紧凑瘦身
- **第一屏聚焦展台、大幅降低信息熵**：移除市场首屏常驻搜索框、分类药丸、绿色同步状态行、底部信息栏以及展台上的编号/版本/状态标签；首屏仅保留顶部 42px 极简栏（`展墙 / 已装`）与 3D 立体纯白展台（图标 + 名称 + 5px 静默状态点），视觉重心 100% 落在展台本身。
- **次级信息统一收纳至右上角二级菜单（`⋯`）**：搜索与分类筛选按需展开；刷新市场、深浅主题切换、更新源与主程序设置、重置悬浮条位置、GitHub Wiki 外链及版本同步状态全部收纳至二级菜单。
- **插件整体尺寸缩小约 25%–30%**：市场弹窗由 840px 缩至 600px，悬浮工具条按钮由 30px 缩至 26px（静默态更隐形），测距底部条与已保留测量浮卡同步紧凑化。

## v2.1.0 (2026-12-24)

### 建筑画廊展墙美学重设计（ERP 网页市场 + GitHub Wiki 双端同步）
- **去外框、去杂色、真透视**：移除零碎的卡片外边框与蓝/橙杂色按钮，整面展墙采用统一暖白画廊背景与炭黑编辑排版。
- **极简浮雕悬挑展台**：改为轻盈修长的 1 点透视白色立体展台（带顶部受光刃边高光 + 三层柔和黑色壁面投影），雕塑感立牌稳立于展台顶面，下方以画廊铭牌（`01 / CAD RULER` + 名称 + 版本）安静陈列。
- **GitHub Wiki 无缝融入白墙**：重绘无外框 `docs/wiki-trophies/*.svg`，直接以 `<p align="center">` 排布在 Wiki 首页，消除 GitHub 表格灰线，使 3D 白色展台像直接从 Wiki 页面白墙伸出一样自然。

## v2.0.0 (2026-12-24)

### 3D 奖杯展示墙插件市场 + 统一插件 SDK（v1）+ 2 款全新独立插件
- **全新 3D 奖杯展示墙插件市场**：
  - 每个插件以「奖杯陈列」形态展示：下方为从背景墙立体伸出的 3D 长方体底座（真实顶面/正面/左右侧面/墙面投影），上方托举纯手绘矢量 SVG 图标与铭牌名称，支持鼠标跟随微倾交互与浅色/深色展馆墙双主题同步。
  - 鼠标悬停底座即浮现玻璃质感**详情预览面板**（简介、核心特性、标签、安装状态与快捷键），点击底座进入**专属插件详情页**（大型可交互 3D 底座预览、核心特性、使用方式、版本说明、安装/升级/置顶/卸载与 SDK 底座规格）。
- **开放插件自定义 3D 长方体底座接口（`pedestal`）**：
  - 支持在 `registry.json` 与 `definePlugin()` 中声明式配置 `preset`（8 种材质预设）、`topColor` / `frontColor` / `sideColor` / `borderColor` / `accentColor` / `glowColor` / `textColor`、`depth`（伸出深度）、`thickness`（正面厚度）、`plaqueText`（铭牌文字）与 `pattern`（`grid` / `stripes` / `circuit` / `bevel`）。
  - 同时开放运行时 `renderPedestal(faces, ctx)` 钩子，允许已安装插件向底座各面注入自定义 SVG 浮雕或动态指示器。
- **发布统一插件制作接口（DFMPluginSDK v1）**：
  - 核心层提供 `DFMPlatform.definePlugin(spec)` 标准化注册与校验器，并在 `mount(ctx)` 中注入自动资源回收的 `ctx.on`、`ctx.onDispose`、`ctx.ui.getTheme` / `onThemeChange` / `registerShortcut` 与 `ctx.bridge.getComponents` / `setModelsVisible`。
  - 新增完整开发者规范套件：[sdk/dfm-plugin-sdk.d.ts](sdk/dfm-plugin-sdk.d.ts)、[sdk/PLUGIN_DEV_GUIDE.md](sdk/PLUGIN_DEV_GUIDE.md) 与 [sdk/plugin-template.js](sdk/plugin-template.js)。
- **新增 2 款已先在本地 UI 验证通过的独立功能插件**：
  - **仅隐藏插件（`hide-tht` v1.0.0）**：琥珀斜纹 3D 底座，一键仅隐藏 THT / 波峰焊 / 插装插件器件（快捷键 `H`），完整保留 SMT 贴片显示。
  - **BOM C编号快查（`bom-lcsc` v1.0.0）**：翡翠电路 3D 底座，BOM 表格 C 编号单击静默复制、双击直达立创商城对应器件页，零侵入兼容 ERP 虚拟滚动表格。
  - **2D 多次测量标尺（`measure` v1.1.0）**：升级接入 `DFMPluginSDK v1` 与钴蓝网格 3D 底座。

## v1.2.2 (2026-12-23)

### 深度适配 ERP 2D ↔ 3D 切换逻辑（配合 `measure v1.0.3`）
- **根除 2D 测距后切 3D 的 60fps RPC 报错风暴**：ERP 引擎在 3D 模式下调用 `/engine/camera/getBBox` 会直接抛出未捕获的 `!camera.is2D()` 异常。现桥接层结合 RPC 拦截、`canvas-mode-3D` DOM 容器检测、ERP 原生模式按钮与快捷键 `2/3/4/5` 实时感知 3D 状态，进入 3D 后零 `getBBox` 调用、零事件拦截、零卡顿。
- **切 3D 自动暂停与清理，切回 2D 自动无损恢复**：
  - 从 2D 测量（含保留多条标注或开启画布标尺）切换至 3D 时，立即退出取点、还原光标、隐藏 2D 测距条与记录浮卡，并自动关闭 WebGL `openRuler` 防止 3D 渲染花屏/异常。
  - 已测量的多条彩色标注以 PCB 毫米坐标无损保留在内存中（悬浮条保留数量角标），切回 2D / Gerber / 简图时自动还原到精确焊盘位置。
- **修复光标竞态与快捷键隔离**：先等待 ERP 原生测距退出再设置十字准星光标；2D 取点时 `Ctrl+Z` / `Esc` 捕获隔离不误触 ERP 元件撤销，切至 3D 后全部交还 ERP。
- **增强 ERP 原生 2D 按钮匹配**：同时兼容 `title="2D(2)"` 与 `title="2D ( 2 )"`，确保 3D 启测距时走 ERP 原生 `changeMode("2D")` 流程。

## v1.2.1 (2026-12-23)

### UI 状态与主题全量同步
- **全组件深浅主题联动**：修复切换「浅色磨砂 / 深色磨砂」时，仅右侧工具条变色而旁边的测距条、已保留测量浮卡、插件市场弹窗、`Alt+K` 命令面板、右侧面板槽、更新提醒卡片及 Toast 未同步的问题，现全部统一由主题 CSS 变量联动。
- **ERP 原生 2D/3D 按钮状态同步**：在 3D 视图下开启测距时，优先触发 ERP 页面原生的 `.mode-2d` 按钮完成切换，使 ERP 自带 2D/3D 工具栏高亮与内部状态 100% 保持同步。

## v1.2.0 (2026-12-23)

### 低存在感 + 高拓展性 UI 重塑
- **右侧轻磨砂微图标条**：默认贴右侧边缘竖排（宽仅约 40px），平时静默态半透明降噪（`opacity: 0.50`）不抢 3D 板子视线，鼠标悬停或启用工具时瞬间清晰浮现；支持浅色/深色玻璃一键切换。
- **单击折叠隐身 + 拖边自动磁吸**：单击顶部小把手折叠为 34×34px 隐形小圆钮，但快捷键（如 `R`、`Alt+K`）依然随时直达；拖动到左右屏边自动贴边竖排，拖到中间自动横排。
- **面向 10+ 未来插件的拓展设计**：
  - 快捷条最多置顶 4 个常用功能图标（在「已安装功能」中点 `★` 自由置顶），其余自动收纳至 **`⋯` 工具抽屉**，绝不拉长遮屏。
  - 新增 **`Alt + K` 全局快捷命令面板**（类似 Spotlight），打字搜索直达任意功能或设置。
  - 平台内置 **统一右侧互斥面板槽**（`ctx.ui.openSidePanel`），未来接入 DFM 体检、飞针测点、钢网面积比、钻孔表等重型面板时自动互斥切换、零重叠。
- **测距 HUD 同步轻量化**：移至底部居中细条磨砂浮窗，避免遮挡 ERP 顶部栏与板面核心区域；测量记录列表自动半透明降噪。

## v1.1.0 (2026-12-23)

### 架构升级：GitHub Wiki 插件市场 + 主程序与功能彻底解耦
- **新增「🛒 插件市场」**：默认读取部署在 GitHub Wiki（`https://github.com/qpyfy/DFM/wiki`）上的 `Registry.md` 清单（自动降级主仓库 `src/marketplace/registry.json` 与 jsDelivr 镜像），支持关键词搜索、按分类筛选、一键安装 / 卸载 / 启用 / 停用。
- **主插件与功能插件完全独立更新**：
  - 主插件平台只管外壳（悬浮条、引擎桥接、插件市场），不再强制捆绑安装或覆盖具体功能。
  - 每个功能插件（如 `measure` 2D 多次彩色测量）拥有独立版本号与更新日志；单个功能升级时，仅提醒已安装该功能的用户单独升级，未安装用户可在插件市场自由选择。
- **新增 Wiki 市场一键发布脚本**：[publish_wiki.py](publish_wiki.py) 自动生成 `Home.md`、`Registry.md`、`Plugin-<id>.md` 与 `_Sidebar.md`，支持 `python publish_wiki.py --push` 一键同步到 GitHub Wiki。

## v1.0.1 (2026-12-23)

### 重要修复
- **修复 3D 默认视图下点击「测距」无响应卡死的问题**：嘉立创 ERP `MessageBus` 的 `rpcService` 未包裹 `try/catch`，3D 模式下调用 `/engine/camera/getBBox` 抛异常会导致 Promise 永久挂起。现已为所有引擎 RPC 增加安全超时保护，并在已知 3D 模式时优先直接切换至 2D。
- **修复 ERP `iframe` 嵌套页与路由匹配问题**：Chrome/Edge 扩展补全 `"all_frames": true`，并将油猴与扩展匹配范围放宽至 `https://nw.jlcerp.com/*`（仅在检测到 `#smt-engine-canvas` 或 DFM 页面时自动显示悬浮条，其他 ERP 页面保持隐身零干扰）。
- **修复 `rpcCall` 透传参数**：改为完整透传 `...args`，避免截断引擎内部超时与 transferable 参数。

## v1.0.0 (2026-12-23)

### 新增功能
- **SMT DFM ERP 模块化插件平台（首个正式版）**
  - 原页面无感叠加于嘉立创内网 ERP 3D 预览页（`https://nw.jlcerp.com/engineering/smt/smtWeldDFMClient.html*`），直接复用官方 `#smt-engine-canvas` 与 `window._MSG_BUS_`，无需 Python 或本地服务。
  - 提供可拖拽悬浮工具条、插件启用/停用管理面板、模块化扩展接口。
- **2D 多次彩色测量标尺 (`measure` v1.0.0，快捷键 `R`)**
  - 支持连续多次测量并同时在画布上保留所有标注，自动循环分配 10 种高对比度 CAD 颜色（`#1`、`#2`、`#3`… 互不混淆）。
  - 支持水平/垂直正交自动吸附（`Shift` 强锁 `0°/45°/90°`、`Alt` 临时自由角度）、`mm / mil` 实时联动切换、画布原生刻度标尺、3D 自动切 2D。
  - 支持缩放/平移/顶底层翻转实时坐标跟踪、独立测量记录浮卡（悬停高亮、单条复制/删除、一键复制全部、`Ctrl+Z` 撤销、结束取点后保留标注）。
- **GitHub 自动检测更新 + 用户确认提醒**
  - 默认连接 `https://github.com/qpyfy/DFM`（主源 `raw.githubusercontent.com`，自动降级 `cdn.jsdelivr.net` / `fastly.jsdelivr.net` 镜像）。
  - 后台静默检测新版本并在右下角弹窗展示更新日志，由用户自主点击「立即更新 / 稍后再说 / 忽略此版本」。

### 交付物
- 油猴开箱独立版：`tampermonkey/smt-dfm-platform-standalone.user.js`
- 油猴轻壳热更新版：`tampermonkey/smt-dfm-platform-loader.user.js`
- Chrome / Edge 扩展解压包：`dist/smt-dfm-chrome-extension-v1.0.0.zip`（源码目录 `chrome-extension/`）
