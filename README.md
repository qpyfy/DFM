# SMT DFM ERP 模块化增强插件平台

面向嘉立创内网 ERP 3D / 2D 预览页面（`https://nw.jlcerp.com/*`）的**原页面无感叠加插件平台**。  
直接复用官方页面已加载的 WebGL 画布与引擎总线（`window._MSG_BUS_`），**无需安装 Python、无需本地抓包、无需重新登录**，打开 ERP 3D 预览页即可使用；主平台与各功能插件彻底解耦，内置 **3D 建筑展墙插件市场**，支持按需安装、卸载与独立更新提醒。

![SMT DFM 插件展墙实机界面预览](docs/images/04-marketplace-showcase.png)

---

## 目录
- [一、安装方式对比](#一安装方式对比)
- [二、方式 A：油猴脚本安装教程（真实网页截图）](#二方式-a油猴脚本安装教程真实网页截图)
- [三、方式 B：Chrome / Edge 浏览器扩展安装（免油猴）](#三方式-bchrome--edge-浏览器扩展安装免油猴)
- [四、已上架功能插件一览](#四已上架功能插件一览)
- [五、插件市场与独立更新机制](#五插件市场与独立更新机制)
- [六、常见问题排查（FAQ）](#六常见问题排查faq)
- [七、开发者：统一插件接口（SDK v1）与发版流程](#七开发者统一插件接口sdk-v1与发版流程)

---

## 一、安装方式对比

| 安装方式 | 适合人群 | 优点 | 入口 |
|---|---|---|---|
| **方式 A：油猴脚本（独立开箱版 · 推荐）** | 绝大多数同事 | 点一下链接即可安装、内置离线兜底、自动检测更新 | <a href="https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js" target="_blank" rel="noopener noreferrer">一键安装独立版</a> |
| **方式 A-2：油猴脚本（轻壳热更新版）** | 网络通畅、随更随用 | 仅 6 KB，主程序与市场插件全量自动缓存与热更新 | <a href="https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js" target="_blank" rel="noopener noreferrer">一键安装轻壳版</a> |
| **方式 B：Chrome / Edge 浏览器扩展** | 不想装油猴的同事 | 解压加载即用，自带扩展管理弹窗 | <a href="https://raw.githubusercontent.com/qpyfy/DFM/main/dist/smt-dfm-chrome-extension-v2.2.0.zip" target="_blank" rel="noopener noreferrer">下载 v2.2.0 扩展包 (.zip)</a> |
| **在线插件展示墙（GitHub Wiki）** | 浏览全部可选功能 | 3D 纯白展台浏览全部插件、详情页与独立版本日志 | <a href="https://github.com/qpyfy/DFM/wiki/Registry" target="_blank" rel="noopener noreferrer">进入插件展示墙 (Registry)</a> |

---

## 二、方式 A：油猴脚本安装教程（真实网页截图）

### 第 1 步：安装 Tampermonkey（篡改猴）扩展
如果浏览器尚未安装油猴，请先在对应扩展商店获取 **Tampermonkey（篡改猴）**：
- **Microsoft Edge**：打开 <a href="https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd" target="_blank" rel="noopener noreferrer">Edge 加载项商店 - 篡改猴</a> 点击「获取」。
- **Google Chrome**：打开 <a href="https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo" target="_blank" rel="noopener noreferrer">Chrome 应用商店 - Tampermonkey</a> 点击「添加至 Chrome」。

---

### 第 2 步（必看！否则脚本不生效）：开启「开发人员模式」与「允许用户脚本」

> **新版 Edge / Chrome 最容易漏掉的关键步骤：**  
> 浏览器默认禁止油猴向网页注入脚本。如果不完成下面三步开关设置，**脚本安装后打开 ERP 页面不会有任何界面出现！**

#### 2.1 打开扩展管理页，开启「开发人员模式」
在地址栏输入 `edge://extensions/`（Chrome 输入 `chrome://extensions/`）回车，将左下角 **「开发人员模式」** 开关打开为蓝色：

![第 1 步：在扩展管理页开启开发人员模式](docs/images/01-edge-dev-mode.png)

#### 2.2 在「篡改猴」扩展卡片中点击「详细信息」
找到已安装的 **篡改猴**，点击卡片上的 **「详细信息」** 按钮：

![第 2 步：点击篡改猴的详细信息](docs/images/02-tampermonkey-details.png)

#### 2.3 开启「允许用户脚本」
在篡改猴详情页中向下找到 **「允许用户脚本」**，将右侧开关打开为蓝色：

![第 3 步：开启允许用户脚本开关](docs/images/03-allow-user-scripts.png)

---

### 第 3 步：一键安装本插件脚本

1. 在已完成上述设置的浏览器中，点击下方安装链接：
   - **独立开箱版（推荐）**：<a href="https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js" target="_blank" rel="noopener noreferrer">https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js</a>
   - **离线备选**：若内网无法直连 GitHub，可将仓库内 `tampermonkey/smt-dfm-platform-standalone.user.js` 文件直接拖入浏览器标签页安装。
2. 在弹出的篡改猴确认页点击 **「安装」**（更新覆盖时点击「重新安装」）。
3. 回到嘉立创内网 ERP 3D 预览页，按 **`F5` 刷新**（已打开的页面必须刷新才会生效）。
4. 页面右侧出现半透明微图标悬浮条，点击市场图标即可打开 **插件展墙** 按需安装所需功能（首次检测更新若弹出油猴跨域授权提示，点击 **「总是允许该域名」** 即可）。

---

## 三、方式 B：Chrome / Edge 浏览器扩展安装（免油猴）

如果不想安装油猴，可直接加载原生浏览器扩展：

1. 下载并解压 <a href="https://raw.githubusercontent.com/qpyfy/DFM/main/dist/smt-dfm-chrome-extension-v2.2.0.zip" target="_blank" rel="noopener noreferrer">smt-dfm-chrome-extension-v2.2.0.zip</a>（如已克隆仓库，直接选用 `chrome-extension/` 目录）。
2. 地址栏输入 `edge://extensions/`（或 `chrome://extensions/`）回车，开启 **「开发人员模式」**（参考上方第 2.1 步截图）。
3. 点击页面上方的 **「加载解压缩的扩展」**，选择刚刚解压出的文件夹。
4. 确认 **「SMT DFM ERP 增强插件平台」** 开关为开启状态，回到 ERP 3D 页面按 **`F5` 刷新** 即可。

---

## 四、已上架功能插件一览

所有功能均先在本地 UI 完整实测通过后再独立上架至 <a href="https://github.com/qpyfy/DFM/wiki/Registry" target="_blank" rel="noopener noreferrer">GitHub Wiki 插件展示墙</a>，可在 ERP 页面的「插件市场」自由安装与独立升级：

| 插件 | 版本 | 快捷键 | 核心功能 |
|---|---|---|---|
| **2D 多次测量标尺** | `v1.1.0` | `R` | 支持同时保留多条不同高对比颜色的 2D 测量线、自动水平/垂直正交吸附（`Shift` 锁 0°/45°/90°、`Alt` 自由角度）、`mm/mil` 切换、画布原生标尺、单条复制/删除；切 3D 自动暂停清理，切回 2D 无损恢复 |
| **仅隐藏插件** | `v1.0.0` | `H` | 一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片可见，悬浮条角标实时显示已隐藏插件数 |
| **BOM C编号快查** | `v1.0.0` | 自动生效 | BOM 表格中任意立创 C 编号 **单击静默复制**（带绿色反馈与提示，不误跳网页），**双击直达立创商城对应器件页**；零 DOM 侵入兼容 ERP 虚拟滚动表格 |

### 悬浮工具条快捷操作
- **低存在感静默态**：默认贴右侧竖排半透明静默，鼠标悬停或启用工具时清晰浮现；单击顶部把手可折叠为 30px 极简小圆钮，拖动到左右屏边自动贴边竖排。
- **全局命令面板**：任意时候按 **`Alt + K`** 呼出快捷命令搜索（支持切深/浅磨砂主题、直达功能与插件市场）。

---

## 五、插件市场与独立更新机制

- **主平台与功能彻底解耦**：主插件只负责悬浮条壳体、ERP 引擎桥接、面板槽与市场管理，不强制捆绑功能。
- **独立检测与单独升级**：每次打开 ERP 页面，后台分别轻量化检查已装功能（读 Wiki `Registry.md`）与主平台核心（读 `src/manifest.json`）。单个功能发版时仅提醒已装该功能的用户单独升级，不重置其他配置。
- **多镜像容错**：优先读取 GitHub Wiki (`https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md`)，波动时自动降级主仓库 `registry.json` 与 `jsDelivr` 镜像。

---

## 六、常见问题排查（FAQ）

1. **Q：装完油猴脚本，打开 ERP 3D 页面右侧没有任何悬浮条？**
   - **A1（最常见）**：未开启 Edge/Chrome 的 **「开发人员模式」** 或篡改猴详情里的 **「允许用户脚本」**，请对照上方第 2 步三张实拍截图逐项核对。
   - **A2**：装完脚本/扩展后未按 `F5` 刷新已打开的 ERP 标签页。
2. **Q：在 2D 测距后切回 3D 会不会异常或丢失标注？**
   - **A**：不会。切至 3D 时会自动暂停取点、关闭 WebGL 2D 标尺、隐藏 2D 浮层并停止 2D 坐标查询；已留存的多条彩色标注会保留在内存中，切回 2D / Gerber 时自动还原到精确焊盘位置。
3. **Q：公司内网无法访问 GitHub 如何更新？**
   - **A**：可在局域网任意主机运行 `python server.py`（默认端口 `18900`），并在插件市场的「市场与主程序设置」中填入局域网地址。

---

## 七、开发者：统一插件接口（SDK v1）与发版流程

平台为后续插件开发提供了统一契约与 **3D 展示底座自定义接口（`pedestal`）**：

- <a href="https://github.com/qpyfy/DFM/blob/main/sdk/PLUGIN_DEV_GUIDE.md" target="_blank" rel="noopener noreferrer">插件开发与 3D 底座自定义指南（sdk/PLUGIN_DEV_GUIDE.md）</a>
- <a href="https://github.com/qpyfy/DFM/blob/main/sdk/dfm-plugin-sdk.d.ts" target="_blank" rel="noopener noreferrer">TypeScript 完整接口定义（sdk/dfm-plugin-sdk.d.ts）</a>
- <a href="https://github.com/qpyfy/DFM/blob/main/sdk/plugin-template.js" target="_blank" rel="noopener noreferrer">标准插件起步模板（sdk/plugin-template.js）</a>
- <a href="https://github.com/qpyfy/DFM/blob/main/AGENTS.md" target="_blank" rel="noopener noreferrer">项目开发规范（AGENTS.md）</a>

### 目录结构
```text
dfm-plugin-platform/
├── src/
│   ├── manifest.json                   # 主平台核心清单
│   ├── core/                           # 平台外壳、ERPBridge、建筑展墙市场与 SDK 运行时
│   ├── marketplace/registry.json       # 插件市场注册表（含 SVG 图标与 3D 底座配置）
│   └── modules/                        # 各独立功能插件（measure / hide-tht / bom-lcsc）
├── sdk/                                # 统一插件开发接口文档、.d.ts 类型定义与模板
├── docs/
│   ├── images/                         # README 实拍安装截图
│   └── wiki-trophies/                  # 自动生成的纯白+黑影 3D 展台矢量 SVG
├── tampermonkey/                       # 油猴独立版 & 轻壳版
├── chrome-extension/                   # Chrome / Edge MV3 扩展
├── dist/                               # 构建产出的扩展发布 ZIP 包
├── build.py                            # 一键构建、打包扩展、语法校验与 Wiki 生成
└── publish_wiki.py                     # 生成并同步推送至 GitHub Wiki
```

### 上架新插件或单独更新插件
1. 先在本地 UI 完成开发与验证，再按 `DFMPlatform.definePlugin(spec)` 规范写入 `src/modules/<id>/index.js`（全量手绘 SVG，禁止 Emoji）。
2. 在 `src/marketplace/registry.json` 中登记或递增该插件版本号。
3. 运行 `python build.py` 构建并校验，再执行 `git push origin main` 与 `python publish_wiki.py --push` 同步上线。
