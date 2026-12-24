# SMT DFM ERP 模块化增强插件平台

面向嘉立创内网 ERP 3D / 2D 预览页面（`https://nw.jlcerp.com/*`）的**原页面无感叠加插件平台**。  
直接复用官方页面已加载的 WebGL 画布与引擎总线（`window._MSG_BUS_`），**无需安装 Python、无需本地抓包、无需重新登录**，打开 ERP 3D 预览页即可使用；内置 **3D 建筑展墙插件市场**（<a href="https://github.com/qpyfy/DFM/wiki/Registry" target="_blank" rel="noopener noreferrer">在线展墙</a>），按需安装、卸载与独立升级。

![SMT DFM 插件展墙实机界面预览](docs/images/04-marketplace-showcase.png)

---

## 目录
- [一、油猴脚本安装教程（推荐）](#一油猴脚本安装教程推荐)
- [二、Chrome / Edge 浏览器扩展安装（免油猴）](#二chrome--edge-浏览器扩展安装免油猴)
- [三、常见问题排查（FAQ）](#三常见问题排查faq)
- [四、开发者：统一插件接口（SDK v1）与发版流程](#四开发者统一插件接口sdk-v1与发版流程)

---

## 一、油猴脚本安装教程（推荐）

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
   - **轻壳热更新版（6 KB）**：<a href="https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js" target="_blank" rel="noopener noreferrer">https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js</a>
   - **离线备选**：若内网无法直连 GitHub，可将仓库内 `tampermonkey/smt-dfm-platform-standalone.user.js` 文件直接拖入浏览器标签页安装。
2. 在弹出的篡改猴确认页点击 **「安装」**（更新覆盖时点击「重新安装」）。
3. 回到嘉立创内网 ERP 3D 预览页，按 **`F5` 刷新**（已打开的页面必须刷新才会生效）。
4. 页面右侧出现半透明微图标悬浮条，点击市场图标即可打开 **插件展墙** 按需安装所需功能（首次检测更新若弹出油猴跨域授权提示，点击 **「总是允许该域名」** 即可）。

---

## 二、Chrome / Edge 浏览器扩展安装（免油猴）

如果不想安装油猴，可直接加载原生浏览器扩展：

1. 下载并解压 <a href="https://raw.githubusercontent.com/qpyfy/DFM/main/dist/smt-dfm-chrome-extension-v2.2.3.zip" target="_blank" rel="noopener noreferrer">smt-dfm-chrome-extension-v2.2.3.zip</a>（如已克隆仓库，直接选用 `chrome-extension/` 目录）。
2. 地址栏输入 `edge://extensions/`（或 `chrome://extensions/`）回车，开启 **「开发人员模式」**（参考上方第 2.1 步截图）。
3. 点击页面上方的 **「加载解压缩的扩展」**，选择刚刚解压出的文件夹。
4. 确认 **「SMT DFM ERP 增强插件平台」** 开关为开启状态，回到 ERP 3D 页面按 **`F5` 刷新** 即可。

---

## 三、常见问题排查（FAQ）

1. **Q：装完油猴脚本，打开 ERP 3D 页面右侧没有任何悬浮条？**
   - **A1（最常见）**：未开启 Edge/Chrome 的 **「开发人员模式」** 或篡改猴详情里的 **「允许用户脚本」**，请对照上方第 2 步三张实拍截图逐项核对。
   - **A2**：装完脚本/扩展后未按 `F5` 刷新已打开的 ERP 标签页。
2. **Q：在 2D 测距后切回 3D 会不会异常或丢失标注？**
   - **A**：不会。切至 3D 时会自动暂停取点、关闭 WebGL 2D 标尺、隐藏 2D 浮层并停止 2D 坐标查询；已留存的多条彩色标注会保留在内存中，切回 2D / Gerber 时自动还原到精确焊盘位置。
3. **Q：公司内网无法访问 GitHub 如何更新？**
   - **A**：可在局域网任意主机运行 `python server.py`（默认端口 `18900`），并在插件市场的「更新源与主程序设置」中填入局域网地址。

---

## 四、开发者：统一插件接口（SDK v1）与发版流程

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
├── publish_wiki.py                     # 生成并同步推送至 GitHub Wiki
└── publish_all.py                      # 一键同步提交并推送至 GitHub + 内网双仓库
```

### 上架新插件或单独更新插件
1. 先在本地 UI 完成开发与验证，再按 `DFMPlatform.definePlugin(spec)` 规范写入 `src/modules/<id>/index.js`（全量手绘 SVG，禁止 Emoji）。
2. 在 `src/marketplace/registry.json` 中登记或递增该插件版本号。
3. 运行 `python publish_all.py --build -m "描述" --wiki` 一键构建并同时推送 GitHub、内网仓库与 Wiki。
