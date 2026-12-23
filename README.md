# SMT DFM ERP 模块化增强插件平台

面向嘉立创内网 ERP 3D / 2D 预览页面（`https://nw.jlcerp.com/*`）的**原页面无感叠加插件平台**。  
直接复用官方页面已加载的 WebGL 画布与引擎总线（`window._MSG_BUS_`），**无需安装 Python、无需本地抓包、无需重新登录**，打开 ERP 3D 预览页即可直接使用，并支持从 GitHub 自动检测新版本并提醒更新。

![功能效果预览：2D 多次彩色测量标尺与自动更新提醒](docs/images/04-measure-usage-and-update.png)

---

## 目录
- [一、推荐安装方式对比](#一推荐安装方式对比)
- [二、方式 A：油猴脚本安装教程（详细图文）](#二方式-a油猴脚本安装教程详细图文)
- [三、方式 B：Chrome / Edge 浏览器扩展安装（免油猴）](#三方式-bchrome--edge-浏览器扩展安装免油猴)
- [四、功能使用指南（2D 多次彩色测量）](#四功能使用指南2d-多次彩色测量)
- [五、自动更新提醒机制](#五自动更新提醒机制)
- [六、常见问题排查（FAQ）](#六常见问题排查faq)
- [七、开发者：新增模块与发版流程](#七开发者新增模块与发版流程)

---

## 一、推荐安装方式对比

| 安装方式 | 适合人群 | 优点 | 入口 |
|---|---|---|---|
| **方式 A：油猴脚本（独立开箱版）** ⭐ 推荐 | 绝大多数同事 | 点一下链接直接安装、内置插件市场离线兜底、自动检测更新 | [点此一键安装](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js) |
| **方式 A-2：油猴脚本（轻壳热更新版）** | 网络通畅、希望随更随用 | 仅 6 KB，主程序与市场插件全量自动缓存与热更新 | [点此一键安装](https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-loader.user.js) |
| **方式 B：Chrome / Edge 浏览器扩展** | 不想装油猴的同事 | 解压即用、自带浏览器右上角已装功能管理弹窗 | [下载 v1.1.0 扩展包 (.zip)](https://raw.githubusercontent.com/qpyfy/DFM/main/dist/smt-dfm-chrome-extension-v1.1.0.zip) |
| **📖 在线插件市场目录（GitHub Wiki）** | 浏览全部可选功能 | 查看全部功能介绍、版本号、更新日志与独立文档 | [进入 GitHub Wiki 插件市场](https://github.com/qpyfy/DFM/wiki) |

---

## 二、方式 A：油猴脚本安装教程（详细图文）

### 第 1 步：安装 Tampermonkey（篡改猴）扩展
如果你浏览器里还没有安装油猴，请先在对应扩展商店安装 **Tampermonkey**：
- **Microsoft Edge**：打开 [Edge 加载项商店 - Tampermonkey](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd) 点击「获取」。
- **Google Chrome**：打开 [Chrome 应用商店 - Tampermonkey](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) 点击「添加至 Chrome」。

---

### 第 2 步（必看！否则脚本不生效）：开启「开发人员模式」与「允许用户脚本」

> **⚠️ 新版 Microsoft Edge / Chrome 最容易踩的坑！**  
> 浏览器默认禁止油猴向网页注入脚本。如果不开启下面两个开关，**脚本装完后打开 ERP 页面不会有任何反应、也不会报错！**

1. 在浏览器地址栏输入 `edge://extensions/`（Chrome 输入 `chrome://extensions/`）并回车。
2. 打开 **「开发人员模式」**（Edge 在页面左侧栏，Chrome 在页面右上角）。
3. 找到 **Tampermonkey** 扩展卡片，点击 **「详细信息」**。
4. 往下找到 **「允许用户脚本」(Allow User Scripts)**，把开关打开为蓝色。

![必看步骤：开启开发人员模式与允许用户脚本](docs/images/01-edge-allow-userscripts.png)

---

### 第 3 步：一键安装本插件脚本

1. 在已开启「允许用户脚本」的浏览器中，直接点击下方链接：
   - **独立开箱版（推荐）**：https://raw.githubusercontent.com/qpyfy/DFM/main/tampermonkey/smt-dfm-platform-standalone.user.js
   - **离线备选**：如果公司网络打不开 GitHub 链接，直接把本地文件 `tampermonkey/smt-dfm-platform-standalone.user.js` 拖进浏览器标签页即可。
2. 浏览器会自动弹出油猴安装页，点击绿色 **「安装」** 按钮（如果是升级覆盖，点「重新安装」）。
3. 回到嘉立创 ERP 的 3D 预览页面，按 **`F5` 刷新**（已打开的标签页必须刷新才会注入！）。
4. 看到浏览器右上角油猴图标出现红色数字 **`1`**，且页面左上角出现深色 **「DFM 工具 | 测距 R | 插件」** 悬浮条，即代表安装成功！

> 💡 首次自动检测 GitHub 更新时，油猴可能会弹出一个跨域请求授权页，点击 **「总是允许该域名」** 即可（后续检测更新不会再弹窗打扰）。

![油猴脚本一键安装步骤](docs/images/02-tampermonkey-install.png)

---

## 三、方式 B：Chrome / Edge 浏览器扩展安装（免油猴）

如果你不想装油猴，可以直接安装原生浏览器扩展：

1. 下载并解压扩展包：[smt-dfm-chrome-extension-v1.0.1.zip](https://raw.githubusercontent.com/qpyfy/DFM/main/dist/smt-dfm-chrome-extension-v1.0.1.zip)（解压后会得到包含 `manifest.json` 的文件夹；如果你已克隆仓库，直接选用 `chrome-extension` 目录即可）。
2. 在浏览器地址栏输入 `edge://extensions/`（或 `chrome://extensions/`）回车。
3. 开启 **「开发者模式 / 开发人员模式」** 开关。
4. 点击 **「加载已解压的扩展程序 / 加载解压缩的扩展」**，选中刚刚解压出的文件夹。
5. 确认列表中出现 **「SMT DFM ERP 增强插件平台」** 且右下角开关为蓝色开启状态，回到 ERP 3D 页面按 **`F5` 刷新** 即可使用。

![Chrome 与 Edge 浏览器扩展安装图示](docs/images/03-chrome-extension-install.png)

---

## 四、功能使用指南（2D 多次彩色测量）

当前平台内置首个核心模块 **「2D 多次测量标尺」**（快捷键 `R`）：

| 操作 | 说明 |
|---|---|
| **开启 / 结束取点** | 点击悬浮条 **「测距」** 或按键盘 **`R`**（若当前在 3D 视图会自动切换至 2D） |
| **连续多次测量（不同颜色）** | 左键点起点 → 移动鼠标实时预览 → 再点终点自动留存为 `#1`（橙色）；直接继续点第 3、4 点画出 `#2`（青色）、`#3`（紫色）……内置 10 色高对比度调色板循环区分 |
| **水平 / 垂直自动吸附** | 默认开启；按住 **`Shift`** 强制锁定 `0° / 45° / 90°`，按住 **`Alt`** 临时自由角度 |
| **平移 / 缩放防误触** | 按住鼠标拖动平移（位移 `≥ 5px`）或滚轮缩放绝不会误落点，且所有已留存的彩色标注自动实时跟随坐标 |
| **取消当前未画完的起点** | 右键单击或按一次 **`Esc`**（不会删掉之前已保存的测量线） |
| **保留标注并恢复正常点击** | 按 **`Esc`**（无草稿时）或点「结束取点」：退出取点光标，但**画布上所有彩色测距线继续保留**，你可以正常点选器件查看；随时点「隐藏」或「清空」 |
| **撤销上一条** | 点击工具条 **「撤销」** 或按 **`Ctrl + Z`** |
| **单条管理 & 批量复制** | 左侧「已保留测量」列表支持悬停高亮对应测距线、单条复制 / 删除，顶部栏支持一键 **「复制全部」** 与 **`mm / mil`** 实时切换 |
| **画布刻度标尺** | 点击 **「画布标尺」** 一键开关 2D 视口四周原生刻度尺 |
| **拖动工具条位置** | 按住悬浮条左侧 **「● DFM 工具」** 可拖到屏幕任意位置，刷新后自动记住位置 |

---

## 五、GitHub Wiki 插件市场与独立更新机制

本平台将 **主插件（平台外壳）** 与 **功能插件（具体工具）** 彻底解耦：

- **自由选择功能**：安装主插件后，点击 ERP 页面左上角 **「插件市场」** 即可浏览部署在 [GitHub Wiki](https://github.com/qpyfy/DFM/wiki) 上的全部功能插件，支持按分类筛选与关键词搜索，**想用哪个就点「+ 安装」哪个（1 秒即生效，不用刷新页面）**，不需要的随时点「卸载」。
- **功能独立更新，不与主插件捆绑**：
  - 每次打开 ERP 3D 页面，后台分别轻量化检测 **你已安装的功能插件**（读 Wiki `Registry.md`）和 **主插件核心**（读 `src/manifest.json`）。
  - 某个功能单独发版时，仅提醒已安装该功能的用户 **「单独更新功能」**，不会动主插件也不会强装其他功能；主插件升级时也不会覆盖或重置你已经选好的功能列表。
- **多镜像容错**：默认优先读取 GitHub Wiki (`https://raw.githubusercontent.com/wiki/qpyfy/DFM/Registry.md`)，若访问波动自动降级主仓库 `src/marketplace/registry.json` 与 `jsDelivr` 镜像。

---

## 六、常见问题排查（FAQ）

1. **Q：装完油猴脚本，打开 ERP 3D 页面左上角什么都没出现？**
   - **A1（90% 原因）**：未在 `edge://extensions/` 或 `chrome://extensions/` 的 Tampermonkey **「详细信息」** 中开启 **「允许用户脚本」**（请严格对照上方 [第 2 步图示](#第-2-步必看否则脚本不生效开启开发人员模式与允许用户脚本) 操作）。
   - **A2**：装完脚本/扩展后**没有按 `F5` 刷新**已经打开的 ERP 页面。
   - **A3**：点开油猴管理面板确认脚本开关已启用，且版本 ≥ `1.0.1`。

2. **Q：按 `R` 或点「测距」后，画布自动切到 2D 了，但我想看回 3D 怎么办？**
   - **A**：直接点 ERP 页面自带的「3D」按钮即可。切回 3D 时 2D 测距线会自动隐藏但**数据不会丢失**，再切回 2D / Gerber 时自动恢复显示。

3. **Q：点击「检测更新」提示无法连接 GitHub 怎么办？**
   - **A**：插件已内置自动镜像降级；如果公司内网完全禁用了外网 GitHub 与 jsDelivr，可以在局域网某台机器运行 `python server.py`（默认端口 `18900`），然后在悬浮条 **「插件」** 弹窗中将更新源改为 `http://<该机器IP>:18900` 即可局域网热更新。

---

## 七、开发者：新增模块与发版流程

```text
dfm-plugin-platform/
├── src/
│   ├── manifest.json                   # 平台与模块注册清单（版本号、更新日志）
│   ├── core/
│   │   ├── platform-core.js            # 平台核心：ERPBridge、悬浮条、插件管理与更新提醒
│   │   └── platform-ui.css             # .dfmp-* 隔离样式
│   └── modules/
│       └── measure/index.js            # 2D 多次彩色测量模块
├── tampermonkey/                       # 油猴独立版 & 轻壳热更新版
├── chrome-extension/                   # Chrome / Edge Manifest V3 扩展
├── dist/                               # 构建产出的扩展发布 ZIP 包
├── docs/images/                        # README 图文教程配图
├── build.py                            # 一键构建 + 同步扩展 + 生成 ZIP + 语法校验
└── server.py                           # 可选局域网热更新与一键分发服务器
```

### 发布或单独更新某个功能插件（无需更新主插件！）
1. 修改现有模块 `src/modules/<id>/index.js`，或新建一个独立模块并调用 `window.DFMPlatform.registerModule(...)`。
2. **仅修改** `src/marketplace/registry.json` 中对应插件的 `version`、`changelog`（或新增一条插件记录），**不需要动主插件 `src/manifest.json` 的版本号**！
3. 推送模块源码到主仓库并同步刷新 GitHub Wiki 插件市场：
   ```powershell
   python publish_wiki.py --push
   git add src/modules src/marketplace/registry.json wiki-build
   git commit -m "feat(plugin): release <plugin-id> v1.x.x"
   git push origin main
   ```
4. 已安装该功能的用户下次打开 ERP 页面即会收到该功能的独立升级提醒；未安装用户打开「插件市场」即可看到并按需安装！

> 提示：首次使用 `python publish_wiki.py --push` 前，需在 GitHub 仓库网页端打开 https://github.com/qpyfy/DFM/wiki 点一次 **「Create the first page」→「Save page」** 激活 Wiki Git 仓库，之后即可永久一键自动推送。

### 仅升级主插件平台核心时
1. 修改 `src/core/` 并递增 `src/manifest.json` 中的 `platformVersion` / `core.version`。
2. 运行 `python build.py` 重新打包油猴脚本与 Chrome 扩展，再提交并 `git push origin main --tags`。
