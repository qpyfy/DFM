/* SMT DFM Platform — Static Bundled Modules (Microsoft Edge Add-ons MV3 Compliant) */
(function (g) {
  "use strict";
  g.__DFM_OFFLINE_REGISTRY__ = {"registryVersion": "2.0.0", "updatedAt": "2026-12-31", "name": "SMT DFM ERP 奖杯展示墙插件市场", "wikiUrl": "https://github.com/qpyfy/DFM/wiki", "repoUrl": "https://github.com/qpyfy/DFM", "sdkVersion": "1.0.0", "plugins": [{"id": "measure", "name": "2D 智能测量标尺", "shortName": "测量", "version": "1.2.0", "category": "测量工具", "tags": ["2D", "智能测圆", "同心圆环", "焊盘边缘吸附", "吸附范围可调", "mm/mil"], "shortcut": "R", "author": "SMT DFM Team", "updatedAt": "2026-12-31", "minCoreVersion": "2.2.5", "defaultInstalled": true, "description": "在 ERP 2D/Gerber 视图叠加高精度智能测量：支持多色多次测距、智能测圆（圆内吸圆+滚轮扩环 / 圆边自动 3 点测圆 / 非圆自动切测距）、同心圆自动算圆环宽、焊盘全边缘连续吸附与下拉可调吸附范围/圆心范围，标注智能避让且右键逐级撤回。", "highlights": ["智能测圆合二为一：点圆内自动吸圆并支持滚轮外扩圆环，点圆边自动进入 3 点测圆，点非圆板面自动切换测距起点", "测量两个及以上同心圆时自动计算并绘制圆环单边宽 / 最小环宽 / 偏心距，且全部标注智能避让不重叠", "统一「吸附」下拉菜单：自由开关正交/圆边/焊盘吸附（支持铜盘全边缘连续吸附，无遮挡高亮框），并可实时调节吸附范围（默认 8px）与圆心范围（默认 14px）"], "usage": ["点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D），按 D 在测距与测圆间快速切换", "测圆模式下：点圆内吸圆（滚轮外扩同心环）、点圆边 3 点定圆、点非圆板面自动切测距；测两同心圆自动算圆环", "点击「吸附」下拉菜单可独立开关吸附项并调节吸附范围 / 圆心范围，右键可逐级撤回取点与标注"], "changelog": "v1.2.0：新增智能测圆（吸圆+3点合一、非圆自动切测距）、同心圆自动圆环宽、铜盘优先全边缘连续吸附（无高亮框）、下拉可调吸附范围（8px）/圆心范围（14px）、标签智能避让与右键逐级撤回，精简移除画布标尺与复制按钮。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z\"></path><path d=\"m14.5 12.5 2-2\"></path><path d=\"m11.5 9.5 2-2\"></path><path d=\"m8.5 6.5 2-2\"></path><path d=\"m17.5 15.5 2-2\"></path></svg>", "pedestal": {"preset": "gallery-white", "depth": 52, "thickness": 38, "plaqueText": "CAD RULER", "pattern": "grid"}, "entryUrl": "", "mirrorUrls": [], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-measure"}, {"id": "hide-tht", "name": "仅隐藏插件", "shortName": "藏插件", "version": "1.0.0", "category": "视图过滤", "tags": ["仅隐藏插件", "THT", "SMT专注", "快捷键 H"], "shortcut": "H", "author": "SMT DFM Team", "updatedAt": "2026-12-24", "minCoreVersion": "2.0.0", "defaultInstalled": false, "description": "一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，完整保留 SMT 贴片器件可见，方便快速专注核查贴片元件极性与布局。", "highlights": ["精准识别 THT 波峰焊 / 插装 / 手焊插件，隐藏时绝不影响 SMT 贴片显示", "支持快捷键 H 一键切换，悬浮条角标实时展示当前隐藏插件数量", "停用或卸载插件时自动恢复全部被隐藏的插件器件"], "usage": ["点击右侧悬浮条图标或按快捷键 H，一键仅隐藏全部插件器件", "再次点击或按 H，立即恢复全部插件显示"], "changelog": "v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 3D/2D 视图一键仅隐藏 THT 插件。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"4\" width=\"12\" height=\"9\" rx=\"2\"></rect><line x1=\"9\" y1=\"13\" x2=\"9\" y2=\"20\"></line><line x1=\"15\" y1=\"13\" x2=\"15\" y2=\"20\"></line><line x1=\"3\" y1=\"3\" x2=\"21\" y2=\"21\"></line></svg>", "pedestal": {"preset": "gallery-white", "depth": 48, "thickness": 38, "plaqueText": "THT FILTER", "pattern": "stripes"}, "entryUrl": "", "mirrorUrls": [], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-hide-tht"}, {"id": "bom-lcsc", "name": "BOM C编号快查", "shortName": "C编号", "version": "1.0.0", "category": "BOM 效率", "tags": ["BOM", "C编号", "单击复制", "双击跳立创商城"], "shortcut": "", "author": "SMT DFM Team", "updatedAt": "2026-12-24", "minCoreVersion": "2.0.0", "defaultInstalled": false, "description": "自动识别 BOM 表中的立创商城 C 编号：单击静默复制到剪贴板，双击直接新标签跳转立创商城对应器件详情页。", "highlights": ["BOM 表格内任意 C 编号单击即复制，带绿色高亮反馈与顶部提示，不误跳网页", "双击 C 编号直达立创商城对应器件页（so.szlcsc.com）", "零 DOM 侵入，100% 兼容 ERP 虚拟滚动表格，不破坏原表渲染"], "usage": ["安装后自动生效，点击右侧悬浮条图标可随时开启或暂停增强", "在 BOM 表中单击任意 C 编号复制，双击即可打开立创商城器件页面"], "changelog": "v1.0.0：首发上架！已先在本地 UI 实测通过，支持 ERP 虚拟滚动 BOM 表单击复制与双击跳立创商城。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"14\" height=\"14\" rx=\"2\"></rect><path d=\"M10.5 9.5a2.5 2.5 0 1 0 0 5\"></path><path d=\"M15 9l6-6\"></path><polyline points=\"16 3 21 3 21 8\"></polyline></svg>", "pedestal": {"preset": "gallery-white", "depth": 46, "thickness": 38, "plaqueText": "LCSC BOM", "pattern": "circuit"}, "entryUrl": "", "mirrorUrls": [], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-bom-lcsc"}, {"id": "erp-date-guard", "name": "更好的ERP", "shortName": "更好的ERP", "version": "2.2.0", "category": "ERP 效率", "tags": ["更好的ERP", "订单详情分层", "PCB钢网直达", "日期防呆", "左侧快捷栏"], "shortcut": "", "author": "SMT DFM Team", "updatedAt": "2027-01-01", "minCoreVersion": "2.2.6", "defaultInstalled": false, "description": "全方位优化嘉立创 ERP 操作体验：① 订单详情页按原 ERP 平铺表格风格无痕分层为「功能区（含 PCB/钢网超链接）+ 订单详情区 + 次要数据区（默认折叠）」；② 搜索页日期防呆自动对齐 3 个月并原生融入日历左侧翻窗与一键清除起止时间。", "highlights": ["1:1 原生 ERP 表格风格三层重构：顶部「功能区」聚合全部查看/下载操作与 PCB/钢网快捷跳转；中部「订单详情区」保持原表灰底白格风格呈现核心工艺参数；底部「次要数据区」默认折叠", "通用 DOM 识别引擎：同时兼容 <table>、Element UI <el-row>/<el-col>、el-descriptions 与 Flex/Grid 布局，零侵入代理原页 Vue 点击且零额外网络请求", "搜索日期防呆快查：改单边日期超 3 个月自动对齐，点击打开日历时在左侧原生栏提供上/下 3 个月、近 7 天/1 月/3 月及清除起止时间"], "usage": ["打开 ERP 订单详情页（含提交工厂内嵌详情）自动呈现原生风格三层表格，点右上角「显示原表」可随时切回", "在功能区直接点 PCB / 钢网等快捷超链接直达对应位置（点「配置超链接」可自定义链接模板）", "在工程列表页点击日期框修改时间时，直接在日历左侧栏使用上/下 3 个月或「清除起止时间」"], "changelog": "v2.2.0：彻底修复提交工厂页顶部搜索框与列表表头「SMT订单编号」抢占锚点导致的未命中问题；升级为详情专属锚点多候选遍历、单元格嵌套表回退、同源 iframe 穿透，并在面板增加版本号与一键本地 DOM 诊断（零网络请求）。", "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2.5\"></rect><line x1=\"3\" y1=\"9.5\" x2=\"21\" y2=\"9.5\"></line><line x1=\"9\" y1=\"9.5\" x2=\"9\" y2=\"20\"></line><polyline points=\"12.5 14.5 14.3 16.3 17.8 12.8\"></polyline></svg>", "pedestal": {"preset": "gallery-white", "depth": 48, "thickness": 38, "plaqueText": "BETTER ERP", "pattern": "bevel"}, "entryUrl": "", "mirrorUrls": [], "wikiDocUrl": "https://github.com/qpyfy/DFM/wiki/Plugin-erp-date-guard"}], "sourceMode": "microsoft-edge-store-static"};
  g.__DFM_OFFLINE_PLUGIN_BANK__ = {"measure": "__DFMP_STATIC__:measure", "hide-tht": "__DFMP_STATIC__:hide-tht", "bom-lcsc": "__DFMP_STATIC__:bom-lcsc", "erp-date-guard": "__DFMP_STATIC__:erp-date-guard"};
  const factories = Object.create(null);
  factories["measure"] = function (window) {
/**
 * SMT DFM Platform Module: 2D Smart Measurement Ruler (v1.2.0 · SDK v1)
 * - Multi-color 2D distance measurements + Unified Smart Circle mode (Inside auto-pick + Wheel concentric ring / Edge auto 3-point / Non-circle auto-switch to distance)
 * - Automatic concentric annular ring calculation (wall thickness, min wall, eccentricity) whenever 2+ pinned circles are concentric
 * - Copper-first continuous pad-edge projection snap + adjustable pixel snap range (default 8px) & circle-center range (default 14px), zero pad highlight box
 * - Smart 12-angle x 4-tier label collision avoidance, right-click step-by-step undo, strict ERP 2D <-> 3D handoff safety
 */
(function (global) {
  "use strict";

  const MM_TO_MIL = 1 / 0.0254;
  const GERBER_UNIT_MM = 0.254; // web.json 10-mil units -> mm

  // Hand-drawn inline SVG icons (zero Emoji policy!)
  const M_ICONS = {
    dist: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"></path><path d="m14.5 12.5 2-2"></path><path d="m11.5 9.5 2-2"></path><path d="m8.5 6.5 2-2"></path></svg>`,
    circle: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"></circle><line x1="6" y1="18" x2="18" y2="6"></line><circle cx="12" cy="12" r="1.5" fill="currentColor"></circle></svg>`,
    snap: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line></svg>`,
    chevDown: `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`,
    del: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
  };

  // 10 distinct high-contrast CAD colors for consecutive distance measurements
  const MEASURE_PALETTE = [
    { name: "橙", stroke: "#f97316", soft: "rgba(249,115,22,0.22)", guide: "rgba(249,115,22,0.50)", badgeBg: "#ea580c" },
    { name: "青", stroke: "#06b6d4", soft: "rgba(6,182,212,0.22)",  guide: "rgba(6,182,212,0.50)",  badgeBg: "#0891b2" },
    { name: "紫", stroke: "#a855f7", soft: "rgba(168,85,247,0.22)", guide: "rgba(168,85,247,0.50)", badgeBg: "#9333ea" },
    { name: "绿", stroke: "#10b981", soft: "rgba(16,185,129,0.22)", guide: "rgba(16,185,129,0.50)", badgeBg: "#059669" },
    { name: "粉", stroke: "#ec4899", soft: "rgba(236,72,153,0.22)", guide: "rgba(236,72,153,0.50)", badgeBg: "#db2777" },
    { name: "金", stroke: "#eab308", soft: "rgba(234,179,8,0.22)",  guide: "rgba(234,179,8,0.50)",  badgeBg: "#ca8a04" },
    { name: "蓝", stroke: "#3b82f6", soft: "rgba(59,130,246,0.22)", guide: "rgba(59,130,246,0.50)", badgeBg: "#2563eb" },
    { name: "红", stroke: "#ef4444", soft: "rgba(239,68,68,0.22)",  guide: "rgba(239,68,68,0.50)",  badgeBg: "#dc2626" },
    { name: "柠", stroke: "#84cc16", soft: "rgba(132,204,22,0.22)", guide: "rgba(132,204,22,0.50)", badgeBg: "#65a30d" },
    { name: "靛", stroke: "#6366f1", soft: "rgba(99,102,241,0.22)", guide: "rgba(99,102,241,0.50)", badgeBg: "#4f46e5" }
  ];

  const CIRCLE_PALETTE = ["#06b6d4", "#f97316", "#a855f7", "#10b981", "#ec4899", "#eab308", "#38bdf8"];

  const CIRCLE_LAYER_META = {
    HOLE_NPTH:       { label: "非金属孔", side: "ALL", prio: 10 },
    HOLE_PTH:        { label: "金属孔",   side: "ALL", prio: 9 },
    HOLE:            { label: "钻孔",     side: "ALL", prio: 8 },
    TOP:             { label: "顶层铜盘", side: "T",   prio: 7 },
    BOTTOM:          { label: "底层铜盘", side: "B",   prio: 7 },
    MULTI:           { label: "多层焊盘", side: "ALL", prio: 6 },
    TOP_SOLDER_MASK: { label: "顶层阻焊", side: "T",   prio: 5 },
    BOT_SOLDER_MASK: { label: "底层阻焊", side: "B",   prio: 5 },
    TOP_DFM_PASTE:   { label: "顶层钢网", side: "T",   prio: 4 },
    BOT_DFM_PASTE:   { label: "底层钢网", side: "B",   prio: 4 },
    TOP_PASTE_MASK:  { label: "顶层钢网", side: "T",   prio: 4 },
    BOT_PASTE_MASK:  { label: "底层钢网", side: "B",   prio: 4 },
    OUTLINE:         { label: "板框圆",   side: "ALL", prio: 3 },
    TOP_SILK:        { label: "顶层丝印", side: "T",   prio: 2 },
    BOT_SILK:        { label: "底层丝印", side: "B",   prio: 2 }
  };

  // Copper-first priority so pad edges align 1:1 with visible metallic pads (not oversized solder-mask openings!)
  const PAD_LAYER_META = {
    HOLE_NPTH:       { side: "ALL", prio: 11, isHole: true },
    HOLE_PTH:        { side: "ALL", prio: 11, isHole: true },
    HOLE:            { side: "ALL", prio: 10, isHole: true },
    MULTI:           { side: "ALL", prio: 10, isHole: false },
    TOP:             { side: "T",   prio: 9,  isHole: false },
    BOTTOM:          { side: "B",   prio: 9,  isHole: false },
    TOP_DFM_PASTE:   { side: "T",   prio: 8,  isHole: false },
    BOT_DFM_PASTE:   { side: "B",   prio: 8,  isHole: false },
    TOP_PASTE_MASK:  { side: "T",   prio: 7,  isHole: false },
    BOT_PASTE_MASK:  { side: "B",   prio: 7,  isHole: false },
    TOP_SOLDER_MASK: { side: "T",   prio: 5,  isHole: false },
    BOT_SOLDER_MASK: { side: "B",   prio: 5,  isHole: false }
  };

  // 12 staggered angles for smart collision-avoided badge placement
  const CIRCLE_STAGGER_ANGLES = [
    -Math.PI / 4,
    (3 * Math.PI) / 4,
    Math.PI / 4,
    (-3 * Math.PI) / 4,
    -Math.PI / 6,
    (5 * Math.PI) / 6,
    Math.PI / 6,
    (-5 * Math.PI) / 6,
    -Math.PI / 3,
    (2 * Math.PI) / 3,
    Math.PI / 3,
    (-2 * Math.PI) / 3
  ];

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDiaVal(valMm, unit) {
    if (unit === "mil") return `${(valMm * MM_TO_MIL).toFixed(1)} mil`;
    return `${valMm.toFixed(valMm < 2.0 ? 3 : 2)} mm`;
  }

  function formatCoordData(ptMm, originMm, unit) {
    const mul = unit === "mil" ? MM_TO_MIL : 1;
    const dec = unit === "mil" ? 1 : 2;
    const fmt = (v) => (v * mul).toFixed(dec);
    const fmtSigned = (v) => (v >= 0 ? "+" : "") + (v * mul).toFixed(dec);
    const res = {
      unit,
      xStr: ptMm ? fmt(ptMm.x) : "--",
      yStr: ptMm ? fmt(ptMm.y) : "--",
      hasDelta: false,
      dxStr: "",
      dyStr: "",
      distStr: "",
      angStr: ""
    };
    if (ptMm && originMm) {
      const dx = ptMm.x - originMm.x;
      const dy = ptMm.y - originMm.y;
      const dist = Math.hypot(dx, dy);
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      res.hasDelta = true;
      res.dxStr = fmtSigned(dx);
      res.dyStr = fmtSigned(dy);
      res.distStr = fmt(dist);
      res.angStr = ang.toFixed(1) + "°";
    }
    return res;
  }

  function snapMeasurePointMm(originMm, rawMm, pxPerMm, opts) {
    if (!originMm || !rawMm) return { x: rawMm ? rawMm.x : 0, y: rawMm ? rawMm.y : 0, snap: "none" };
    const { autoSnap = true, shiftKey = false, altKey = false, rangePx = 8 } = opts || {};
    if (altKey || (!autoSnap && !shiftKey)) {
      return { x: rawMm.x, y: rawMm.y, snap: "none" };
    }
    const dx = rawMm.x - originMm.x;
    const dy = rawMm.y - originMm.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1e-4) return { x: rawMm.x, y: rawMm.y, snap: "none" };

    // Shift held: strict 0° / 45° / 90° lock
    if (shiftKey) {
      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      const lockedDeg = Math.round(rawDeg / 45) * 45;
      const mod = ((lockedDeg % 180) + 180) % 180;
      if (mod === 0) return { x: rawMm.x, y: originMm.y, snap: "H" };
      if (mod === 90) return { x: originMm.x, y: rawMm.y, snap: "V" };
      const rad = (lockedDeg * Math.PI) / 180;
      const proj = dx * Math.cos(rad) + dy * Math.sin(rad);
      return {
        x: originMm.x + proj * Math.cos(rad),
        y: originMm.y + proj * Math.sin(rad),
        snap: "D45"
      };
    }

    const scale = Math.max(0.1, Number(pxPerMm) || 10);
    const tolPx = Math.max(4, Math.min(24, Number(rangePx) || 8));
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const degH = (Math.atan2(absDy, absDx) * 180) / Math.PI;
    const degV = (Math.atan2(absDx, absDy) * 180) / Math.PI;
    const perpHPx = absDy * scale;
    const perpVPx = absDx * scale;

    if (absDx >= absDy && (degH <= 5.0 || perpHPx <= tolPx)) {
      return { x: rawMm.x, y: originMm.y, snap: "H" };
    }
    if (absDy > absDx && (degV <= 5.0 || perpVPx <= tolPx)) {
      return { x: originMm.x, y: rawMm.y, snap: "V" };
    }
    return { x: rawMm.x, y: rawMm.y, snap: "none" };
  }

  function pcbMmToScreenPx(xMm, yMm, bbox, rect, xInv) {
    const spanX = bbox.maxX - bbox.minX;
    const spanY = bbox.maxY - bbox.minY;
    const xMil = xMm * MM_TO_MIL;
    const yMil = yMm * MM_TO_MIL;
    const nx = xInv ? (bbox.maxX - xMil) / spanX : (xMil - bbox.minX) / spanX;
    const ny = (bbox.maxY - yMil) / spanY;
    return { x: nx * rect.width, y: ny * rect.height };
  }

  function computeCircumcircleMm(p1, p2, p3) {
    if (!p1 || !p2 || !p3) return null;
    const ax = p2.x - p1.x, ay = p2.y - p1.y;
    const bx = p3.x - p1.x, by = p3.y - p1.y;
    const d = 2 * (ax * by - ay * bx);
    if (Math.abs(d) < 1e-7) return null;
    const a2 = ax * ax + ay * ay;
    const b2 = bx * bx + by * by;
    const ux = (by * a2 - ay * b2) / d;
    const uy = (ax * b2 - bx * a2) / d;
    const r = Math.hypot(ux, uy);
    if (!Number.isFinite(r) || r < 0.01 || r > 500) return null;
    return { cx: p1.x + ux, cy: p1.y + uy, r };
  }

  function computeAnnularRingMetrics(cA, cB) {
    if (!cA || !cB) return null;
    const inner = cA.r <= cB.r ? cA : cB;
    const outer = cA.r <= cB.r ? cB : cA;
    const radialAvg = outer.r - inner.r;
    if (radialAvg <= 0.002) return null;
    const ecc = Math.hypot(outer.cx - inner.cx, outer.cy - inner.cy);
    const minWall = Math.max(0, radialAvg - ecc);
    const maxWall = radialAvg + ecc;
    return {
      inner, outer,
      innerDia: inner.r * 2,
      outerDia: outer.r * 2,
      wallAvg: radialAvg,
      wallMin: minWall,
      wallMax: maxWall,
      ecc
    };
  }

  function computeAutoConcentricRings(circles) {
    if (!Array.isArray(circles) || circles.length < 2) return [];
    const sorted = circles.map((c, idx) => ({ ...c, _origIdx: idx })).sort((a, b) => a.r - b.r);
    const rings = [];
    const usedPairs = new Set();
    for (let i = 0; i < sorted.length; i++) {
      const inner = sorted[i];
      let bestOuter = null;
      for (let j = i + 1; j < sorted.length; j++) {
        const outer = sorted[j];
        const dr = outer.r - inner.r;
        if (dr < 0.012) continue;
        const ecc = Math.hypot(outer.cx - inner.cx, outer.cy - inner.cy);
        if (ecc + inner.r <= outer.r + Math.max(0.08, inner.r * 0.12)) {
          bestOuter = outer;
          break;
        }
      }
      if (bestOuter) {
        const pk = `${inner._origIdx}::${bestOuter._origIdx}`;
        if (!usedPairs.has(pk)) {
          usedPairs.add(pk);
          const metrics = computeAnnularRingMetrics(inner, bestOuter);
          if (metrics) rings.push({ inner, outer: bestOuter, metrics, color: "#10b981" });
        }
      }
    }
    return rings;
  }

  function boxesOverlap(a, b) {
    return !(a.x1 <= b.x0 || a.x0 >= b.x1 || a.y1 <= b.y0 || a.y0 >= b.y1);
  }

  function placeAvoidedBadgeBox(cPx, rPx, boxW, boxH, W, H, placedBoxes, prefOrderIdx) {
    const pad = 4;
    const radialSteps = [12, 34, 58, 84];
    const angCount = CIRCLE_STAGGER_ANGLES.length;
    const pIdx = Number(prefOrderIdx) || 0;

    for (let ri = 0; ri < radialSteps.length; ri++) {
      const extra = radialSteps[ri];
      for (let ai = 0; ai < angCount; ai++) {
        const ang = CIRCLE_STAGGER_ANGLES[(ai + pIdx) % angCount];
        const cosA = Math.cos(ang), sinA = Math.sin(ang);
        const ax = cPx.x + rPx * cosA;
        const ay = cPx.y + rPx * sinA;
        const tipX = cPx.x + (rPx + extra) * cosA;
        const tipY = cPx.y + (rPx + extra) * sinA;
        const lx = cosA >= 0 ? tipX : tipX - boxW;
        const ly = sinA <= 0 ? tipY : tipY + boxH;
        if (lx < 8 || lx + boxW > W - 8 || ly - boxH < 8 || ly > H - 8) continue;
        const cand = { x0: lx - pad, y0: ly - boxH - pad, x1: lx + boxW + pad, y1: ly + pad };
        let hit = false;
        for (let bi = 0; bi < placedBoxes.length; bi++) {
          if (boxesOverlap(cand, placedBoxes[bi])) { hit = true; break; }
        }
        if (!hit) {
          placedBoxes.push(cand);
          return { lx, ly, anchorX: ax, anchorY: ay, attachX: cosA >= 0 ? lx : lx + boxW, attachY: ly - boxH / 2, ang };
        }
      }
    }

    const baseAng = CIRCLE_STAGGER_ANGLES[pIdx % angCount];
    const cosA = Math.cos(baseAng), sinA = Math.sin(baseAng);
    let lx = Math.max(8, Math.min(W - boxW - 8, cPx.x + Math.min(rPx * 0.72 + 12, 140)));
    let ly = Math.max(boxH + 8, Math.min(H - 8, cPx.y - Math.min(rPx * 0.72 + 12, 120)));
    for (let step = 0; step < 12; step++) {
      const tryLy = ly + (step % 2 === 0 ? 1 : -1) * Math.ceil(step / 2) * (boxH + 8);
      if (tryLy - boxH < 8 || tryLy > H - 8) continue;
      const cand = { x0: lx - pad, y0: tryLy - boxH - pad, x1: lx + boxW + pad, y1: tryLy + pad };
      let hit = false;
      for (let bi = 0; bi < placedBoxes.length; bi++) {
        if (boxesOverlap(cand, placedBoxes[bi])) { hit = true; break; }
      }
      if (!hit) { ly = tryLy; break; }
    }
    placedBoxes.push({ x0: lx - pad, y0: ly - boxH - pad, x1: lx + boxW + pad, y1: ly + pad });
    return {
      lx, ly,
      anchorX: cPx.x + rPx * cosA,
      anchorY: cPx.y + rPx * sinA,
      attachX: lx >= cPx.x ? lx : lx + boxW,
      attachY: ly - boxH / 2,
      ang: baseAng
    };
  }

  /* ===== Gerber Circle & Pad Spatial Indexes (from bridge.captured.webText) ===== */
  function buildCircleIndex(webText) {
    if (!webText || typeof webText !== "string") return null;
    const S = GERBER_UNIT_MM;
    const layerNames = {};
    const rawCircles = [];
    const lines = webText.split("\n");
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li].trim();
      if (!line || line[0] !== "[") continue;
      const isLayer = line.startsWith('["LAYER"');
      const isFillCircle = line.startsWith('["FILL"') && line.includes('"CIRCLE"');
      const isPolyArc = line.startsWith('["POLY"') && line.includes('"ARC"');
      if (!isLayer && !isFillCircle && !isPolyArc) continue;
      let arr;
      try { arr = JSON.parse(line); } catch { continue; }
      if (!Array.isArray(arr) || !arr.length) continue;

      if (isLayer && arr.length >= 3) {
        layerNames[arr[1]] = String(arr[2] || "").trim().toUpperCase();
      } else if (isFillCircle && arr.length >= 8 && Array.isArray(arr[7])) {
        const lname = layerNames[arr[4]] || "";
        const meta = CIRCLE_LAYER_META[lname];
        if (!meta) continue;
        const shapes = arr[7];
        for (let si = 0; si < shapes.length; si++) {
          const sh = shapes[si];
          if (!Array.isArray(sh) || sh[0] !== "CIRCLE" || sh.length < 4) continue;
          const cx = Number(sh[1]) * S;
          const cy = Number(sh[2]) * S;
          const r = Math.abs(Number(sh[3])) * S;
          if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(r) || r < 0.03 || r > 200) continue;
          rawCircles.push({ cx, cy, r, layer: lname, label: meta.label, side: meta.side, prio: meta.prio, isArc: false });
        }
      } else if (isPolyArc && arr.length >= 7 && Array.isArray(arr[6])) {
        const lname = layerNames[arr[4]] || "";
        const meta = CIRCLE_LAYER_META[lname];
        if (!meta) continue;
        const pts = arr[6];
        for (let pi = 2; pi < pts.length - 3; pi++) {
          if (pts[pi] !== "ARC") continue;
          const x1 = Number(pts[pi - 2]) * S, y1 = Number(pts[pi - 1]) * S;
          const angDeg = Number(pts[pi + 1]);
          const x2 = Number(pts[pi + 2]) * S, y2 = Number(pts[pi + 3]) * S;
          if (!Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(x2) || !Number.isFinite(y2) || !Number.isFinite(angDeg)) continue;
          const absAng = Math.abs(angDeg);
          if (absAng < 10 || absAng > 359.5) continue;
          const dx = x2 - x1, dy = y2 - y1;
          const chord = Math.hypot(dx, dy);
          if (chord < 0.03) continue;
          const halfRad = (absAng * Math.PI) / 360;
          const sinH = Math.sin(halfRad);
          if (sinH < 1e-4) continue;
          const r = chord / (2 * sinH);
          if (!Number.isFinite(r) || r < 0.04 || r > 200) continue;
          const h = Math.sqrt(Math.max(0, r * r - (chord * chord) / 4));
          const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;
          const nx = -dy / chord, ny = dx / chord;
          const sign = (angDeg > 0 ? 1 : -1) * (absAng <= 180 ? 1 : -1);
          const cx = mx + sign * h * nx;
          const cy = my + sign * h * ny;
          const startAng = Math.atan2(y1 - cy, x1 - cx);
          const sweepRad = (angDeg * Math.PI) / 180;
          rawCircles.push({
            cx, cy, r,
            layer: lname,
            label: meta.label + "(弧)",
            side: meta.side,
            prio: meta.prio - 0.5,
            isArc: true,
            startAng,
            sweepRad
          });
        }
      }
    }

    const dedup = new Map();
    for (let i = 0; i < rawCircles.length; i++) {
      const c = rawCircles[i];
      const key = `${Math.round(c.cx * 40)},${Math.round(c.cy * 40)},${Math.round(c.r * 40)},${c.side}`;
      const prev = dedup.get(key);
      if (!prev || c.prio > prev.prio) dedup.set(key, c);
    }

    const cell = 3.0;
    const grid = new Map();
    const large = [];
    const all = Array.from(dedup.values());
    for (let i = 0; i < all.length; i++) {
      const c = all[i];
      if (c.r > 8.0) {
        large.push(c);
      } else {
        const gx0 = Math.floor((c.cx - c.r) / cell);
        const gx1 = Math.floor((c.cx + c.r) / cell);
        const gy0 = Math.floor((c.cy - c.r) / cell);
        const gy1 = Math.floor((c.cy + c.r) / cell);
        for (let gx = gx0; gx <= gx1; gx++) {
          for (let gy = gy0; gy <= gy1; gy++) {
            const gk = `${gx},${gy}`;
            let bucket = grid.get(gk);
            if (!bucket) { bucket = []; grid.set(gk, bucket); }
            bucket.push(c);
          }
        }
      }
    }
    return { cell, grid, large, count: all.length };
  }

  function queryNearbyCircles(idx, x, y, searchPadMm, side) {
    if (!idx) return [];
    const out = [];
    const seen = new Set();
    const pad = Math.min(8.0, Math.max(0.5, searchPadMm));
    const gx0 = Math.floor((x - pad) / idx.cell);
    const gx1 = Math.floor((x + pad) / idx.cell);
    const gy0 = Math.floor((y - pad) / idx.cell);
    const gy1 = Math.floor((y + pad) / idx.cell);
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gy = gy0; gy <= gy1; gy++) {
        const bucket = idx.grid.get(`${gx},${gy}`);
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const c = bucket[i];
          if (seen.has(c)) continue;
          if (c.side !== "ALL" && c.side !== side) continue;
          seen.add(c);
          out.push(c);
        }
      }
    }
    for (let i = 0; i < idx.large.length; i++) {
      const c = idx.large[i];
      if (c.side !== "ALL" && c.side !== side) continue;
      out.push(c);
    }
    return out;
  }

  function findCircleRingsAtMm(idx, x, y, side, pxPerMm) {
    if (!idx || !idx.count) return [];
    const scale = Math.max(0.2, Number(pxPerMm) || 10);
    const insideTolMm = Math.min(0.32, 9 / scale);
    const edgeTolMm = Math.min(1.5, 14 / scale);
    const cands = queryNearbyCircles(idx, x, y, Math.max(2.0, edgeTolMm + 1.0), side);
    if (!cands.length) return [];

    let base = null;
    let bestScore = Infinity;
    for (let i = 0; i < cands.length; i++) {
      const c = cands[i];
      if (c.isArc && c.layer !== "OUTLINE") continue;
      const d = Math.hypot(x - c.cx, y - c.cy);
      if (d <= c.r + insideTolMm) {
        const sc = c.r * 10 + d;
        if (sc < bestScore) { bestScore = sc; base = c; }
      }
    }
    if (!base) {
      let bestEdgeD = edgeTolMm;
      for (let i = 0; i < cands.length; i++) {
        const c = cands[i];
        const edgeD = Math.abs(Math.hypot(x - c.cx, y - c.cy) - c.r);
        if (edgeD < bestEdgeD) { bestEdgeD = edgeD; base = c; }
      }
    }
    if (!base) return [];

    const rawStack = [];
    const concTol = Math.max(0.18, base.r * 0.18);
    for (let i = 0; i < cands.length; i++) {
      const c = cands[i];
      if (c.isArc && c.layer !== "OUTLINE" && c !== base) continue;
      const cd = Math.hypot(c.cx - base.cx, c.cy - base.cy);
      const isConcentric = cd <= concTol;
      const isEnclosing = (!c.isArc || c.layer === "OUTLINE") && c.r > base.r + 0.015 && (cd + base.r <= c.r + 0.35);
      if (isConcentric || isEnclosing) {
        rawStack.push({ ...c, _cd: cd });
      }
    }
    rawStack.sort((a, b) => (a.r - b.r) || (a._cd - b._cd) || (b.prio - a.prio));

    const stack = [];
    for (let i = 0; i < rawStack.length; i++) {
      const c = rawStack[i];
      const prev = stack.length ? stack[stack.length - 1] : null;
      if (prev && Math.abs(c.r - prev.r) < 0.012 && Math.hypot(c.cx - prev.cx, c.cy - prev.cy) < 0.08) {
        if (c.prio > prev.prio) stack[stack.length - 1] = c;
        continue;
      }
      stack.push(c);
    }
    return stack;
  }

  function snapToCircleEdgeMm(idx, x, y, side, pxPerMm, opts) {
    const { autoSnap = true, altKey = false, rangePx = 8 } = opts || {};
    if (altKey || !autoSnap || !idx || !idx.count) return { x, y, snapped: false, circle: null };
    const scale = Math.max(0.2, Number(pxPerMm) || 10);
    const snapTolMm = Math.min(1.5, Math.max(3, Number(rangePx) || 8) / scale);
    const cands = queryNearbyCircles(idx, x, y, snapTolMm + 1.5, side);

    let best = null;
    let bestDist = snapTolMm;
    for (let i = 0; i < cands.length; i++) {
      const c = cands[i];
      const d = Math.hypot(x - c.cx, y - c.cy);
      if (d < 1e-5) continue;
      const edgeD = Math.abs(d - c.r);
      if (edgeD >= bestDist) continue;
      if (c.isArc && c.layer !== "OUTLINE" && Number.isFinite(c.startAng) && Number.isFinite(c.sweepRad)) {
        const ang = Math.atan2(y - c.cy, x - c.cx);
        let delta = ang - c.startAng;
        const TWO_PI = Math.PI * 2;
        if (c.sweepRad > 0) {
          delta = ((delta % TWO_PI) + TWO_PI) % TWO_PI;
          if (delta > c.sweepRad + 0.12 && delta < TWO_PI - 0.12) continue;
        } else {
          delta = ((delta % TWO_PI) - TWO_PI) % TWO_PI;
          if (delta < c.sweepRad - 0.12 && delta > -TWO_PI + 0.12) continue;
        }
      }
      bestDist = edgeD;
      best = {
        x: c.cx + (c.r * (x - c.cx)) / d,
        y: c.cy + (c.r * (y - c.cy)) / d,
        snapped: true,
        circle: c
      };
    }
    return best || { x, y, snapped: false, circle: null };
  }

  function buildPadIndex(webText) {
    if (!webText || typeof webText !== "string") return null;
    const S = GERBER_UNIT_MM;
    const layerNames = {};
    const rawPads = [];
    const lines = webText.split("\n");
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li].trim();
      if (!line || line[0] !== "[") continue;
      const isLayer = line.startsWith('["LAYER"');
      const isFill = line.startsWith('["FILL"');
      if (!isLayer && !isFill) continue;
      let arr;
      try { arr = JSON.parse(line); } catch { continue; }
      if (!Array.isArray(arr) || !arr.length) continue;

      if (isLayer && arr.length >= 3) {
        layerNames[arr[1]] = String(arr[2] || "").trim().toUpperCase();
      } else if (isFill && arr.length >= 8 && Array.isArray(arr[7])) {
        const lname = layerNames[arr[4]] || "";
        const meta = PAD_LAYER_META[lname];
        if (!meta) continue;
        const shapes = arr[7];
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        let isCircle = false, cr = 0, poly = null;
        for (let si = 0; si < shapes.length; si++) {
          const sh = shapes[si];
          if (!Array.isArray(sh) || !sh.length) continue;
          if (sh[0] === "CIRCLE" && sh.length >= 4) {
            const cx = Number(sh[1]) * S, cy = Number(sh[2]) * S, r = Math.abs(Number(sh[3])) * S;
            if (Number.isFinite(cx) && Number.isFinite(cy) && Number.isFinite(r) && r > 0.02) {
              if (cx - r < x0) x0 = cx - r; if (cx + r > x1) x1 = cx + r;
              if (cy - r < y0) y0 = cy - r; if (cy + r > y1) y1 = cy + r;
              if (shapes.length === 1) { isCircle = true; cr = r; }
            }
          } else {
            const pts = [];
            let hasArc = false;
            for (let pi = 0; pi < sh.length; pi++) {
              if (sh[pi] === "ARC") { hasArc = true; pi++; continue; }
              if (typeof sh[pi] === "number" && typeof sh[pi + 1] === "number") {
                const px = sh[pi] * S, py = sh[pi + 1] * S;
                if (px < x0) x0 = px; if (px > x1) x1 = px;
                if (py < y0) y0 = py; if (py > y1) y1 = py;
                pts.push([px, py]);
                pi++;
              }
            }
            if (si === 0 && !hasArc && pts.length >= 3 && pts.length <= 48) {
              const first = pts[0], last = pts[pts.length - 1];
              if (pts.length > 3 && Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-4) pts.pop();
              if (pts.length >= 3) poly = pts;
            }
          }
        }
        if (!Number.isFinite(x0) || !Number.isFinite(x1)) continue;
        const w = x1 - x0, h = y1 - y0;
        if (w < 0.06 || h < 0.06 || w > 10.0 || h > 10.0 || (w * h) > 45.0) continue;
        if ((lname === "TOP" || lname === "BOTTOM") && Math.max(w, h) > 3.0 && Math.max(w / h, h / w) > 8.5) continue;
        rawPads.push({
          x0, y0, x1, y1,
          cx: (x0 + x1) * 0.5, cy: (y0 + y1) * 0.5,
          w, h, isCircle, r: cr, poly,
          isHole: !!meta.isHole,
          side: meta.side, prio: meta.prio
        });
      }
    }

    const dedup = new Map();
    for (let i = 0; i < rawPads.length; i++) {
      const p = rawPads[i];
      const k = `${Math.round(p.cx * 20)},${Math.round(p.cy * 20)},${p.side},${p.isHole ? "H" : "P"}`;
      const prev = dedup.get(k);
      if (!prev || p.prio > prev.prio) dedup.set(k, p);
    }

    const cell = 2.0;
    const grid = new Map();
    let count = 0;
    for (const p of dedup.values()) {
      count++;
      const gx0 = Math.floor(p.x0 / cell), gx1 = Math.floor(p.x1 / cell);
      const gy0 = Math.floor(p.y0 / cell), gy1 = Math.floor(p.y1 / cell);
      for (let gx = gx0; gx <= gx1; gx++) {
        for (let gy = gy0; gy <= gy1; gy++) {
          const gk = `${gx},${gy}`;
          let b = grid.get(gk);
          if (!b) { b = []; grid.set(gk, b); }
          b.push(p);
        }
      }
    }
    return { cell, grid, count };
  }

  function snapToPadMm(idx, x, y, side, pxPerMm, opts) {
    const o = opts || {};
    const enabled = o.enabled !== undefined ? o.enabled : true;
    if (!enabled || o.altKey || !idx || !idx.count) return null;
    const scale = Math.max(0.2, Number(pxPerMm) || 10);
    const rPxCfg = Math.max(3, Math.min(24, Number(o.rangePx) || 8));
    const cPxCfg = Math.max(4, Math.min(36, Number(o.centerPx) || 14));
    const edgeTolMm = Math.min(1.4, rPxCfg / scale);
    const centerTolMm = Math.min(2.0, cPxCfg / scale);
    const cornerTolMm = Math.min(0.22, Math.max(3, rPxCfg * 0.5) / scale);
    const orthoTolMm = Math.min(0.35, rPxCfg / scale);
    const originMm = o.originMm || null;
    const useOrtho = !!o.snapOrtho;

    const padSearch = Math.max(edgeTolMm, centerTolMm) + 1.0;
    const gx0 = Math.floor((x - padSearch) / idx.cell), gx1 = Math.floor((x + padSearch) / idx.cell);
    const gy0 = Math.floor((y - padSearch) / idx.cell), gy1 = Math.floor((y + padSearch) / idx.cell);
    const seen = new Set();

    let best = null;
    let bestScore = Infinity;
    const consider = (px, py, kind, pad, rawDist, score) => {
      if (score < bestScore) {
        bestScore = score;
        best = { x: px, y: py, kind, pad, dist: rawDist };
      }
    };

    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gy = gy0; gy <= gy1; gy++) {
        const bucket = idx.grid.get(`${gx},${gy}`);
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const p = bucket[i];
          if (seen.has(p)) continue;
          seen.add(p);
          if (p.side !== "ALL" && p.side !== side) continue;
          const cExtra = p.isCircle ? Math.max(edgeTolMm, centerTolMm) : edgeTolMm;
          if (x < p.x0 - cExtra || x > p.x1 + cExtra || y < p.y0 - cExtra || y > p.y1 + cExtra) continue;

          if (p.isCircle && p.r > 0) {
            const dx = x - p.cx, dy = y - p.cy;
            const d = Math.hypot(dx, dy);
            if (d <= centerTolMm) {
              const cScore = d * 0.45 - (p.isHole ? 0.025 : 0.015);
              consider(p.cx, p.cy, p.isHole ? "圆心" : "圆盘中心", p, d, cScore);
            }
            const edgeD = Math.abs(d - p.r);
            if (edgeD <= edgeTolMm && d > 1e-5) {
              const ex = p.cx + (p.r * dx) / d;
              const ey = p.cy + (p.r * dy) / d;
              consider(ex, ey, p.isHole ? "孔边缘" : "焊盘边缘", p, edgeD, edgeD);
            }
            continue;
          }

          const verts = (p.poly && p.poly.length >= 3)
            ? p.poly
            : [[p.x0, p.y0], [p.x1, p.y0], [p.x1, p.y1], [p.x0, p.y1]];

          let bestEdge = null;
          for (let vi = 0; vi < verts.length; vi++) {
            const a = verts[vi];
            const b = verts[(vi + 1) % verts.length];
            const abx = b[0] - a[0], aby = b[1] - a[1];
            const lenSq = abx * abx + aby * aby;
            if (lenSq < 1e-10) continue;
            let t = ((x - a[0]) * abx + (y - a[1]) * aby) / lenSq;
            t = Math.max(0, Math.min(1, t));
            let ex = a[0] + t * abx;
            let ey = a[1] + t * aby;

            if (originMm && useOrtho) {
              if (Math.abs(abx) < 1e-3 && originMm.y >= Math.min(a[1], b[1]) - 1e-4 && originMm.y <= Math.max(a[1], b[1]) + 1e-4 && Math.abs(y - originMm.y) <= orthoTolMm) {
                ey = originMm.y;
              } else if (Math.abs(aby) < 1e-3 && originMm.x >= Math.min(a[0], b[0]) - 1e-4 && originMm.x <= Math.max(a[0], b[0]) + 1e-4 && Math.abs(x - originMm.x) <= orthoTolMm) {
                ex = originMm.x;
              }
            }

            const ed = Math.hypot(x - ex, y - ey);
            if (ed <= edgeTolMm && (!bestEdge || ed < bestEdge.d)) {
              bestEdge = { x: ex, y: ey, d: ed, a, b };
            }
          }

          if (bestEdge) {
            const dA = Math.hypot(x - bestEdge.a[0], y - bestEdge.a[1]);
            const dB = Math.hypot(x - bestEdge.b[0], y - bestEdge.b[1]);
            const midX = (bestEdge.a[0] + bestEdge.b[0]) * 0.5;
            const midY = (bestEdge.a[1] + bestEdge.b[1]) * 0.5;
            const dM = Math.hypot(x - midX, y - midY);
            const segLen = Math.hypot(bestEdge.b[0] - bestEdge.a[0], bestEdge.b[1] - bestEdge.a[1]);
            const isTrueCorner = segLen >= 0.14;

            if (isTrueCorner && dA <= cornerTolMm && dA <= dB) {
              consider(bestEdge.a[0], bestEdge.a[1], "焊盘角点", p, dA, bestEdge.d - 0.005);
            } else if (isTrueCorner && dB <= cornerTolMm) {
              consider(bestEdge.b[0], bestEdge.b[1], "焊盘角点", p, dB, bestEdge.d - 0.005);
            } else if (segLen > cornerTolMm * 2.6 && dM <= cornerTolMm * 0.7) {
              consider(midX, midY, "焊盘中点", p, dM, bestEdge.d - 0.002);
            } else {
              consider(bestEdge.x, bestEdge.y, "焊盘边缘", p, bestEdge.d, bestEdge.d);
            }
          }

          const dc = Math.hypot(x - p.cx, y - p.cy);
          if (dc <= edgeTolMm) {
            consider(p.cx, p.cy, "焊盘中心", p, dc, dc - Math.min(0.06, 2.5 / scale));
          }
        }
      }
    }
    return best;
  }

  const measureModuleDef = {
    apiVersion: 1,
    id: "measure",
    name: "2D 智能测量标尺",
    shortName: "测量",
    version: "1.2.0",
    category: "测量工具",
    author: "SMT DFM Team",
    shortcut: "R",
    defaultEnabled: true,
    description: "支持多色多次测距、智能测圆（圆内吸圆+滚轮扩环 / 圆边 3 点定圆 / 非圆自动切测距）、同心圆自动算圆环、铜盘全边缘连续吸附与下拉可调吸附范围/圆心范围。",
    highlights: [
      "智能测圆合二为一：点圆内自动吸圆并支持滚轮外扩圆环，点圆边自动进入 3 点测圆，点非圆板面自动切换测距起点",
      "测量两个及以上同心圆时自动计算并绘制圆环单边宽 / 最小环宽 / 偏心距，且全部标注智能避让不重叠",
      "统一「吸附」下拉菜单：自由开关正交/圆边/焊盘吸附（支持铜盘全边缘连续吸附，无遮挡高亮框），并可实时调节吸附范围（默认 8px）与圆心范围（默认 14px）"
    ],
    usage: [
      "1. 点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D），按 D 切换测距/测圆",
      "2. 测圆模式：点圆内吸圆（滚轮扩环）、点圆边 3 点定圆、点非圆板面自动切测距；测两同心圆自动算圆环",
      "3. 点击「吸附」下拉菜单可开关吸附并调节吸附范围 / 圆心范围，右键可逐级撤回取点与标注"
    ],
    tags: ["2D", "智能测圆", "同心圆环", "焊盘边缘吸附", "吸附范围可调", "mm/mil"],
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"></path><path d="m14.5 12.5 2-2"></path><path d="m11.5 9.5 2-2"></path><path d="m8.5 6.5 2-2"></path><path d="m17.5 15.5 2-2"></path></svg>`,
    pedestal: {
      preset: "gallery-white",
      depth: 52,
      thickness: 38,
      plaqueText: "CAD RULER",
      pattern: "grid"
    },

    mount(ctx) {
      const { bridge, bus, ui, storage } = ctx;

      // Persistent preferences (synced with local UI defaults!)
      let coordUnit = storage.get("unit", "mm") === "mil" ? "mil" : "mm";
      let snapOrtho = storage.get("snapOrtho", storage.get("autoSnap", true)) !== false;
      let snapCircleEdge = storage.get("snapCircleEdge", true) !== false;
      let snapPad = storage.get("snapPad", true) !== false;
      let snapRangePx = Math.max(3, Math.min(24, Math.round(Number(storage.get("snapRangePx", 8)) || 8)));
      let snapCircleCenterPx = Math.max(4, Math.min(36, Math.round(Number(storage.get("snapCircleCenterPx", 14)) || 14)));

      // Tool mode & measurement collections
      let toolMode = "dist";           // "dist" | "circle"
      let pickingActive = false;       // True when click-to-measure crosshair mode is ON
      let annotationsVisible = true;   // Saved annotations remain visible after exiting picking mode
      let measurements = [];           // [{ id, seq, colorIdx, start: {x,y,label?}, end: {x,y,snap,padKind?}, order }]
      let pinnedCircles = [];          // [{ id, seq, cx, cy, r, color, mode, label, pts, order }]
      let nextSeq = 1;
      let nextOrder = 1;
      let draftStartMm = null;         // { x, y, label } while waiting for 2nd click in dist mode
      let hoverHighlightId = null;
      let listCollapsed = false;

      // Smart circle & pad snap transient state
      let circleIndexCache = { textRef: null, data: null };
      let padIndexCache = { textRef: null, data: null };
      let hoverCircleStack = [];
      let hoverCircleIdx = 0;
      let hoverCircleAnchor = null;
      let circleHoverIntent = "none";  // "inside" | "edge" | "3pt" | "none"
      let circle3Pts = [];
      let lastCircleEdgeSnap = null;
      let lastPadSnap = null;

      let shiftDown = false;
      let altDown = false;
      let cachedCamBBox = null;
      let lastXInverted = false;
      let isIn3DView = Boolean(bridge.is2DHint === false || (typeof bridge.isErpDomIn3D === "function" && bridge.isErpDomIn3D()));
      let renderRaf = 0;
      let bboxRaf = 0;
      let drawSeq = 0;
      let modeSettleTimers = [];
      let pointerDownPos = null;
      let rightDownPos = null;
      let boundCanvas = null;
      let resizeObserver = null;

      function getCircleIndex() {
        const txt = bridge.captured && typeof bridge.captured.webText === "string" ? bridge.captured.webText : null;
        if (!txt) return null;
        if (circleIndexCache.textRef === txt && circleIndexCache.data) return circleIndexCache.data;
        const data = buildCircleIndex(txt);
        circleIndexCache = { textRef: txt, data };
        return data;
      }

      function getPadIndex() {
        const txt = bridge.captured && typeof bridge.captured.webText === "string" ? bridge.captured.webText : null;
        if (!txt) return null;
        if (padIndexCache.textRef === txt && padIndexCache.data) return padIndexCache.data;
        const data = buildPadIndex(txt);
        padIndexCache = { textRef: txt, data };
        return data;
      }

      function isCurrently3D() {
        return Boolean(
          isIn3DView ||
          bridge.is2DHint === false ||
          (typeof bridge.isErpDomIn3D === "function" && bridge.isErpDomIn3D())
        );
      }

      function clearModeSettleTimers() {
        for (const t of modeSettleTimers) clearTimeout(t);
        modeSettleTimers = [];
      }

      function getNextPalette() {
        return MEASURE_PALETTE[(nextSeq - 1) % MEASURE_PALETTE.length];
      }

      function getPaletteByIdx(idx) {
        return MEASURE_PALETTE[((idx % MEASURE_PALETTE.length) + MEASURE_PALETTE.length) % MEASURE_PALETTE.length];
      }

      function totalSavedCount() {
        return measurements.length + pinnedCircles.length;
      }

      /* ===== DOM Creation (100% --dfmp-* themed, zero Emoji, pure SVG) ===== */
      const svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svgEl.setAttribute("class", "dfmp-measure-svg");
      ui.root.appendChild(svgEl);

      const hudEl = document.createElement("div");
      hudEl.className = "dfmp-measure-hud";
      hudEl.innerHTML = `
        <div class="dfmp-m-mode-seg" role="group" aria-label="测量模式">
          <button class="dfmp-m-mode-btn mode-on" id="dfmp-m-mode-dist" title="两点测距（支持正交与焊盘边缘吸附，快捷键 D 切换）">${M_ICONS.dist}<span>测距</span></button>
          <button class="dfmp-m-mode-btn" id="dfmp-m-mode-circle" title="智能测圆：点圆内吸圆(滚轮扩环)、点圆边 3 点定圆、点非圆自动切测距，测两同心圆自动算圆环 (D)">${M_ICONS.circle}<span>测圆</span></button>
        </div>
        <span class="dfmp-m-swatch" id="dfmp-m-next-swatch"></span>
        <span class="dfmp-m-readout" id="dfmp-m-readout">点击板面定起点</span>
        <span class="dfmp-m-snap" id="dfmp-m-snap"></span>
        <button class="dfmp-m-btn" id="dfmp-m-unit" title="切换单位 (mm / mil)">mm</button>
        <div class="dfmp-m-snap-wrap" id="dfmp-m-snap-wrap">
          <button class="dfmp-m-btn active" id="dfmp-m-snap-btn" title="展开吸附开关与吸附范围设置">${M_ICONS.snap}<span id="dfmp-m-snap-lbl">吸附 (3)</span>${M_ICONS.chevDown}</button>
          <div class="dfmp-m-snap-menu" id="dfmp-m-snap-menu">
            <label class="dfmp-m-snap-item" title="测距时自动吸附水平 0° / 垂直 90°（Shift 锁 45°）">
              <span class="dfmp-m-snap-item-l"><input type="checkbox" id="dfmp-chk-ortho" checked /><span>正交吸附</span></span>
              <span class="dfmp-m-snap-item-sub">0°/90°</span>
            </label>
            <label class="dfmp-m-snap-item" title="测圆时靠近圆/圆弧边缘自动磁吸圆周并触发 3 点测圆">
              <span class="dfmp-m-snap-item-l"><input type="checkbox" id="dfmp-chk-circle" checked /><span>圆边吸附</span></span>
              <span class="dfmp-m-snap-item-sub">3点定圆</span>
            </label>
            <label class="dfmp-m-snap-item" title="沿焊盘任意边缘连续吸附，同时支持角点、中点与圆心吸附（无高亮框）">
              <span class="dfmp-m-snap-item-l"><input type="checkbox" id="dfmp-chk-pad" checked /><span>焊盘吸附</span></span>
              <span class="dfmp-m-snap-item-sub">边缘/角/圆心</span>
            </label>
            <div class="dfmp-m-snap-divider"></div>
            <div class="dfmp-m-snap-slider-row" title="调节焊盘边缘、角点、圆边及正交的屏幕吸附半径（像素）">
              <div class="dfmp-m-snap-slider-head">
                <span>吸附范围</span>
                <span class="dfmp-m-snap-slider-val" id="dfmp-snap-range-val">8 px</span>
              </div>
              <input type="range" id="dfmp-rng-snap-range" min="3" max="24" step="1" value="8" />
            </div>
            <div class="dfmp-m-snap-slider-row" title="调节圆心 / 圆盘中心的屏幕捕获半径（像素）">
              <div class="dfmp-m-snap-slider-head">
                <span>圆心范围</span>
                <span class="dfmp-m-snap-slider-val" id="dfmp-snap-center-val">14 px</span>
              </div>
              <input type="range" id="dfmp-rng-snap-center" min="4" max="36" step="1" value="14" />
            </div>
          </div>
        </div>
        <button class="dfmp-m-btn" id="dfmp-m-undo" title="撤销当前取点或撤回上一条标注 (右键 / Ctrl+Z)">撤回</button>
        <button class="dfmp-m-btn danger" id="dfmp-m-clear" title="清空全部测量标注">清空</button>
        <button class="dfmp-m-btn" id="dfmp-m-exit" title="停止取点但保留画布标注 (Esc)">结束取点</button>
      `;
      ui.root.appendChild(hudEl);

      const listCardEl = document.createElement("div");
      listCardEl.className = "dfmp-measure-list-card";
      listCardEl.innerHTML = `
        <div class="dfmp-ml-head">
          <span id="dfmp-ml-title">已保留测量 (0)</span>
          <div class="dfmp-ml-head-actions">
            <button class="dfmp-m-btn" id="dfmp-ml-toggle-vis" style="height:21px;padding:0 6px;font-size:11px;" title="显示或隐藏画布上的测量标注">隐藏</button>
            <button class="dfmp-m-btn" id="dfmp-ml-collapse" style="height:21px;padding:0 6px;font-size:11px;" title="折叠/展开记录列表">收起</button>
            <button class="dfmp-m-btn danger" id="dfmp-ml-clear-all" style="height:21px;padding:0 6px;font-size:11px;" title="清空全部测量记录">清空</button>
          </div>
        </div>
        <div class="dfmp-ml-body" id="dfmp-ml-body"></div>
      `;
      ui.root.appendChild(listCardEl);

      const btnModeDist = hudEl.querySelector("#dfmp-m-mode-dist");
      const btnModeCircle = hudEl.querySelector("#dfmp-m-mode-circle");
      const swatchEl = hudEl.querySelector("#dfmp-m-next-swatch");
      const readoutEl = hudEl.querySelector("#dfmp-m-readout");
      const snapBadgeEl = hudEl.querySelector("#dfmp-m-snap");
      const btnUnit = hudEl.querySelector("#dfmp-m-unit");
      const snapWrap = hudEl.querySelector("#dfmp-m-snap-wrap");
      const btnSnap = hudEl.querySelector("#dfmp-m-snap-btn");
      const snapBtnLbl = hudEl.querySelector("#dfmp-m-snap-lbl");
      const snapMenu = hudEl.querySelector("#dfmp-m-snap-menu");
      const chkOrtho = hudEl.querySelector("#dfmp-chk-ortho");
      const chkCircle = hudEl.querySelector("#dfmp-chk-circle");
      const chkPad = hudEl.querySelector("#dfmp-chk-pad");
      const rngSnapRange = hudEl.querySelector("#dfmp-rng-snap-range");
      const snapRangeVal = hudEl.querySelector("#dfmp-snap-range-val");
      const rngSnapCenter = hudEl.querySelector("#dfmp-rng-snap-center");
      const snapCenterVal = hudEl.querySelector("#dfmp-snap-center-val");
      const btnUndo = hudEl.querySelector("#dfmp-m-undo");
      const btnClear = hudEl.querySelector("#dfmp-m-clear");
      const btnExit = hudEl.querySelector("#dfmp-m-exit");

      const mlTitleEl = listCardEl.querySelector("#dfmp-ml-title");
      const mlBodyEl = listCardEl.querySelector("#dfmp-ml-body");
      const btnMlVis = listCardEl.querySelector("#dfmp-ml-toggle-vis");
      const btnMlCollapse = listCardEl.querySelector("#dfmp-ml-collapse");
      const btnMlClearAll = listCardEl.querySelector("#dfmp-ml-clear-all");

      function syncSnapDropdownUi() {
        chkOrtho.checked = snapOrtho;
        chkCircle.checked = snapCircleEdge;
        chkPad.checked = snapPad;
        rngSnapRange.value = String(snapRangePx);
        snapRangeVal.textContent = `${snapRangePx} px`;
        rngSnapCenter.value = String(snapCircleCenterPx);
        snapCenterVal.textContent = `${snapCircleCenterPx} px`;
        const cnt = (snapOrtho ? 1 : 0) + (snapCircleEdge ? 1 : 0) + (snapPad ? 1 : 0);
        btnSnap.classList.toggle("active", cnt > 0);
        snapBtnLbl.textContent = cnt > 0 ? `吸附 (${cnt})` : "吸附 (关)";
      }

      function syncModeButtons() {
        btnModeDist.classList.toggle("mode-on", toolMode === "dist");
        btnModeCircle.classList.toggle("mode-on", toolMode === "circle");
        swatchEl.style.display = toolMode === "dist" ? "inline-block" : "none";
        syncSnapDropdownUi();
      }

      function setToolMode(mode, silent) {
        if (mode !== "dist" && mode !== "circle") return;
        toolMode = mode;
        circle3Pts = [];
        hoverCircleStack = [];
        hoverCircleIdx = 0;
        hoverCircleAnchor = null;
        circleHoverIntent = "none";
        lastCircleEdgeSnap = null;
        if (mode !== "dist") {
          draftStartMm = null;
        }
        syncModeButtons();
        if (pickingActive && !isCurrently3D()) {
          scheduleDraw(false);
          if (!silent) {
            ui.toast(
              mode === "circle"
                ? "智能测圆：点圆内吸圆(滚轮扩环) · 点圆边 3 点测圆 · 点非圆自动切测距"
                : "两点测距：支持焊盘边缘与正交吸附，右键可逐级撤回"
            );
          }
        }
      }

      /* ===== Canvas Alignment & Coordinate Helpers ===== */
      function syncSvgRect() {
        const canvas = bridge.getCanvas();
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        svgEl.style.left = rect.left + "px";
        svgEl.style.top = rect.top + "px";
        svgEl.style.width = rect.width + "px";
        svgEl.style.height = rect.height + "px";
        svgEl.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
        return rect;
      }

      function getPxPerMm(rect) {
        if (!cachedCamBBox || !rect || rect.width <= 0) return 10;
        const spanMm = Math.abs(cachedCamBBox.maxX - cachedCamBBox.minX) * 0.0254;
        return spanMm > 0.01 ? rect.width / spanMm : 10;
      }

      function shouldRenderOverlay() {
        if (isCurrently3D()) return false;
        if (pickingActive) return true;
        return annotationsVisible && totalSavedCount() > 0;
      }

      function updateDockBadge() {
        ui.setButtonActive(pickingActive);
        const cnt = totalSavedCount();
        ui.setButtonBadge(cnt > 0 ? cnt : 0);
      }

      function collectObstacleBoxes(canvasRect) {
        const boxes = [];
        const addEl = (el, pad) => {
          if (!el) return;
          const st = getComputedStyle(el);
          if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return;
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return;
          const p = pad || 6;
          boxes.push({
            x0: r.left - canvasRect.left - p,
            y0: r.top - canvasRect.top - p,
            x1: r.right - canvasRect.left + p,
            y1: r.bottom - canvasRect.top + p
          });
        };
        addEl(hudEl, 8);
        addEl(listCardEl, 6);
        return boxes;
      }

      function syncListCard() {
        const count = totalSavedCount();
        const autoRings = computeAutoConcentricRings(pinnedCircles);
        listCardEl.classList.toggle("open", count > 0 && !isCurrently3D());
        mlTitleEl.textContent = `已保留测量 (${count}${autoRings.length ? ` · ${autoRings.length}环` : ""})`;
        btnMlVis.textContent = annotationsVisible ? "隐藏" : "显示";
        btnMlVis.classList.toggle("active", !annotationsVisible);
        btnMlCollapse.textContent = listCollapsed ? "展开" : "收起";
        mlBodyEl.classList.toggle("collapsed", listCollapsed);

        if (count === 0) {
          mlBodyEl.innerHTML = "";
          return;
        }

        const frag = document.createDocumentFragment();

        // Distance records
        for (const m of measurements) {
          const pal = getPaletteByIdx(m.colorIdx);
          const d = formatCoordData(m.end, m.start, coordUnit);
          const snapTxt = m.end.snap === "PAD"
            ? (m.end.padKind || "焊盘")
            : (m.end.snap === "H" ? "水平" : (m.end.snap === "V" ? "垂直" : (m.end.snap === "D45" ? "45°" : d.angStr)));
          const row = document.createElement("div");
          row.className = "dfmp-ml-row";
          row.innerHTML = `
            <div class="dfmp-ml-left">
              <span class="dfmp-ml-idx" style="background:${pal.badgeBg};">#${m.seq}</span>
              <div class="dfmp-ml-info">
                <div class="dfmp-ml-dist">${esc(d.distStr)} ${esc(d.unit)} <span style="font-size:10px;color:var(--dfmp-ink-2);font-weight:500;">${esc(snapTxt)}</span></div>
                <div class="dfmp-ml-sub">ΔX ${esc(d.dxStr)} · ΔY ${esc(d.dyStr)}</div>
              </div>
            </div>
            <div class="dfmp-ml-ops">
              <button class="dfmp-ml-icon-btn del" title="删除此条测量">${M_ICONS.del}</button>
            </div>
          `;
          row.addEventListener("mouseenter", () => { hoverHighlightId = m.id; scheduleDraw(false); });
          row.addEventListener("mouseleave", () => { if (hoverHighlightId === m.id) { hoverHighlightId = null; scheduleDraw(false); } });
          row.querySelector(".del").addEventListener("click", (e) => { e.stopPropagation(); removeMeasurement(m.id); });
          frag.appendChild(row);
        }

        // Circle records
        for (const c of pinnedCircles) {
          const row = document.createElement("div");
          row.className = "dfmp-ml-row";
          row.innerHTML = `
            <div class="dfmp-ml-left">
              <span class="dfmp-ml-idx" style="background:${c.color};">Ø</span>
              <div class="dfmp-ml-info">
                <div class="dfmp-ml-dist">Ø ${esc(formatDiaVal(c.r * 2, coordUnit))}</div>
                <div class="dfmp-ml-sub">R ${esc(formatDiaVal(c.r, coordUnit))}${c.label ? ` · ${esc(c.label)}` : ""}</div>
              </div>
            </div>
            <div class="dfmp-ml-ops">
              <button class="dfmp-ml-icon-btn del" title="删除此圆标注">${M_ICONS.del}</button>
            </div>
          `;
          row.addEventListener("mouseenter", () => { hoverHighlightId = c.id; scheduleDraw(false); });
          row.addEventListener("mouseleave", () => { if (hoverHighlightId === c.id) { hoverHighlightId = null; scheduleDraw(false); } });
          row.querySelector(".del").addEventListener("click", (e) => { e.stopPropagation(); removeCircle(c.id); });
          frag.appendChild(row);
        }

        // Auto concentric ring summaries
        for (const ar of autoRings) {
          const rm = ar.metrics;
          const row = document.createElement("div");
          row.className = "dfmp-ml-row";
          row.innerHTML = `
            <div class="dfmp-ml-left">
              <span class="dfmp-ml-idx" style="background:#059669;">环</span>
              <div class="dfmp-ml-info">
                <div class="dfmp-ml-dist">环宽 ${esc(formatDiaVal(rm.wallAvg, coordUnit))}</div>
                <div class="dfmp-ml-sub">内Ø${esc(formatDiaVal(rm.innerDia, coordUnit))} / 外Ø${esc(formatDiaVal(rm.outerDia, coordUnit))}</div>
              </div>
            </div>
          `;
          frag.appendChild(row);
        }

        mlBodyEl.innerHTML = "";
        mlBodyEl.appendChild(frag);
      }

      function renderHud(rect) {
        if (!pickingActive) {
          hudEl.classList.remove("open");
          snapMenu.classList.remove("open");
          return;
        }
        hudEl.classList.add("open");
        syncModeButtons();
        const nextPal = getNextPalette();
        swatchEl.style.background = nextPal.stroke;
        btnUnit.textContent = coordUnit;
        const hasAny = Boolean(draftStartMm || circle3Pts.length > 0 || totalSavedCount() > 0);
        btnUndo.disabled = !hasAny;
        btnClear.disabled = !hasAny;

        if (isIn3DView) {
          snapBadgeEl.className = "dfmp-m-snap";
          snapBadgeEl.textContent = "";
          readoutEl.innerHTML = `<span style="color:var(--dfmp-warn);font-weight:600;">当前为 3D 视图</span> · 请切回 2D / Gerber 视图测量`;
          return;
        }

        const cursor = bridge.lastCursorMm;

        // Unified Smart Circle Mode HUD
        if (toolMode === "circle") {
          if (circle3Pts.length > 0) {
            if (lastCircleEdgeSnap && lastCircleEdgeSnap.snapped && lastCircleEdgeSnap.circle) {
              snapBadgeEl.className = "dfmp-m-snap show snap-circle";
              snapBadgeEl.textContent = `圆边 · ${lastCircleEdgeSnap.circle.label}`;
            } else if (lastPadSnap) {
              snapBadgeEl.className = "dfmp-m-snap show snap-pad";
              snapBadgeEl.textContent = lastPadSnap.kind;
            } else {
              snapBadgeEl.className = "dfmp-m-snap";
              snapBadgeEl.textContent = "";
            }
            const livePt = (lastCircleEdgeSnap && lastCircleEdgeSnap.snapped) ? lastCircleEdgeSnap : (lastPadSnap || cursor);
            if (circle3Pts.length === 2 && livePt) {
              const cc = computeCircumcircleMm(circle3Pts[0], circle3Pts[1], livePt);
              if (cc) {
                readoutEl.innerHTML =
                  `<span style="color:#d97706;font-weight:700;">3点测圆(第3点)</span> ` +
                  `Ø <span class="dfmp-m-val">${esc(formatDiaVal(cc.r * 2, coordUnit))}</span> · ` +
                  `R <span class="dfmp-m-val">${esc(formatDiaVal(cc.r, coordUnit))}</span>`;
              } else {
                readoutEl.innerHTML = `<span style="color:#ef4444;font-weight:600;">三点共线</span> · 请沿圆周移开点第 3 点`;
              }
            } else {
              readoutEl.innerHTML = `<span style="color:var(--dfmp-accent);font-weight:700;">3点测圆 (1/3)</span> · 请点圆周第 2 点（右键撤回）`;
            }
            return;
          }

          if (circleHoverIntent === "edge" && lastCircleEdgeSnap && lastCircleEdgeSnap.circle) {
            snapBadgeEl.className = "dfmp-m-snap show snap-circle";
            snapBadgeEl.textContent = "圆边 · 点此3点测圆";
            const sc = lastCircleEdgeSnap.circle;
            readoutEl.innerHTML =
              `<span style="color:#d97706;font-weight:700;">圆边吸附</span> ${esc(sc.label)} ` +
              `Ø <span class="dfmp-m-val">${esc(formatDiaVal(sc.r * 2, coordUnit))}</span>`;
            return;
          }

          if (circleHoverIntent === "inside" && hoverCircleStack.length) {
            const curRing = hoverCircleStack[Math.min(hoverCircleIdx, hoverCircleStack.length - 1)];
            snapBadgeEl.className = "dfmp-m-snap show snap-circle";
            snapBadgeEl.textContent = hoverCircleStack.length > 1
              ? `吸圆 ${hoverCircleIdx + 1}/${hoverCircleStack.length} · 滚轮扩环`
              : `吸圆 · ${curRing.label}`;
            readoutEl.innerHTML =
              `<span style="color:#0891b2;font-weight:700;">${esc(curRing.label)}</span> ` +
              `Ø <span class="dfmp-m-val">${esc(formatDiaVal(curRing.r * 2, coordUnit))}</span> · ` +
              `R <span class="dfmp-m-val">${esc(formatDiaVal(curRing.r, coordUnit))}</span>`;
            return;
          }

          const autoRings = computeAutoConcentricRings(pinnedCircles);
          if (lastPadSnap) {
            snapBadgeEl.className = "dfmp-m-snap show snap-pad";
            snapBadgeEl.textContent = `${lastPadSnap.kind} · 点此切测距`;
          } else if (autoRings.length) {
            snapBadgeEl.className = "dfmp-m-snap show snap-pad";
            snapBadgeEl.textContent = `环宽 ${formatDiaVal(autoRings[autoRings.length - 1].metrics.wallAvg, coordUnit)}`;
          } else {
            snapBadgeEl.className = "dfmp-m-snap";
            snapBadgeEl.textContent = "";
          }
          if (autoRings.length) {
            const rm = autoRings[autoRings.length - 1].metrics;
            readoutEl.innerHTML =
              `<span style="color:#059669;font-weight:700;">同心圆环</span> 环宽 <span class="dfmp-m-val">${esc(formatDiaVal(rm.wallAvg, coordUnit))}</span> · ` +
              `内Ø${esc(formatDiaVal(rm.innerDia, coordUnit))}/外Ø${esc(formatDiaVal(rm.outerDia, coordUnit))}`;
          } else {
            readoutEl.innerHTML = `点圆内吸圆(滚轮扩环) · 点圆边 3 点测圆 · 点非圆自动切测距`;
          }
          return;
        }

        // Distance Mode HUD
        const activeEnd = draftStartMm && cursor
          ? (lastPadSnap
              ? { x: lastPadSnap.x, y: lastPadSnap.y, snap: "PAD", padKind: lastPadSnap.kind }
              : snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {
                  autoSnap: snapOrtho,
                  shiftKey: shiftDown,
                  altKey: altDown,
                  rangePx: snapRangePx
                }))
          : null;

        const snapKind = activeEnd ? (activeEnd.snap || "none") : (lastPadSnap ? "PAD" : "none");
        if (snapKind === "PAD") {
          snapBadgeEl.className = "dfmp-m-snap show snap-pad";
          snapBadgeEl.textContent = (activeEnd && activeEnd.padKind) || (lastPadSnap && lastPadSnap.kind) || "焊盘吸附";
        } else if (snapKind === "H") {
          snapBadgeEl.className = "dfmp-m-snap show snap-h";
          snapBadgeEl.textContent = "水平 0°";
        } else if (snapKind === "V") {
          snapBadgeEl.className = "dfmp-m-snap show snap-v";
          snapBadgeEl.textContent = "垂直 90°";
        } else if (snapKind === "D45") {
          snapBadgeEl.className = "dfmp-m-snap show snap-d";
          snapBadgeEl.textContent = "45° 锁角";
        } else {
          snapBadgeEl.className = "dfmp-m-snap";
          snapBadgeEl.textContent = "";
        }

        if (draftStartMm && activeEnd) {
          const d = formatCoordData(activeEnd, draftStartMm, coordUnit);
          readoutEl.innerHTML =
            `<span style="color:${nextPal.stroke};font-weight:700;">#${nextSeq} 测量中</span> ` +
            `直线 <span class="dfmp-m-val">${esc(d.distStr)} ${esc(d.unit)}</span> · ` +
            `ΔX <span class="dfmp-m-val">${esc(d.dxStr)}</span> / ΔY <span class="dfmp-m-val">${esc(d.dyStr)}</span> · ` +
            `${esc(d.angStr)}`;
        } else if (cursor) {
          const pt = lastPadSnap || cursor;
          const d = formatCoordData(pt, null, coordUnit);
          const cntNote = measurements.length > 0 ? `已留 ${measurements.length} 条 · ` : "";
          readoutEl.innerHTML =
            `<span style="color:var(--dfmp-accent);font-weight:600;">${cntNote}点击定 #${nextSeq} 起点</span> · ` +
            `X <span class="dfmp-m-val">${esc(d.xStr)}</span> Y <span class="dfmp-m-val">${esc(d.yStr)}</span> ${esc(d.unit)}`;
        } else {
          readoutEl.textContent = `移动鼠标到 2D 板面，点击定 #${nextSeq} 起点`;
        }
      }

      /* ===== SVG Rendering Helpers ===== */
      function renderPadSnapAnchorSvg(parts, snapObj, bbox, rect, xInv) {
        if (!snapObj) return;
        // Minimal crisp snap point marker ONLY — zero pad highlight bounding box!
        const sp = pcbMmToScreenPx(snapObj.x, snapObj.y, bbox, rect, xInv);
        if (snapObj.kind === "圆心" || snapObj.kind === "圆盘中心" || snapObj.kind === "焊盘中心") {
          parts.push(
            `<circle cx="${sp.x.toFixed(1)}" cy="${sp.y.toFixed(1)}" r="5" fill="none" stroke="#10b981" stroke-width="1.8"/>`,
            `<line x1="${(sp.x - 8).toFixed(1)}" y1="${sp.y.toFixed(1)}" x2="${(sp.x + 8).toFixed(1)}" y2="${sp.y.toFixed(1)}" stroke="#10b981" stroke-width="1.3"/>`,
            `<line x1="${sp.x.toFixed(1)}" y1="${(sp.y - 8).toFixed(1)}" x2="${sp.x.toFixed(1)}" y2="${(sp.y + 8).toFixed(1)}" stroke="#10b981" stroke-width="1.3"/>`,
            `<circle cx="${sp.x.toFixed(1)}" cy="${sp.y.toFixed(1)}" r="1.8" fill="#ffffff"/>`
          );
        } else {
          const s = 4.2;
          parts.push(
            `<rect x="${(sp.x - s).toFixed(1)}" y="${(sp.y - s).toFixed(1)}" width="${(s * 2).toFixed(1)}" height="${(s * 2).toFixed(1)}" fill="rgba(16,185,129,0.26)" stroke="#10b981" stroke-width="1.8"/>`,
            `<circle cx="${sp.x.toFixed(1)}" cy="${sp.y.toFixed(1)}" r="1.6" fill="#ffffff"/>`
          );
        }
      }

      function renderCircleOverlaySvg(parts, circ, opts) {
        const { bbox, rect, xInv, W, H, color, dashed, tagSub, showPts, alphaFill, placedBoxes, slotIdx, isHighlighted } = opts;
        const cPx = pcbMmToScreenPx(circ.cx, circ.cy, bbox, rect, xInv);
        const rPx = Math.abs(pcbMmToScreenPx(circ.cx + circ.r, circ.cy, bbox, rect, xInv).x - cPx.x);
        if (!Number.isFinite(rPx) || rPx < 0.8) return;

        const dashAttr = dashed ? ` stroke-dasharray="6 4"` : "";
        const fillOp = Number.isFinite(alphaFill) ? alphaFill : 0.12;
        const sw = isHighlighted ? 3.2 : 2.2;
        parts.push(
          `<circle cx="${cPx.x.toFixed(1)}" cy="${cPx.y.toFixed(1)}" r="${rPx.toFixed(1)}" fill="${color}" fill-opacity="${fillOp}" stroke="rgba(15,23,42,0.78)" stroke-width="${sw + 2.2}"/>`,
          `<circle cx="${cPx.x.toFixed(1)}" cy="${cPx.y.toFixed(1)}" r="${rPx.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${sw}"${dashAttr}/>`
        );

        const diaAng = CIRCLE_STAGGER_ANGLES[(slotIdx || 0) % CIRCLE_STAGGER_ANGLES.length];
        const dxR = rPx * Math.cos(diaAng), dyR = rPx * Math.sin(diaAng);
        const xA = cPx.x - dxR, yA = cPx.y - dyR;
        const xB = cPx.x + dxR, yB = cPx.y + dyR;
        if (rPx >= 5) {
          parts.push(
            `<line x1="${xA.toFixed(1)}" y1="${yA.toFixed(1)}" x2="${xB.toFixed(1)}" y2="${yB.toFixed(1)}" stroke="rgba(15,23,42,0.72)" stroke-width="3.2" stroke-linecap="round"/>`,
            `<line x1="${xA.toFixed(1)}" y1="${yA.toFixed(1)}" x2="${xB.toFixed(1)}" y2="${yB.toFixed(1)}" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`,
            `<circle cx="${xA.toFixed(1)}" cy="${yA.toFixed(1)}" r="2.6" fill="#ffffff" stroke="${color}" stroke-width="1.4"/>`,
            `<circle cx="${xB.toFixed(1)}" cy="${yB.toFixed(1)}" r="2.6" fill="#ffffff" stroke="${color}" stroke-width="1.4"/>`
          );
        }

        const cs = Math.min(8, Math.max(4, rPx * 0.25));
        parts.push(
          `<line x1="${(cPx.x - cs).toFixed(1)}" y1="${cPx.y.toFixed(1)}" x2="${(cPx.x + cs).toFixed(1)}" y2="${cPx.y.toFixed(1)}" stroke="${color}" stroke-width="1.5"/>`,
          `<line x1="${cPx.x.toFixed(1)}" y1="${(cPx.y - cs).toFixed(1)}" x2="${cPx.x.toFixed(1)}" y2="${(cPx.y + cs).toFixed(1)}" stroke="${color}" stroke-width="1.5"/>`
        );

        if (Array.isArray(showPts)) {
          showPts.forEach((pt, idx) => {
            const pp = pcbMmToScreenPx(pt.x, pt.y, bbox, rect, xInv);
            parts.push(
              `<circle cx="${pp.x.toFixed(1)}" cy="${pp.y.toFixed(1)}" r="5" fill="${color}" stroke="#ffffff" stroke-width="1.5"/>`,
              `<text x="${pp.x.toFixed(1)}" y="${(pp.y + 3.2).toFixed(1)}" text-anchor="middle" fill="#0f172a" font-size="8.5" font-family="Consolas,Menlo,monospace" font-weight="800">${idx + 1}</text>`
            );
          });
        }

        const diaTxt = `Ø ${formatDiaVal(circ.r * 2, coordUnit)}${tagSub ? ` · ${tagSub}` : ""}`;
        const approxW = Math.max(88, diaTxt.length * 7.6 + 18);
        const badgeH = 22;
        const pos = placeAvoidedBadgeBox(cPx, rPx, approxW, badgeH, W, H, placedBoxes, slotIdx);
        parts.push(
          `<line x1="${pos.anchorX.toFixed(1)}" y1="${pos.anchorY.toFixed(1)}" x2="${pos.attachX.toFixed(1)}" y2="${pos.attachY.toFixed(1)}" stroke="${color}" stroke-width="1.2" stroke-dasharray="3 2"/>`,
          `<circle cx="${pos.anchorX.toFixed(1)}" cy="${pos.anchorY.toFixed(1)}" r="2.2" fill="${color}" stroke="#ffffff" stroke-width="1"/>`,
          `<rect x="${pos.lx.toFixed(1)}" y="${(pos.ly - badgeH).toFixed(1)}" width="${approxW.toFixed(1)}" height="${badgeH}" rx="5" fill="rgba(15,23,42,0.93)" stroke="${color}" stroke-width="1.5"/>`,
          `<text x="${(pos.lx + approxW / 2).toFixed(1)}" y="${(pos.ly - 6).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11.2" font-family="Consolas,Menlo,monospace" font-weight="700">${esc(diaTxt)}</text>`
        );
      }

      function renderAnnularRingSvg(parts, rm, opts) {
        if (!rm) return;
        const { bbox, rect, xInv, W, H, color, placedBoxes, slotIdx } = opts;
        const ciPx = pcbMmToScreenPx(rm.inner.cx, rm.inner.cy, bbox, rect, xInv);
        const coPx = pcbMmToScreenPx(rm.outer.cx, rm.outer.cy, bbox, rect, xInv);
        const riPx = Math.abs(pcbMmToScreenPx(rm.inner.cx + rm.inner.r, rm.inner.cy, bbox, rect, xInv).x - ciPx.x);
        const roPx = Math.abs(pcbMmToScreenPx(rm.outer.cx + rm.outer.r, rm.outer.cy, bbox, rect, xInv).x - coPx.x);
        if (!Number.isFinite(roPx) || roPx < 2) return;

        // Even-odd translucent donut shading
        const donutD =
          `M ${(coPx.x - roPx).toFixed(1)},${coPx.y.toFixed(1)} ` +
          `A ${roPx.toFixed(1)},${roPx.toFixed(1)} 0 1,0 ${(coPx.x + roPx).toFixed(1)},${coPx.y.toFixed(1)} ` +
          `A ${roPx.toFixed(1)},${roPx.toFixed(1)} 0 1,0 ${(coPx.x - roPx).toFixed(1)},${coPx.y.toFixed(1)} Z ` +
          `M ${(ciPx.x - riPx).toFixed(1)},${ciPx.y.toFixed(1)} ` +
          `A ${riPx.toFixed(1)},${riPx.toFixed(1)} 0 1,0 ${(ciPx.x + riPx).toFixed(1)},${ciPx.y.toFixed(1)} ` +
          `A ${riPx.toFixed(1)},${riPx.toFixed(1)} 0 1,0 ${(ciPx.x - riPx).toFixed(1)},${ciPx.y.toFixed(1)} Z`;
        parts.push(`<path d="${donutD}" fill="${color}" fill-opacity="0.20" fill-rule="evenodd"/>`);

        // Yellow radial wall-thickness callout arrow
        let callAng = CIRCLE_STAGGER_ANGLES[(slotIdx || 0) % CIRCLE_STAGGER_ANGLES.length];
        if (rm.ecc >= 0.005) {
          callAng = Math.atan2(rm.inner.cy - rm.outer.cy, rm.inner.cx - rm.outer.cx);
          if (xInv) callAng = Math.PI - callAng;
          callAng = -callAng;
        }
        const cosA = Math.cos(callAng), sinA = Math.sin(callAng);
        const ix = ciPx.x + riPx * cosA, iy = ciPx.y + riPx * sinA;
        const ox = coPx.x + roPx * cosA, oy = coPx.y + roPx * sinA;
        parts.push(
          `<line x1="${ix.toFixed(1)}" y1="${iy.toFixed(1)}" x2="${ox.toFixed(1)}" y2="${oy.toFixed(1)}" stroke="rgba(15,23,42,0.88)" stroke-width="4.2" stroke-linecap="round"/>`,
          `<line x1="${ix.toFixed(1)}" y1="${iy.toFixed(1)}" x2="${ox.toFixed(1)}" y2="${oy.toFixed(1)}" stroke="#fde047" stroke-width="2.1" stroke-linecap="round"/>`,
          `<circle cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="3" fill="#fde047" stroke="#0f172a" stroke-width="1.2"/>`,
          `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="3" fill="#fde047" stroke="#0f172a" stroke-width="1.2"/>`
        );

        const wallTxt = formatDiaVal(rm.wallAvg, coordUnit);
        const eccPart = rm.ecc >= 0.005 ? ` (最小${formatDiaVal(rm.wallMin, coordUnit)})` : "";
        const ringTxt = `环宽 ${wallTxt}${eccPart} · 内Ø${formatDiaVal(rm.innerDia, coordUnit)}/外Ø${formatDiaVal(rm.outerDia, coordUnit)}`;
        const approxW = Math.max(120, ringTxt.length * 7.2 + 18);
        const badgeH = 22;
        const pos = placeAvoidedBadgeBox(coPx, roPx, approxW, badgeH, W, H, placedBoxes, slotIdx);
        parts.push(
          `<line x1="${pos.anchorX.toFixed(1)}" y1="${pos.anchorY.toFixed(1)}" x2="${pos.attachX.toFixed(1)}" y2="${pos.attachY.toFixed(1)}" stroke="${color}" stroke-width="1.3" stroke-dasharray="3 2"/>`,
          `<circle cx="${pos.anchorX.toFixed(1)}" cy="${pos.anchorY.toFixed(1)}" r="2.5" fill="${color}" stroke="#ffffff" stroke-width="1"/>`,
          `<rect x="${pos.lx.toFixed(1)}" y="${(pos.ly - badgeH).toFixed(1)}" width="${approxW.toFixed(1)}" height="${badgeH}" rx="5" fill="rgba(15,23,42,0.94)" stroke="${color}" stroke-width="1.6"/>`,
          `<text x="${(pos.lx + approxW / 2).toFixed(1)}" y="${(pos.ly - 6).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11" font-family="Consolas,Menlo,monospace" font-weight="700">${esc(ringTxt)}</text>`
        );
      }

      function buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, opts) {
        const { isDraft = false, isHighlighted = false } = opts || {};
        const pal = getPaletteByIdx(seg.colorIdx);
        const p0 = pcbMmToScreenPx(seg.start.x, seg.start.y, bbox, rect, xInv);
        const p1 = pcbMmToScreenPx(seg.end.x, seg.end.y, bbox, rect, xInv);
        const snap = seg.end.snap || "none";
        const d = formatCoordData(seg.end, seg.start, coordUnit);
        const lineW = isHighlighted ? 3.4 : (isDraft ? 2.4 : 2.2);
        const haloW = isHighlighted ? 6.2 : 4.4;

        if (isDraft) {
          if (snap === "H") {
            parts.push(`<line x1="0" y1="${p0.y.toFixed(1)}" x2="${W}" y2="${p0.y.toFixed(1)}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="6 4"/>`);
          } else if (snap === "V") {
            parts.push(`<line x1="${p0.x.toFixed(1)}" y1="0" x2="${p0.x.toFixed(1)}" y2="${H}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="6 4"/>`);
          }
        }

        const dxPx = Math.abs(p1.x - p0.x);
        const dyPx = Math.abs(p1.y - p0.y);
        if (snap === "none" || snap === "D45" || snap === "PAD") {
          if (dxPx > 16 && dyPx > 16) {
            const cornerX = p1.x;
            const cornerY = p0.y;
            parts.push(
              `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${cornerX.toFixed(1)}" y2="${cornerY.toFixed(1)}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="4 3"/>`,
              `<line x1="${cornerX.toFixed(1)}" y1="${cornerY.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="4 3"/>`
            );
            if (dxPx > 54 && (isDraft || isHighlighted)) {
              const mx = (p0.x + cornerX) / 2;
              const my = cornerY + (p1.y >= p0.y ? -6 : 14);
              parts.push(`<text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" text-anchor="middle" fill="#fde68a" stroke="rgba(15,23,42,0.92)" stroke-width="3" paint-order="stroke" font-size="10.5" font-family="Consolas,Menlo,monospace" font-weight="700">ΔX ${esc(d.dxStr)}</text>`);
            }
            if (dyPx > 40 && (isDraft || isHighlighted)) {
              const mx = cornerX + (p1.x >= p0.x ? 8 : -8);
              const my = (cornerY + p1.y) / 2 + 4;
              const anchor = p1.x >= p0.x ? "start" : "end";
              parts.push(`<text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" text-anchor="${anchor}" fill="#bae6fd" stroke="rgba(15,23,42,0.92)" stroke-width="3" paint-order="stroke" font-size="10.5" font-family="Consolas,Menlo,monospace" font-weight="700">ΔY ${esc(d.dyStr)}</text>`);
            }
          }
        }

        const dashAttr = isDraft ? ` stroke-dasharray="7 4"` : "";
        parts.push(
          `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="rgba(15,23,42,0.78)" stroke-width="${haloW}" stroke-linecap="round"/>`,
          `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="${lineW}" stroke-linecap="round"${dashAttr}/>`
        );

        parts.push(
          `<circle cx="${p0.x.toFixed(1)}" cy="${p0.y.toFixed(1)}" r="${isHighlighted ? 6.5 : 5}" fill="${pal.soft}" stroke="${pal.stroke}" stroke-width="1.8"/>`,
          `<line x1="${(p0.x - 9).toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${(p0.x + 9).toFixed(1)}" y2="${p0.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.4"/>`,
          `<line x1="${p0.x.toFixed(1)}" y1="${(p0.y - 9).toFixed(1)}" x2="${p0.x.toFixed(1)}" y2="${(p0.y + 9).toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.4"/>`,
          `<circle cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="${isHighlighted ? 5.8 : 4.5}" fill="${pal.stroke}" stroke="#ffffff" stroke-width="1.5"/>`,
          `<line x1="${(p1.x - 9).toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${(p1.x + 9).toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.2"/>`,
          `<line x1="${p1.x.toFixed(1)}" y1="${(p1.y - 9).toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${(p1.y + 9).toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.2"/>`
        );

        const snapPrefix = snap === "PAD" ? `${seg.end.padKind || "焊盘"} ` : (snap === "H" ? "水平 " : (snap === "V" ? "垂直 " : (snap === "D45" ? "45° " : "")));
        const idxLbl = `#${seg.seq}`;
        const valLbl = `${snapPrefix}${d.distStr} ${d.unit}`;
        const idxW = idxLbl.length * 7.2 + 10;
        const valW = valLbl.length * 7.4 + 14;
        const totalW = idxW + valW + 4;
        const midX = Math.max(totalW / 2 + 8, Math.min(W - totalW / 2 - 8, (p0.x + p1.x) / 2));
        const midY = Math.max(26, Math.min(H - 16, (p0.y + p1.y) / 2 - 14));
        const bx = midX - totalW / 2;
        const by = midY - 13;

        parts.push(
          `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${totalW.toFixed(1)}" height="21" rx="5" fill="rgba(15,23,42,0.93)" stroke="${pal.stroke}" stroke-width="${isHighlighted ? 2.2 : 1.5}"/>`,
          `<rect x="${(bx + 2).toFixed(1)}" y="${(by + 2).toFixed(1)}" width="${idxW.toFixed(1)}" height="17" rx="3.5" fill="${pal.badgeBg}"/>`,
          `<text x="${(bx + 2 + idxW / 2).toFixed(1)}" y="${(by + 14).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="10.5" font-family="Consolas,Menlo,monospace" font-weight="700">${esc(idxLbl)}</text>`,
          `<text x="${(bx + idxW + 4 + valW / 2).toFixed(1)}" y="${(by + 14.5).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="11.5" font-family="Consolas,Menlo,monospace" font-weight="700">${esc(valLbl)}</text>`
        );
      }

      async function drawOverlay(forceRefreshBBox) {
        const mySeq = ++drawSeq;
        if (isCurrently3D() || !shouldRenderOverlay()) {
          svgEl.classList.remove("open");
          svgEl.innerHTML = "";
          if (isCurrently3D()) {
            hudEl.classList.remove("open");
            snapMenu.classList.remove("open");
            listCardEl.classList.remove("open");
          } else {
            renderHud(null);
          }
          return;
        }

        const rect = syncSvgRect();
        if (!rect) {
          svgEl.classList.remove("open");
          renderHud(null);
          return;
        }

        if (forceRefreshBBox || !cachedCamBBox) {
          const bb = await bridge.get2DCameraBBox();
          if (mySeq !== drawSeq || isCurrently3D()) {
            svgEl.classList.remove("open");
            svgEl.innerHTML = "";
            return;
          }
          if (bb) {
            cachedCamBBox = bb;
            isIn3DView = false;
          } else {
            enter3DSuspend({ silent: true });
            return;
          }
        }

        svgEl.classList.add("open");

        const bbox = cachedCamBBox;
        const W = rect.width;
        const H = rect.height;
        const pxPerMm = getPxPerMm(rect);
        const activeSide = bridge.isTopView ? "T" : "B";
        const cursor = bridge.lastCursorMm;

        // Self-calibrate X mirror direction from live cursor
        let xInv = !bridge.isTopView;
        const spanX = bbox.maxX - bbox.minX;
        if (cursor && Number.isFinite(cursor.mouseX) && spanX !== 0) {
          const curRelX = (cursor.mouseX - rect.left) / W;
          const predNorm = (cursor.x * MM_TO_MIL - bbox.minX) / spanX;
          const predInv = (bbox.maxX - cursor.x * MM_TO_MIL) / spanX;
          if (Math.abs(predInv - curRelX) + 0.02 < Math.abs(predNorm - curRelX)) xInv = true;
          else if (Math.abs(predNorm - curRelX) + 0.02 < Math.abs(predInv - curRelX)) xInv = false;
        } else {
          xInv = lastXInverted;
        }
        lastXInverted = xInv;

        const cIdx = getCircleIndex();
        const pIdx = getPadIndex();

        // Update live pad snap & smart circle intent BEFORE rendering HUD
        lastPadSnap = (pickingActive && cursor)
          ? snapToPadMm(pIdx, cursor.x, cursor.y, activeSide, pxPerMm, {
              enabled: snapPad,
              altKey: altDown,
              rangePx: snapRangePx,
              centerPx: snapCircleCenterPx,
              originMm: (toolMode === "dist" && draftStartMm) ? draftStartMm : null,
              snapOrtho: snapOrtho && !altDown
            })
          : null;

        if (pickingActive && toolMode === "circle" && cursor) {
          if (circle3Pts.length > 0) {
            circleHoverIntent = "3pt";
            hoverCircleStack = [];
            hoverCircleAnchor = null;
            lastCircleEdgeSnap = snapToCircleEdgeMm(cIdx, cursor.x, cursor.y, activeSide, pxPerMm, {
              autoSnap: snapCircleEdge,
              altKey: altDown,
              rangePx: snapRangePx
            });
          } else {
            const edgeProbe = snapToCircleEdgeMm(cIdx, cursor.x, cursor.y, activeSide, pxPerMm, {
              autoSnap: true,
              altKey: false,
              rangePx: snapRangePx
            });
            const rawStack = findCircleRingsAtMm(cIdx, cursor.x, cursor.y, activeSide, pxPerMm)
              .filter((c) => !(c.layer === "OUTLINE" && c.r * pxPerMm > Math.min(W, H) * 0.45));

            const base = rawStack.length ? rawStack[0] : null;
            const baseDistPx = base ? Math.hypot(cursor.x - base.cx, cursor.y - base.cy) * pxPerMm : Infinity;
            const baseRPx = base ? base.r * pxPerMm : 0;
            const baseCoreLimitPx = baseRPx <= 26 ? (baseRPx + 4) : (baseRPx - Math.min(6.0, baseRPx * 0.10));
            const inSmallViaCore = Boolean(base && (!base.isArc || base.layer === "OUTLINE") && baseRPx <= 26 && baseDistPx <= baseCoreLimitPx);

            let isEdgeZone = false;
            const rimBandPx = Math.max(4, Math.min(14, snapRangePx));
            if (!inSmallViaCore && edgeProbe && edgeProbe.snapped && edgeProbe.circle) {
              const ec = edgeProbe.circle;
              const eDistPx = Math.hypot(cursor.x - ec.cx, cursor.y - ec.cy) * pxPerMm;
              const eRPx = ec.r * pxPerMm;
              const eErrPx = Math.abs(eDistPx - eRPx);
              const innerRimBand = eRPx > 26 ? Math.min(rimBandPx * 0.75, eRPx * 0.12) : 0;
              const isOutsideRim = eDistPx > eRPx && eErrPx <= rimBandPx;
              const isInsideRim = eDistPx <= eRPx && innerRimBand > 0 && eErrPx <= innerRimBand;
              const isOpenArcRim = ec.isArc && ec.layer !== "OUTLINE" && eErrPx <= rimBandPx;
              if (isOutsideRim || isInsideRim || isOpenArcRim) isEdgeZone = true;
            }

            if (isEdgeZone) {
              circleHoverIntent = "edge";
              hoverCircleStack = [];
              hoverCircleAnchor = null;
              lastCircleEdgeSnap = (snapCircleEdge && !altDown)
                ? edgeProbe
                : { x: cursor.x, y: cursor.y, snapped: false, circle: edgeProbe.circle };
            } else if (base && (!base.isArc || base.layer === "OUTLINE") && baseDistPx <= baseRPx + (baseRPx <= 26 ? 4 : 1)) {
              circleHoverIntent = "inside";
              lastCircleEdgeSnap = null;
              const movedTarget = !hoverCircleAnchor || Math.hypot(base.cx - hoverCircleAnchor.cx, base.cy - hoverCircleAnchor.cy) > 0.08;
              hoverCircleStack = rawStack;
              if (movedTarget) {
                hoverCircleAnchor = { cx: base.cx, cy: base.cy };
                hoverCircleIdx = 0;
              } else {
                hoverCircleIdx = Math.max(0, Math.min(rawStack.length - 1, hoverCircleIdx));
              }
            } else {
              circleHoverIntent = "none";
              hoverCircleStack = [];
              hoverCircleIdx = 0;
              hoverCircleAnchor = null;
              lastCircleEdgeSnap = null;
            }
          }
        } else {
          circleHoverIntent = "none";
          hoverCircleStack = [];
          hoverCircleAnchor = null;
          lastCircleEdgeSnap = null;
        }

        renderHud(rect);

        const parts = [];
        const placedBoxes = collectObstacleBoxes(rect);
        let nextSlotIdx = 0;

        // 1. Saved annotations (multi-color distance lines + pinned circles + automatic concentric annular rings!)
        if (annotationsVisible) {
          for (const seg of measurements) {
            buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, {
              isDraft: false,
              isHighlighted: hoverHighlightId === seg.id
            });
          }
          if (pinnedCircles.length) {
            for (const pc of pinnedCircles) {
              renderCircleOverlaySvg(parts, pc, {
                bbox, rect, xInv, W, H,
                color: pc.color,
                dashed: false,
                tagSub: pc.label || "",
                showPts: pc.pts || null,
                alphaFill: 0.11,
                placedBoxes,
                slotIdx: nextSlotIdx++,
                isHighlighted: hoverHighlightId === pc.id
              });
            }
            const autoRings = computeAutoConcentricRings(pinnedCircles);
            for (const ar of autoRings) {
              renderAnnularRingSvg(parts, ar.metrics, {
                bbox, rect, xInv, W, H,
                color: ar.color || "#10b981",
                placedBoxes,
                slotIdx: nextSlotIdx++
              });
            }
          }
        }

        // 2. Active picking graphics
        if (pickingActive) {
          if (toolMode === "circle") {
            if (circle3Pts.length > 0 || circleHoverIntent === "edge") {
              const livePt = (lastCircleEdgeSnap && lastCircleEdgeSnap.snapped)
                ? lastCircleEdgeSnap
                : (lastPadSnap || cursor);

              if (lastCircleEdgeSnap && lastCircleEdgeSnap.circle) {
                const sc = lastCircleEdgeSnap.circle;
                const scPx = pcbMmToScreenPx(sc.cx, sc.cy, bbox, rect, xInv);
                const srPx = Math.abs(pcbMmToScreenPx(sc.cx + sc.r, sc.cy, bbox, rect, xInv).x - scPx.x);
                if (srPx >= 2 && srPx < W * 1.5) {
                  parts.push(`<circle cx="${scPx.x.toFixed(1)}" cy="${scPx.y.toFixed(1)}" r="${srPx.toFixed(1)}" fill="none" stroke="rgba(251,191,36,0.52)" stroke-width="1.4" stroke-dasharray="4 3"/>`);
                }
              }
              if (!(lastCircleEdgeSnap && lastCircleEdgeSnap.snapped) && lastPadSnap) {
                renderPadSnapAnchorSvg(parts, lastPadSnap, bbox, rect, xInv);
              }
              if (circle3Pts.length === 2 && livePt) {
                const cc = computeCircumcircleMm(circle3Pts[0], circle3Pts[1], livePt);
                if (cc) {
                  renderCircleOverlaySvg(parts, cc, {
                    bbox, rect, xInv, W, H,
                    color: "#fbbf24",
                    dashed: true,
                    tagSub: "3点预览",
                    showPts: [...circle3Pts, livePt],
                    alphaFill: 0.14,
                    placedBoxes,
                    slotIdx: nextSlotIdx++
                  });
                } else {
                  const p1 = pcbMmToScreenPx(circle3Pts[0].x, circle3Pts[0].y, bbox, rect, xInv);
                  const p2 = pcbMmToScreenPx(circle3Pts[1].x, circle3Pts[1].y, bbox, rect, xInv);
                  const p3 = pcbMmToScreenPx(livePt.x, livePt.y, bbox, rect, xInv);
                  parts.push(`<polyline points="${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}" fill="none" stroke="#f87171" stroke-width="1.8" stroke-dasharray="4 3"/>`);
                }
              } else if (circle3Pts.length === 1 && livePt) {
                const p1 = pcbMmToScreenPx(circle3Pts[0].x, circle3Pts[0].y, bbox, rect, xInv);
                const p2 = pcbMmToScreenPx(livePt.x, livePt.y, bbox, rect, xInv);
                parts.push(`<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="#fbbf24" stroke-width="1.6" stroke-dasharray="5 3"/>`);
              }

              circle3Pts.forEach((pt, idx) => {
                const pp = pcbMmToScreenPx(pt.x, pt.y, bbox, rect, xInv);
                parts.push(
                  `<circle cx="${pp.x.toFixed(1)}" cy="${pp.y.toFixed(1)}" r="5.5" fill="#fbbf24" stroke="#ffffff" stroke-width="1.6"/>`,
                  `<text x="${pp.x.toFixed(1)}" y="${(pp.y + 3.2).toFixed(1)}" text-anchor="middle" fill="#0f172a" font-size="9" font-family="Consolas,Menlo,monospace" font-weight="800">${idx + 1}</text>`
                );
              });

              if (livePt) {
                const cp = pcbMmToScreenPx(livePt.x, livePt.y, bbox, rect, xInv);
                if (lastCircleEdgeSnap && lastCircleEdgeSnap.snapped) {
                  const s = 6.5;
                  parts.push(
                    `<polygon points="${cp.x.toFixed(1)},${(cp.y - s).toFixed(1)} ${(cp.x + s).toFixed(1)},${cp.y.toFixed(1)} ${cp.x.toFixed(1)},${(cp.y + s).toFixed(1)} ${(cp.x - s).toFixed(1)},${cp.y.toFixed(1)}" fill="rgba(251,191,36,0.34)" stroke="#fbbf24" stroke-width="2"/>`,
                    `<circle cx="${cp.x.toFixed(1)}" cy="${cp.y.toFixed(1)}" r="2" fill="#ffffff"/>`
                  );
                } else if (!lastPadSnap) {
                  parts.push(
                    `<circle cx="${cp.x.toFixed(1)}" cy="${cp.y.toFixed(1)}" r="5" fill="none" stroke="#fbbf24" stroke-width="1.6"/>`,
                    `<line x1="${(cp.x - 9).toFixed(1)}" y1="${cp.y.toFixed(1)}" x2="${(cp.x + 9).toFixed(1)}" y2="${cp.y.toFixed(1)}" stroke="#fbbf24" stroke-width="1.2"/>`,
                    `<line x1="${cp.x.toFixed(1)}" y1="${(cp.y - 9).toFixed(1)}" x2="${cp.x.toFixed(1)}" y2="${(cp.y + 9).toFixed(1)}" stroke="#fbbf24" stroke-width="1.2"/>`
                  );
                }
              }
            } else if (circleHoverIntent === "inside" && hoverCircleStack.length) {
              for (let i = 0; i < hoverCircleStack.length; i++) {
                if (i === hoverCircleIdx) continue;
                const rc = hoverCircleStack[i];
                const cPx = pcbMmToScreenPx(rc.cx, rc.cy, bbox, rect, xInv);
                const rPx = Math.abs(pcbMmToScreenPx(rc.cx + rc.r, rc.cy, bbox, rect, xInv).x - cPx.x);
                if (rPx >= 1.5 && rPx < W * 1.5) {
                  parts.push(`<circle cx="${cPx.x.toFixed(1)}" cy="${cPx.y.toFixed(1)}" r="${rPx.toFixed(1)}" fill="none" stroke="rgba(103,232,249,0.38)" stroke-width="1.2" stroke-dasharray="4 3"/>`);
                }
              }
              const activeCirc = hoverCircleStack[Math.min(hoverCircleIdx, hoverCircleStack.length - 1)];
              const subTag = hoverCircleStack.length > 1
                ? `${activeCirc.label} ${hoverCircleIdx + 1}/${hoverCircleStack.length}`
                : activeCirc.label;
              renderCircleOverlaySvg(parts, activeCirc, {
                bbox, rect, xInv, W, H,
                color: "#22d3ee",
                dashed: false,
                tagSub: subTag,
                alphaFill: 0.18,
                placedBoxes,
                slotIdx: nextSlotIdx++
              });
            } else if (cursor) {
              if (lastPadSnap) {
                renderPadSnapAnchorSvg(parts, lastPadSnap, bbox, rect, xInv);
              } else {
                const cp = pcbMmToScreenPx(cursor.x, cursor.y, bbox, rect, xInv);
                parts.push(
                  `<circle cx="${cp.x.toFixed(1)}" cy="${cp.y.toFixed(1)}" r="5" fill="none" stroke="rgba(249,115,22,0.8)" stroke-width="1.5"/>`,
                  `<line x1="${(cp.x - 9).toFixed(1)}" y1="${cp.y.toFixed(1)}" x2="${(cp.x + 9).toFixed(1)}" y2="${cp.y.toFixed(1)}" stroke="rgba(249,115,22,0.65)" stroke-width="1.1"/>`,
                  `<line x1="${cp.x.toFixed(1)}" y1="${(cp.y - 9).toFixed(1)}" x2="${cp.x.toFixed(1)}" y2="${(cp.y + 9).toFixed(1)}" stroke="rgba(249,115,22,0.65)" stroke-width="1.1"/>`
                );
              }
            }
          } else {
            // Distance picking mode
            const nextPal = getNextPalette();
            if (!draftStartMm) {
              if (cursor) {
                const aimPt = lastPadSnap || cursor;
                if (lastPadSnap) renderPadSnapAnchorSvg(parts, lastPadSnap, bbox, rect, xInv);
                const cp = pcbMmToScreenPx(aimPt.x, aimPt.y, bbox, rect, xInv);
                const d = formatCoordData(aimPt, null, coordUnit);
                const lbl = lastPadSnap
                  ? `${lastPadSnap.kind} · ${d.xStr}, ${d.yStr} ${d.unit}`
                  : `#${nextSeq}  X ${d.xStr}  Y ${d.yStr} ${d.unit}`;
                const strokeCol = lastPadSnap ? "#10b981" : nextPal.stroke;
                const guideCol = lastPadSnap ? "rgba(16,185,129,0.34)" : nextPal.guide;
                const boxW = lbl.length * 7.0 + 16;
                const lx = Math.min(W - boxW - 10, Math.max(10, cp.x + 14));
                const ly = Math.max(26, cp.y - 14);
                parts.push(
                  `<line x1="0" y1="${cp.y.toFixed(1)}" x2="${W}" y2="${cp.y.toFixed(1)}" stroke="${guideCol}" stroke-width="1" stroke-dasharray="5 4"/>`,
                  `<line x1="${cp.x.toFixed(1)}" y1="0" x2="${cp.x.toFixed(1)}" y2="${H}" stroke="${guideCol}" stroke-width="1" stroke-dasharray="5 4"/>`,
                  lastPadSnap ? "" : `<circle cx="${cp.x.toFixed(1)}" cy="${cp.y.toFixed(1)}" r="4.5" fill="none" stroke="${strokeCol}" stroke-width="1.8"/>`,
                  `<rect x="${lx.toFixed(1)}" y="${(ly - 15).toFixed(1)}" width="${boxW.toFixed(1)}" height="20" rx="4" fill="rgba(15,23,42,0.9)" stroke="${strokeCol}" stroke-width="1.1"/>`,
                  `<text x="${(lx + 8).toFixed(1)}" y="${(ly - 1).toFixed(1)}" fill="#f8fafc" font-size="11" font-family="Consolas,Menlo,monospace" font-weight="700">${esc(lbl)}</text>`
                );
              }
            } else {
              const endObj = cursor
                ? (lastPadSnap
                    ? { x: lastPadSnap.x, y: lastPadSnap.y, snap: "PAD", padKind: lastPadSnap.kind }
                    : snapMeasurePointMm(draftStartMm, cursor, pxPerMm, {
                        autoSnap: snapOrtho,
                        shiftKey: shiftDown,
                        altKey: altDown,
                        rangePx: snapRangePx
                      }))
                : null;
              if (lastPadSnap) renderPadSnapAnchorSvg(parts, lastPadSnap, bbox, rect, xInv);
              if (endObj) {
                buildSegmentSvg(
                  parts,
                  { seq: nextSeq, colorIdx: nextSeq - 1, start: draftStartMm, end: endObj },
                  bbox, rect, xInv, W, H,
                  { isDraft: true, isHighlighted: false }
                );
              } else {
                const p0 = pcbMmToScreenPx(draftStartMm.x, draftStartMm.y, bbox, rect, xInv);
                parts.push(`<circle cx="${p0.x.toFixed(1)}" cy="${p0.y.toFixed(1)}" r="6" fill="${nextPal.soft}" stroke="${nextPal.stroke}" stroke-width="1.8"/>`);
              }
            }
          }
        }

        svgEl.innerHTML = parts.join("");
      }

      function scheduleDraw(refreshBBox) {
        if (isCurrently3D()) return;
        if (refreshBBox) {
          if (bboxRaf) return;
          bboxRaf = requestAnimationFrame(() => {
            bboxRaf = 0;
            drawOverlay(true);
          });
        } else {
          if (renderRaf) return;
          renderRaf = requestAnimationFrame(() => {
            renderRaf = 0;
            drawOverlay(false);
          });
        }
      }

      /* ===== ERP 2D <-> 3D Clean Handoff (Zero getBBox Errors in 3D!) ===== */
      function enter3DSuspend(opts) {
        const { silent = false } = opts || {};
        const wasPicking = pickingActive;
        const savedCnt = totalSavedCount();
        const wasAlready3D = isIn3DView && !wasPicking && !svgEl.classList.contains("open") && !hudEl.classList.contains("open") && !listCardEl.classList.contains("open");

        clearModeSettleTimers();
        if (renderRaf) { cancelAnimationFrame(renderRaf); renderRaf = 0; }
        if (bboxRaf) { cancelAnimationFrame(bboxRaf); bboxRaf = 0; }
        drawSeq++;

        isIn3DView = true;
        cachedCamBBox = null;
        pickingActive = false;
        draftStartMm = null;
        circle3Pts = [];
        hoverCircleStack = [];
        hoverCircleAnchor = null;
        circleHoverIntent = "none";
        lastCircleEdgeSnap = null;
        lastPadSnap = null;
        pointerDownPos = null;
        rightDownPos = null;
        shiftDown = false;
        altDown = false;

        const canvas = bridge.getCanvas();
        if (canvas && canvas.style.cursor === "crosshair") canvas.style.cursor = "";

        svgEl.classList.remove("open");
        svgEl.innerHTML = "";
        hudEl.classList.remove("open");
        snapMenu.classList.remove("open");
        listCardEl.classList.remove("open");

        updateDockBadge();
        if (!silent && !wasAlready3D && (wasPicking || savedCnt > 0)) {
          if (savedCnt > 0) {
            ui.toast(`已切至 3D 视图，2D 测量已自动暂停（已保留 ${savedCnt} 条标注，切回 2D 自动恢复）`, 3000);
          } else {
            ui.toast("已切至 3D 视图，2D 测量已自动退出", 2200);
          }
        }
      }

      function onReturnTo2D() {
        clearModeSettleTimers();
        isIn3DView = false;
        cachedCamBBox = null;
        syncListCard();
        if (totalSavedCount() > 0 && annotationsVisible) {
          modeSettleTimers.push(setTimeout(() => { if (!isCurrently3D()) scheduleDraw(true); }, 90));
          modeSettleTimers.push(setTimeout(() => { if (!isCurrently3D()) scheduleDraw(true); }, 260));
        }
      }

      /* ===== Actions ===== */
      async function activatePicking() {
        if (!bridge.bus || !bridge.getCanvas()) {
          ui.toast("3D 引擎尚未就绪，请等待页面加载完成");
          return;
        }
        clearModeSettleTimers();
        const res = await bridge.ensure2DMode();
        if (!res.bbox) {
          ui.toast("未能切换至 2D 视图，请先手动点击页面顶部的「2D」按钮后再测量", 3200);
          return;
        }
        cachedCamBBox = res.bbox;
        isIn3DView = false;
        await bridge.rpc("/engine/measure/deactive", { clearContent: true }, 400).catch(() => {});

        pickingActive = true;
        annotationsVisible = true;
        draftStartMm = null;
        circle3Pts = [];
        pointerDownPos = null;
        rightDownPos = null;
        snapMenu.classList.remove("open");

        const canvas = bridge.getCanvas();
        if (canvas) canvas.style.cursor = "crosshair";
        updateDockBadge();
        syncListCard();
        scheduleDraw(true);

        if (res.switched) {
          ui.toast("已同步切至 2D 视图：支持测距 / 智能测圆 / 焊盘边缘吸附（切回 3D 自动暂停）");
        } else {
          ui.toast("2D 智能测量已开启：按 D 切换测距/测圆，右键逐级撤回，Esc 结束取点");
        }
      }

      async function deactivatePicking(opts) {
        const { clearAll = false, silent = false } = opts || {};
        pickingActive = false;
        draftStartMm = null;
        circle3Pts = [];
        hoverCircleStack = [];
        hoverCircleAnchor = null;
        circleHoverIntent = "none";
        lastCircleEdgeSnap = null;
        lastPadSnap = null;
        pointerDownPos = null;
        rightDownPos = null;
        snapMenu.classList.remove("open");
        const canvas = bridge.getCanvas();
        if (canvas && canvas.style.cursor === "crosshair") canvas.style.cursor = "";
        if (clearAll) {
          measurements = [];
          pinnedCircles = [];
          nextSeq = 1;
          nextOrder = 1;
          hoverHighlightId = null;
        }
        updateDockBadge();
        syncListCard();
        scheduleDraw(false);
        if (!silent) {
          const cnt = totalSavedCount();
          ui.toast(
            cnt > 0
              ? `已结束取点（画布保留 ${cnt} 条标注，随时可点「清空」）`
              : "已退出测量模式"
          );
        }
      }

      function removeMeasurement(id) {
        measurements = measurements.filter((m) => m.id !== id);
        if (hoverHighlightId === id) hoverHighlightId = null;
        if (measurements.length === 0) nextSeq = 1;
        updateDockBadge();
        syncListCard();
        scheduleDraw(false);
      }

      function removeCircle(id) {
        pinnedCircles = pinnedCircles.filter((c) => c.id !== id);
        if (hoverHighlightId === id) hoverHighlightId = null;
        updateDockBadge();
        syncListCard();
        scheduleDraw(false);
      }

      function clearAllMeasurements() {
        draftStartMm = null;
        circle3Pts = [];
        measurements = [];
        pinnedCircles = [];
        nextSeq = 1;
        nextOrder = 1;
        hoverHighlightId = null;
        updateDockBadge();
        syncListCard();
        scheduleDraw(false);
        ui.toast("已清空全部测量标注");
      }

      function undoLast() {
        if (toolMode === "circle" && circle3Pts.length > 0) {
          circle3Pts.pop();
          scheduleDraw(false);
          ui.toast(circle3Pts.length ? `已撤回 1 个圆周点（当前 ${circle3Pts.length}/3）` : "已撤回 3 点取点");
          return;
        }
        if (draftStartMm) {
          draftStartMm = null;
          scheduleDraw(false);
          ui.toast("已撤回当前未完成起点");
          return;
        }
        const lastM = measurements.length ? measurements[measurements.length - 1] : null;
        const lastC = pinnedCircles.length ? pinnedCircles[pinnedCircles.length - 1] : null;
        if (lastM && (!lastC || (lastM.order || 0) >= (lastC.order || 0))) {
          measurements.pop();
          if (measurements.length === 0) nextSeq = 1;
          updateDockBadge();
          syncListCard();
          scheduleDraw(false);
          ui.toast(`已撤回测距 #${lastM.seq}`);
          return;
        }
        if (lastC) {
          pinnedCircles.pop();
          updateDockBadge();
          syncListCard();
          scheduleDraw(false);
          ui.toast(`已撤回圆标注（${lastC.label || "圆"}）`);
        }
      }

      /* ===== Button & Dropdown Bindings ===== */
      btnModeDist.addEventListener("click", () => setToolMode("dist"));
      btnModeCircle.addEventListener("click", () => setToolMode("circle"));

      btnUnit.addEventListener("click", () => {
        coordUnit = coordUnit === "mm" ? "mil" : "mm";
        storage.set("unit", coordUnit);
        syncListCard();
        scheduleDraw(false);
      });

      btnSnap.addEventListener("click", (e) => {
        e.stopPropagation();
        snapMenu.classList.toggle("open");
      });
      snapMenu.addEventListener("pointerdown", (e) => e.stopPropagation());
      function onDocPointerDown(e) {
        if (!snapMenu.classList.contains("open")) return;
        if (snapWrap && !snapWrap.contains(e.target)) {
          snapMenu.classList.remove("open");
        }
      }
      document.addEventListener("pointerdown", onDocPointerDown, true);

      chkOrtho.addEventListener("change", () => {
        snapOrtho = !!chkOrtho.checked;
        storage.set("snapOrtho", snapOrtho);
        syncSnapDropdownUi();
        scheduleDraw(false);
        ui.toast(snapOrtho ? "已开启正交自动吸附（Alt 临时自由角度）" : "已关闭正交吸附（Shift 仍可临时锁角）");
      });

      chkCircle.addEventListener("change", () => {
        snapCircleEdge = !!chkCircle.checked;
        storage.set("snapCircleEdge", snapCircleEdge);
        syncSnapDropdownUi();
        scheduleDraw(false);
        ui.toast(snapCircleEdge ? "已开启圆边磁力吸附（点圆边自动 3 点测圆）" : "已关闭圆边吸附");
      });

      chkPad.addEventListener("change", () => {
        snapPad = !!chkPad.checked;
        storage.set("snapPad", snapPad);
        syncSnapDropdownUi();
        scheduleDraw(false);
        ui.toast(snapPad ? "已开启焊盘吸附（边缘连续吸附 / 角点 / 圆心）" : "已关闭焊盘吸附");
      });

      rngSnapRange.addEventListener("input", () => {
        snapRangePx = Math.max(3, Math.min(24, Math.round(Number(rngSnapRange.value) || 8)));
        storage.set("snapRangePx", snapRangePx);
        syncSnapDropdownUi();
        scheduleDraw(false);
      });

      rngSnapCenter.addEventListener("input", () => {
        snapCircleCenterPx = Math.max(4, Math.min(36, Math.round(Number(rngSnapCenter.value) || 14)));
        storage.set("snapCircleCenterPx", snapCircleCenterPx);
        syncSnapDropdownUi();
        scheduleDraw(false);
      });

      btnUndo.addEventListener("click", () => undoLast());
      btnClear.addEventListener("click", () => clearAllMeasurements());
      btnExit.addEventListener("click", () => deactivatePicking({ clearAll: false }));

      btnMlVis.addEventListener("click", () => {
        annotationsVisible = !annotationsVisible;
        syncListCard();
        scheduleDraw(false);
      });
      btnMlCollapse.addEventListener("click", () => {
        listCollapsed = !listCollapsed;
        syncListCard();
      });
      btnMlClearAll.addEventListener("click", () => clearAllMeasurements());

      /* ===== Canvas & Keyboard Listeners (Zero-Interference in 3D!) ===== */
      let rightClickUndoAt = 0;

      function onCanvasPointerDown(e) {
        if (!pickingActive || isCurrently3D()) return;
        snapMenu.classList.remove("open");
        if (e.button === 0) {
          pointerDownPos = { x: e.clientX, y: e.clientY };
        } else if (e.button === 2) {
          rightDownPos = { x: e.clientX, y: e.clientY };
        }
      }

      function reportConcentricRingHint() {
        const rings = computeAutoConcentricRings(pinnedCircles);
        const lastIdx = pinnedCircles.length - 1;
        const hit = rings.find((r) => r.inner._origIdx === lastIdx || r.outer._origIdx === lastIdx);
        if (!hit) return "";
        const m = hit.metrics;
        const eccNote = m.ecc >= 0.005 ? ` (最小 ${formatDiaVal(m.wallMin, coordUnit)})` : "";
        return ` · 自动算得同心环宽 ${formatDiaVal(m.wallAvg, coordUnit)}${eccNote}`;
      }

      function onCanvasPointerUp(e) {
        if (!pickingActive || isCurrently3D()) {
          pointerDownPos = null;
          rightDownPos = null;
          return;
        }

        // Right-click (without drag): step-by-step undo!
        if (e.button === 2 && rightDownPos) {
          const movedR = Math.hypot(e.clientX - rightDownPos.x, e.clientY - rightDownPos.y);
          rightDownPos = null;
          if (movedR < 5 && (circle3Pts.length > 0 || draftStartMm || totalSavedCount() > 0)) {
            rightClickUndoAt = Date.now();
            undoLast();
          }
          return;
        }

        if (e.button !== 0 || !pointerDownPos) return;
        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        pointerDownPos = null;
        if (moved >= 5 || isCurrently3D()) return;

        const cursor = bridge.lastCursorMm;
        if (!cursor) return;
        const rect = syncSvgRect();
        const pxPerMm = getPxPerMm(rect);
        const activeSide = bridge.isTopView ? "T" : "B";
        const useAlt = e.altKey || altDown;

        // Smart Circle Mode
        if (toolMode === "circle") {
          if (circle3Pts.length > 0 || circleHoverIntent === "edge") {
            const cIdx = getCircleIndex();
            const edgePt = snapToCircleEdgeMm(cIdx, cursor.x, cursor.y, activeSide, pxPerMm, {
              autoSnap: snapCircleEdge,
              altKey: useAlt,
              rangePx: snapRangePx
            });
            const usePad = (!edgePt.snapped && snapPad && !useAlt) ? lastPadSnap : null;
            const picked = edgePt.snapped
              ? { x: edgePt.x, y: edgePt.y, snapped: true, layerLabel: edgePt.circle ? edgePt.circle.label : "" }
              : (usePad
                  ? { x: usePad.x, y: usePad.y, snapped: true, layerLabel: usePad.kind }
                  : { x: cursor.x, y: cursor.y, snapped: false, layerLabel: "" });
            if (circle3Pts.length < 2) {
              circle3Pts.push(picked);
              scheduleDraw(false);
            } else {
              const cc = computeCircumcircleMm(circle3Pts[0], circle3Pts[1], picked);
              if (!cc) {
                ui.toast("三点几乎共线，请换一个圆周位置点第 3 点");
                return;
              }
              const allPts = [...circle3Pts, picked];
              const snapLabel = allPts.find((p) => p.layerLabel)?.layerLabel;
              const rec = {
                id: `c_${Date.now()}_${nextOrder}`,
                order: nextOrder++,
                cx: cc.cx, cy: cc.cy, r: cc.r,
                color: CIRCLE_PALETTE[pinnedCircles.length % CIRCLE_PALETTE.length],
                mode: "3pt",
                label: snapLabel ? `3点·${snapLabel}` : "3点圆",
                pts: allPts
              };
              pinnedCircles.push(rec);
              circle3Pts = [];
              annotationsVisible = true;
              updateDockBadge();
              syncListCard();
              scheduleDraw(false);
              ui.toast(`3点定圆：Ø ${formatDiaVal(cc.r * 2, coordUnit)}${reportConcentricRingHint()}`);
            }
            return;
          }

          if (circleHoverIntent === "inside" && hoverCircleStack.length) {
            const chosen = hoverCircleStack[Math.min(hoverCircleIdx, hoverCircleStack.length - 1)];
            const rec = {
              id: `c_${Date.now()}_${nextOrder}`,
              order: nextOrder++,
              cx: chosen.cx, cy: chosen.cy, r: chosen.r,
              color: CIRCLE_PALETTE[pinnedCircles.length % CIRCLE_PALETTE.length],
              mode: "auto",
              label: chosen.label,
              pts: null
            };
            pinnedCircles.push(rec);
            annotationsVisible = true;
            updateDockBadge();
            syncListCard();
            scheduleDraw(false);
            ui.toast(`已吸圆 ${chosen.label} · Ø ${formatDiaVal(chosen.r * 2, coordUnit)}${reportConcentricRingHint()}`);
            return;
          }

          // Clicked non-circle board area -> auto-switch to Distance mode & immediately drop start point!
          const startPt = (snapPad && !useAlt && lastPadSnap)
            ? { x: lastPadSnap.x, y: lastPadSnap.y, label: lastPadSnap.kind }
            : { x: cursor.x, y: cursor.y, label: "起点" };
          toolMode = "dist";
          circle3Pts = [];
          hoverCircleStack = [];
          hoverCircleAnchor = null;
          circleHoverIntent = "none";
          lastCircleEdgeSnap = null;
          draftStartMm = startPt;
          syncModeButtons();
          scheduleDraw(false);
          ui.toast(`已自动切换为测距起点${startPt.label !== "起点" ? `（${startPt.label}）` : ""}`);
          return;
        }

        // Standard Multi-Color 2-Point Distance Mode (with Continuous Pad Snap + Ortho Snap)
        const activePad = (snapPad && !useAlt) ? lastPadSnap : null;
        if (!draftStartMm) {
          const sp = activePad || cursor;
          draftStartMm = { x: sp.x, y: sp.y, label: activePad ? activePad.kind : "起点" };
          scheduleDraw(false);
        } else {
          const snapped = activePad
            ? { x: activePad.x, y: activePad.y, snap: "PAD", padKind: activePad.kind }
            : snapMeasurePointMm(draftStartMm, cursor, pxPerMm, {
                autoSnap: snapOrtho,
                shiftKey: e.shiftKey || shiftDown,
                altKey: useAlt,
                rangePx: snapRangePx
              });
          const seq = nextSeq++;
          const colorIdx = seq - 1;
          const rec = {
            id: `m_${Date.now()}_${seq}`,
            seq,
            order: nextOrder++,
            colorIdx,
            start: { x: draftStartMm.x, y: draftStartMm.y },
            end: snapped
          };
          measurements.push(rec);
          draftStartMm = null;
          annotationsVisible = true;

          const d = formatCoordData(rec.end, rec.start, coordUnit);
          const pal = getPaletteByIdx(colorIdx);
          updateDockBadge();
          syncListCard();
          scheduleDraw(false);
          ui.toast(`已留存 #${seq} (${pal.name})：${d.distStr} ${d.unit}${snapped.padKind ? ` · ${snapped.padKind}` : ""} · 右键撤回`);
        }
      }

      function onCanvasPointerCancel() {
        pointerDownPos = null;
        rightDownPos = null;
      }

      function onCanvasPointerMove(e) {
        if (isCurrently3D()) return;
        if (e.buttons !== 0 && shouldRenderOverlay()) scheduleDraw(true);
      }

      function onCanvasWheelCapture(e) {
        if (isCurrently3D()) return;
        if (pickingActive && toolMode === "circle" && circle3Pts.length === 0 && circleHoverIntent === "inside" && hoverCircleStack.length >= 2 && !e.ctrlKey) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const step = e.deltaY < 0 ? 1 : -1;
          const nextIdx = Math.max(0, Math.min(hoverCircleStack.length - 1, hoverCircleIdx + step));
          if (nextIdx !== hoverCircleIdx) {
            hoverCircleIdx = nextIdx;
            scheduleDraw(false);
          }
          return;
        }
        if (shouldRenderOverlay()) scheduleDraw(true);
      }

      function onCanvasContextMenu(e) {
        if (pickingActive && !isCurrently3D() && (circle3Pts.length > 0 || draftStartMm || totalSavedCount() > 0 || (Date.now() - rightClickUndoAt) < 400)) {
          e.preventDefault();
        }
      }

      function attachCanvas(canvas) {
        if (boundCanvas === canvas) return;
        detachCanvas();
        if (!canvas) return;
        boundCanvas = canvas;
        canvas.addEventListener("pointerdown", onCanvasPointerDown, true);
        canvas.addEventListener("pointerup", onCanvasPointerUp, true);
        canvas.addEventListener("pointercancel", onCanvasPointerCancel, true);
        canvas.addEventListener("pointermove", onCanvasPointerMove, true);
        canvas.addEventListener("wheel", onCanvasWheelCapture, { capture: true, passive: false });
        canvas.addEventListener("contextmenu", onCanvasContextMenu, true);

        if (typeof ResizeObserver === "function") {
          resizeObserver = new ResizeObserver(() => {
            if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);
          });
          resizeObserver.observe(canvas);
        }
        if (pickingActive && !isCurrently3D()) canvas.style.cursor = "crosshair";
      }

      function detachCanvas() {
        if (!boundCanvas) return;
        boundCanvas.removeEventListener("pointerdown", onCanvasPointerDown, true);
        boundCanvas.removeEventListener("pointerup", onCanvasPointerUp, true);
        boundCanvas.removeEventListener("pointercancel", onCanvasPointerCancel, true);
        boundCanvas.removeEventListener("pointermove", onCanvasPointerMove, true);
        boundCanvas.removeEventListener("wheel", onCanvasWheelCapture, true);
        boundCanvas.removeEventListener("contextmenu", onCanvasContextMenu, true);
        if (boundCanvas.style.cursor === "crosshair") boundCanvas.style.cursor = "";
        boundCanvas = null;
        if (resizeObserver) {
          resizeObserver.disconnect();
          resizeObserver = null;
        }
      }

      function onKeyDown(e) {
        if (!pickingActive || isCurrently3D()) return;
        if (e.key === "Shift" && !shiftDown) {
          shiftDown = true;
          if (draftStartMm) scheduleDraw(false);
        }
        if (e.key === "Alt" && !altDown) {
          altDown = true;
          scheduleDraw(false);
        }
        if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "d" || e.key === "D")) {
          const tag = (document.activeElement && document.activeElement.tagName) || "";
          if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
            e.preventDefault();
            e.stopPropagation();
            setToolMode(toolMode === "dist" ? "circle" : "dist");
            return;
          }
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
          if (circle3Pts.length > 0 || draftStartMm || totalSavedCount() > 0) {
            e.preventDefault();
            e.stopPropagation();
            undoLast();
          }
        }
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          if (snapMenu.classList.contains("open")) {
            snapMenu.classList.remove("open");
            return;
          }
          if (circle3Pts.length > 0) {
            circle3Pts = [];
            scheduleDraw(false);
            ui.toast("已取消当前 3 点取点（再按 Esc 结束取点）");
          } else if (draftStartMm) {
            draftStartMm = null;
            scheduleDraw(false);
            ui.toast("已取消当前未完成起点（再按 Esc 结束取点）");
          } else {
            deactivatePicking({ clearAll: false });
          }
        }
      }

      function onKeyUp(e) {
        if (e.key === "Shift" && shiftDown) {
          shiftDown = false;
          if (pickingActive && !isCurrently3D() && draftStartMm) scheduleDraw(false);
        }
        if (e.key === "Alt" && altDown) {
          altDown = false;
          if (pickingActive && !isCurrently3D()) scheduleDraw(false);
        }
      }

      function onWindowBlur() {
        pointerDownPos = null;
        rightDownPos = null;
        shiftDown = false;
        altDown = false;
      }

      function onWindowResize() {
        if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);
      }

      window.addEventListener("keydown", onKeyDown, true);
      window.addEventListener("keyup", onKeyUp);
      window.addEventListener("blur", onWindowBlur);
      window.addEventListener("resize", onWindowResize);

      syncModeButtons();
      attachCanvas(bridge.getCanvas());
      const offCanvas = bus.on("engine:canvasChanged", (c) => attachCanvas(c));
      const offMouse = bus.on("engine:mouseMoved", () => {
        if (pickingActive && !isCurrently3D()) scheduleDraw(false);
      });
      const offCam = bus.on("engine:cameraUpdate", () => {
        if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);
      });
      const offWeb = bus.on("data:web", () => {
        circleIndexCache = { textRef: null, data: null };
        padIndexCache = { textRef: null, data: null };
      });
      const offMode = bus.on("camera:mode", (ev) => {
        if (ev && ev.is2D === false) enter3DSuspend({ silent: false });
        else if (ev && ev.is2D === true) onReturnTo2D();
      });
      const offSide = bus.on("camera:side", () => {
        if (!isCurrently3D() && shouldRenderOverlay()) {
          cachedCamBBox = null;
          scheduleDraw(true);
        }
      });

      return {
        isActive: () => pickingActive,
        activate: () => activatePicking(),
        deactivate: (opts) => deactivatePicking(opts),
        toggle: () => (pickingActive ? deactivatePicking({ clearAll: false }) : activatePicking()),
        clearAll: () => clearAllMeasurements(),
        getMeasurements: () => measurements.slice(),
        getCircles: () => pinnedCircles.slice(),
        destroy() {
          clearModeSettleTimers();
          if (renderRaf) { cancelAnimationFrame(renderRaf); renderRaf = 0; }
          if (bboxRaf) { cancelAnimationFrame(bboxRaf); bboxRaf = 0; }
          deactivatePicking({ clearAll: true, silent: true });
          detachCanvas();
          offCanvas();
          offMouse();
          offCam();
          offWeb();
          offMode();
          offSide();
          document.removeEventListener("pointerdown", onDocPointerDown, true);
          window.removeEventListener("keydown", onKeyDown, true);
          window.removeEventListener("keyup", onKeyUp);
          window.removeEventListener("blur", onWindowBlur);
          window.removeEventListener("resize", onWindowResize);
          svgEl.remove();
          hudEl.remove();
          listCardEl.remove();
        }
      };
    }
  };

  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === "function") {
    global.DFMPlatform.definePlugin(measureModuleDef);
  } else if (global.DFMPlatform && typeof global.DFMPlatform.registerModule === "function") {
    global.DFMPlatform.registerModule(measureModuleDef);
  } else {
    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];
    global.__DFM_PENDING_MODULES__.push(measureModuleDef);
  }
})(window);
  };
  factories["hide-tht"] = function (window) {
/**
 * SMT DFM Platform Module: Hide THT / Through-Hole Components Only (v1.0.0 · SDK v1)
 * - One-click hides ONLY THT / Wave / Manual / DIP plug-in components while keeping SMT visible
 * - Works on JLC ERP (React Context / loadData / engine RPC) and local render_preview.html
 * - Zero Emoji, pure hand-drawn SVG icon, custom Amber Stripes 3D Trophy Pedestal
 */
(function (global) {
  "use strict";

  const pluginSpec = {
    apiVersion: 1,
    id: "hide-tht",
    name: "仅隐藏插件",
    shortName: "藏插件",
    version: "1.0.0",
    category: "视图过滤",
    author: "SMT DFM Team",
    shortcut: "H",
    defaultEnabled: true,
    description: "一键仅隐藏所有 THT 波峰焊 / 插装 / 插件器件，保留全部 SMT 贴片器件可见，方便专注检查贴片布局与极性。",
    highlights: [
      "精准识别 THT 波峰焊 / 插装 / 手焊插件，隐藏时绝不影响 SMT 贴片显示",
      "支持快捷键 H 一键快速切换，悬浮条角标实时显示已隐藏插件数量",
      "兼容 3D 与 2D 视图，停用或卸载插件时自动恢复全部被隐藏的插件"
    ],
    usage: [
      "1. 点击右侧悬浮条图标或按快捷键 H，一键仅隐藏全部插件器件",
      "2. 再次点击或按 H，立即恢复全部插件显示"
    ],
    tags: ["仅隐藏插件", "THT", "SMT专注", "快捷键 H"],
    // Hand-drawn SVG: Through-hole component with diagonal hide slash (ZERO Emoji!)
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="9" rx="2"></rect><line x1="9" y1="13" x2="9" y2="20"></line><line x1="15" y1="13" x2="15" y2="20"></line><line x1="3" y1="3" x2="21" y2="21"></line></svg>`,

    // Custom 3D Trophy Showcase Pedestal (Amber Industrial Stripes!)
    pedestal: {
      preset: "gallery-white",
      depth: 48,
      thickness: 38,
      plaqueText: "THT FILTER",
      pattern: "stripes"
    },

    mount(ctx) {
      let hidingPlugins = false;
      let hiddenIds = [];

      function getLocalCheckbox() {
        const el = document.getElementById("chk-hide-plugin");
        return el && el.type === "checkbox" ? el : null;
      }

      async function applyHide(hide) {
        // 1. Local render_preview.html native sync path
        const localChk = getLocalCheckbox();
        if (localChk) {
          hidingPlugins = Boolean(hide);
          if (localChk.checked !== hidingPlugins) {
            localChk.checked = hidingPlugins;
            if (typeof localChk.onchange === "function") {
              await localChk.onchange();
            } else {
              localChk.dispatchEvent(new Event("change", { bubbles: true }));
            }
          }
          ctx.ui.setButtonActive(hidingPlugins);
          return;
        }

        // 2. JLC ERP 3D/2D Engine path (via SDK bridge.getComponents + setModelsVisible)
        if (hide) {
          const comps = ctx.bridge.getComponents();
          const pluginIds = comps
            .filter((c) => c && c.isPlugin && c.uniqueId)
            .map((c) => c.uniqueId);

          if (pluginIds.length === 0) {
            ctx.ui.toast(
              comps.length === 0
                ? "暂未检测到器件清单，请等待 ERP 3D 模型加载完成后重试"
                : "当前板子未检测到 THT / 插装插件器件（均为 SMT 贴片）"
            );
            hidingPlugins = false;
            ctx.ui.setButtonActive(false);
            ctx.ui.setButtonBadge(0);
            return;
          }

          await ctx.bridge.setModelsVisible(pluginIds, false);
          hiddenIds = pluginIds;
          hidingPlugins = true;
          ctx.ui.setButtonActive(true);
          ctx.ui.setButtonBadge(pluginIds.length);
          ctx.ui.toast(`已仅隐藏 ${pluginIds.length} 个插件器件（保留 SMT 贴片显示）`);
        } else {
          const toRestore = hiddenIds.slice();
          if (toRestore.length === 0) {
            const comps = ctx.bridge.getComponents();
            for (const c of comps) {
              if (c && c.isPlugin && c.uniqueId) toRestore.push(c.uniqueId);
            }
          }
          if (toRestore.length > 0) {
            await ctx.bridge.setModelsVisible(toRestore, true);
          }
          hiddenIds = [];
          hidingPlugins = false;
          ctx.ui.setButtonActive(false);
          ctx.ui.setButtonBadge(0);
          ctx.ui.toast(toRestore.length > 0 ? `已恢复显示 ${toRestore.length} 个插件器件` : "已恢复全部器件显示");
        }
      }

      // If ERP reloads board data while hide-tht is active, re-apply automatically
      ctx.on("data:web", () => {
        if (hidingPlugins) {
          setTimeout(() => applyHide(true), 600);
        }
      });

      // Cleanup: restore hidden THT components if plugin is disabled or uninstalled
      ctx.onDispose(() => {
        if (hidingPlugins && hiddenIds.length > 0) {
          ctx.bridge.setModelsVisible(hiddenIds, true).catch(() => {});
        }
        hidingPlugins = false;
        hiddenIds = [];
      });

      return {
        isActive: () => hidingPlugins,
        activate: () => applyHide(true),
        deactivate: () => applyHide(false),
        toggle: () => applyHide(!hidingPlugins)
      };
    }
  };

  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === "function") {
    global.DFMPlatform.definePlugin(pluginSpec);
  } else {
    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];
    global.__DFM_PENDING_MODULES__.push(pluginSpec);
  }
})(window);
  };
  factories["bom-lcsc"] = function (window) {
/**
 * SMT DFM Platform Module: BOM LCSC C-Code Click-to-Copy & Double-Click-to-Open (v1.0.0 · SDK v1)
 * - Single-click any C-code (e.g. C1525, C2906291) in the BOM table -> copies to clipboard
 * - Double-click any C-code -> opens the corresponding LCSC Mall product page in a new tab
 * - 100% React virtual-scroll safe: never mutates child text nodes inside ERP table cells!
 * - Zero Emoji, hand-drawn SVG icon, custom Emerald Circuit 3D Trophy Pedestal
 */
(function (global) {
  "use strict";

  const LCSC_RE = /^C\d{2,}$/i;

  async function copyTextReliable(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function extractCodeFromCell(el) {
    if (!el || !el.textContent) return "";
    if (el.closest && (el.closest("#dfm-platform-root") || el.closest(".lcsc-code-chip"))) return "";
    const txt = el.textContent.trim();
    if (!LCSC_RE.test(txt)) return "";
    const norm = txt.toUpperCase();
    return norm === "C00000" ? "" : norm;
  }

  const pluginSpec = {
    apiVersion: 1,
    id: "bom-lcsc",
    name: "BOM C编号快查",
    shortName: "C编号",
    version: "1.0.0",
    category: "BOM 效率",
    author: "SMT DFM Team",
    shortcut: "",
    defaultEnabled: true,
    description: "自动识别 BOM 表中的立创商城 C 编号：单击静默复制编号到剪贴板，双击直接跳转立创商城对应器件详情页。",
    highlights: [
      "BOM 表格内任意 C 编号单击即复制，带绿色反馈与提示，不误跳网页",
      "双击 C 编号直达立创商城对应器件页（so.szlcsc.com）",
      "零侵入兼容 ERP 虚拟滚动表格，不破坏 React 节点与原表排版"
    ],
    usage: [
      "1. 安装启用后自动生效（点击悬浮条图标可临时开关增强模式）",
      "2. 在 BOM 表格中单击 C 编号复制，双击打开立创商城器件页"
    ],
    tags: ["BOM", "C编号", "单击复制", "立创商城"],
    // Hand-drawn SVG: Chip / Barcode + External Link (ZERO Emoji!)
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="14" height="14" rx="2"></rect><path d="M10.5 9.5a2.5 2.5 0 1 0 0 5"></path><path d="M15 9l6-6"></path><polyline points="16 3 21 3 21 8"></polyline></svg>`,

    // Custom 3D Trophy Showcase Pedestal (Emerald PCB Circuit!)
    pedestal: {
      preset: "gallery-white",
      depth: 46,
      thickness: 38,
      plaqueText: "LCSC BOM",
      pattern: "circuit"
    },

    mount(ctx) {
      let enabled = ctx.storage.get("active", true) !== false;
      let clickTimer = 0;
      let scanTimer = 0;

      function clearDecorations() {
        for (const el of document.querySelectorAll(".dfmp-lcsc-cell")) {
          el.classList.remove("dfmp-lcsc-cell", "dfmp-lcsc-copied");
          el.removeAttribute("data-dfmp-lcsc");
        }
      }

      function scanBomCells() {
        if (!enabled) return;
        const cells = document.querySelectorAll(
          '[class*="dfm_table_body_td"], table td, [role="gridcell"]'
        );
        for (const cell of cells) {
          // Only decorate leaf/simple cells without nested inputs/selects to keep React DOM 100% safe
          if (cell.querySelector("input, select, button, .lcsc-code-chip")) continue;
          const code = extractCodeFromCell(cell);
          if (code) {
            if (cell.getAttribute("data-dfmp-lcsc") !== code) {
              cell.setAttribute("data-dfmp-lcsc", code);
              cell.classList.add("dfmp-lcsc-cell");
              cell.title = `单击复制 ${code} · 双击跳转立创商城器件页`;
            }
          } else if (cell.classList.contains("dfmp-lcsc-cell")) {
            cell.classList.remove("dfmp-lcsc-cell", "dfmp-lcsc-copied");
            cell.removeAttribute("data-dfmp-lcsc");
          }
        }
      }

      function scheduleScan() {
        if (!enabled || scanTimer) return;
        scanTimer = setTimeout(() => {
          scanTimer = 0;
          scanBomCells();
        }, 160);
      }

      function resolveTargetCell(target) {
        if (!target || typeof target.closest !== "function") return null;
        if (target.closest("#dfm-platform-root") || target.closest(".lcsc-code-chip")) return null;
        const decorated = target.closest(".dfmp-lcsc-cell[data-dfmp-lcsc]");
        if (decorated) {
          const code = extractCodeFromCell(decorated);
          return code ? { el: decorated, code } : null;
        }
        const td = target.closest('[class*="dfm_table_body_td"], td, [role="gridcell"]');
        if (td && !td.querySelector("input, select, button, .lcsc-code-chip")) {
          const code = extractCodeFromCell(td);
          if (code) return { el: td, code };
        }
        return null;
      }

      function onDocClick(e) {
        if (!enabled || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const hit = resolveTargetCell(e.target);
        if (!hit) return;
        e.stopPropagation();
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => {
          clickTimer = 0;
          hit.el.classList.add("dfmp-lcsc-copied");
          ctx.ui.toast(`已复制 ${hit.code}（双击跳转立创商城）`, 2200);
          copyTextReliable(hit.code).catch(() => {});
          setTimeout(() => hit.el.classList.remove("dfmp-lcsc-copied"), 950);
        }, 220);
      }

      function onDocDblClick(e) {
        if (!enabled) return;
        const hit = resolveTargetCell(e.target);
        if (!hit) return;
        e.stopPropagation();
        e.preventDefault();
        clearTimeout(clickTimer);
        clickTimer = 0;
        const url = `https://so.szlcsc.com/global.html?k=${encodeURIComponent(hit.code)}`;
        window.open(url, "_blank", "noopener,noreferrer");
        ctx.ui.toast(`正在立创商城打开 ${hit.code}`, 2200);
      }

      document.addEventListener("click", onDocClick, true);
      document.addEventListener("dblclick", onDocDblClick, true);

      const mo = new MutationObserver(() => scheduleScan());
      if (document.body) {
        mo.observe(document.body, { childList: true, subtree: true });
      }

      ctx.onDispose(() => {
        clearTimeout(clickTimer);
        clearTimeout(scanTimer);
        document.removeEventListener("click", onDocClick, true);
        document.removeEventListener("dblclick", onDocDblClick, true);
        mo.disconnect();
        clearDecorations();
      });

      function setEnabledState(next) {
        enabled = Boolean(next);
        ctx.storage.set("active", enabled);
        ctx.ui.setButtonActive(enabled);
        if (enabled) {
          scanBomCells();
          ctx.ui.toast("已开启 BOM C编号快捷复制/跳转（单击复制 · 双击跳立创商城）");
        } else {
          clearDecorations();
          ctx.ui.toast("已暂停 BOM C编号快捷增强");
        }
      }

      ctx.ui.setButtonActive(enabled);
      if (enabled) scheduleScan();

      return {
        isActive: () => enabled,
        activate: () => setEnabledState(true),
        deactivate: () => setEnabledState(false),
        toggle: () => setEnabledState(!enabled)
      };
    }
  };

  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === "function") {
    global.DFMPlatform.definePlugin(pluginSpec);
  } else {
    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];
    global.__DFM_PENDING_MODULES__.push(pluginSpec);
  }
})(window);
  };
  factories["erp-date-guard"] = function (window) {
/**
 * SMT DFM Platform Module: 更好的ERP (Better ERP · v2.2.0 · SDK v1)
 * 1. Date-Range Auto-Guard & Native Left-Sidebar Quick Shifter:
 *    - Auto-aligns date-range search fields (确认时间 / 交期) whenever span > 3 months
 *    - Embeds shortcuts natively into the LEFT sidebar of Element UI's date-picker popup on click (zero hover clutter)
 *    - One-click "清除起止时间" clears both start & end together
 * 2. Order Detail Page 3-Layer UI Redesign (Zero Vue DOM Breakage, Zero Network Requests):
 *    - Layer 1 [功能区]: Order hero bar + all native order action buttons (live click-proxied) + PCB/钢网/跨页快捷超链接 (auto-detects page tabs + customizable URL templates)
 *    - Layer 2 [订单详情区]: Highlighted 订单备注/个性化需求 + clean structured core engineering & production spec grid
 *    - Layer 3 [次要数据区]: Default-collapsed secondary info (联系人/电话/流水线进板/返单/X-ray 等) with live sync
 * - Zero Emoji, pure hand-drawn SVG icons, self-contained CSS + --dfmp-* theme compatibility
 */
(function (global) {
  "use strict";

  const MS_PER_DAY = 86400000;

  // Hand-drawn inline SVG icons (zero Emoji policy!)
  const B_ICONS = {
    main: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"></rect><line x1="3" y1="9.5" x2="21" y2="9.5"></line><line x1="9" y1="9.5" x2="9" y2="20"></line><polyline points="12.5 14.5 14.3 16.3 17.8 12.8"></polyline></svg>`,
    prev: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>`,
    next: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
    clear: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    bolt: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    doc: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
    layers: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`,
    link: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`,
    chevDown: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`,
    copy: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
    settings: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
    pcb: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><circle cx="15.5" cy="15.5" r="1.5"></circle><path d="M10 8.5h4.5a1 1 0 0 1 1 1V14"></path></svg>`,
    stencil: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><rect x="7" y="8" width="4" height="3" rx="0.5"></rect><rect x="13" y="8" width="4" height="3" rx="0.5"></rect><rect x="7" y="13" width="4" height="3" rx="0.5"></rect><rect x="13" y="13" width="4" height="3" rx="0.5"></rect></svg>`,
    table: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"></rect><line x1="3" y1="10" x2="21" y2="10"></line><line x1="3" y1="15" x2="21" y2="15"></line><line x1="9" y1="4" x2="9" y2="20"></line></svg>`,
    alert: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><circle cx="12" cy="17" r="0.8" fill="currentColor"></circle></svg>`
  };

  // Default cross-module quick links (supports {smtOrder}, {pcbOrder}, {customerCode}; editable in UI without hardcoding guessing!)
  const DEFAULT_QUICK_LINKS = [
    { id: "pcb", label: "PCB 订单", icon: "pcb", matchTab: /PCB|板厂|工程资料|拼版/i, url: "https://mh.jlcerp.com/#/sub-app?page=https%3A%2F%2Fnw.jlcerp.com%2Fpcb%2Findex.html%23%2Forder%3ForderCode%3D{pcbOrder}" },
    { id: "stencil", label: "钢网管理", icon: "stencil", matchTab: /钢网|开孔|治具/i, url: "https://mh.jlcerp.com/#/sub-app?page=https%3A%2F%2Fnw.jlcerp.com%2Fengineering%2Fsmt%2Findex.html%23%2FsmtEngineering%2Fstencil%3FsmtOrderCode%3D{smtOrder}" },
    { id: "dfm3d", label: "3D DFM 预览", icon: "layers", matchTab: /DFM|3D/i, url: "https://nw.jlcerp.com/dfm/index.html?smtOrderCode={smtOrder}" },
    { id: "submit", label: "提交工厂列表", icon: "link", matchTab: /提交工厂/i, url: "https://mh.jlcerp.com/#/sub-app?page=https%3A%2F%2Fnw.jlcerp.com%2Fengineering%2Fsmt%2Findex.html%23%2FsmtEngineering%2FsubmitToFactory" }
  ];

  // Field classification rules for the 3-layer Order Detail redesign
  // Layer 1 (功能区): Action-heavy rows whose buttons are promoted to the top Action Hub
  const ACTION_ONLY_LABELS = new Set([
    "BOM清单", "DFM结果", "个性化服务详情", "交期变更原因",
    "坐标文件", "SMT病历单", "QC记录", "PCB拼版方式", "PCB工程文件"
  ]);

  // Layer 2 (订单详情区): Core engineering / production specs engineers read on every order
  const PRIMARY_DETAIL_ORDER = [
    "贴片数量", "工艺路径", "贴片层(SMT)", "装配位置", "插件层(THT)", "手焊层",
    "SMT主要焊料", "是否开治具", "板子尺寸", "板材类型", "板子层数", "板子厚度",
    "焊盘喷镀", "坐标拼版方式", "元器件总数", "元器件焊点", "交期修改",
    "生产确认状态", "客户编号", "PCB订单编号"
  ];
  const PRIMARY_DETAIL_SET = new Set(PRIMARY_DETAIL_ORDER);

  // Highlighted notice rows inside Layer 2
  const NOTICE_LABELS = new Set(["个性化需求", "订单备注"]);

  // Layer 3 (次要数据区): Default-collapsed low-frequency fields
  const SECONDARY_DETAIL_ORDER = [
    "订单联系人", "订单联系电话", "技术联系人", "技术联系电话",
    "贴片流水线进板尺寸", "是否为返单", "是否有X-ray"
  ];

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normLabel(raw) {
    return String(raw || "").replace(/[\r\n\t]+/g, "").replace(/\s+/g, "").replace(/[:：]+$/g, "").trim();
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  }

  async function copyTextReliable(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function parseDateText(raw) {
    const s = String(raw || "").trim();
    if (!s) return null;
    const m = s.match(/^(\d{4})([-/])(\d{1,2})\2(\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/);
    if (!m) return null;
    const y = parseInt(m[1], 10);
    const mo = parseInt(m[3], 10);
    const da = parseInt(m[4], 10);
    if (y < 2000 || y > 2100 || mo < 1 || mo > 12 || da < 1 || da > 31) return null;
    const hh = m[5] !== undefined ? parseInt(m[5], 10) : 0;
    const mm = m[6] !== undefined ? parseInt(m[6], 10) : 0;
    const ss = m[7] !== undefined ? parseInt(m[7], 10) : 0;
    const dt = new Date(y, mo - 1, da, hh, mm, ss, 0);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== da) return null;
    return {
      date: dt,
      sep: m[2],
      hasTime: m[5] !== undefined,
      hasSeconds: m[7] !== undefined,
      timeSuffix: m[5] !== undefined
        ? (m[7] !== undefined ? `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}` : `${pad2(hh)}:${pad2(mm)}`)
        : ""
    };
  }

  function formatDateLike(date, templateMeta, isEnd) {
    const sep = (templateMeta && templateMeta.sep) || "-";
    const base = `${date.getFullYear()}${sep}${pad2(date.getMonth() + 1)}${sep}${pad2(date.getDate())}`;
    if (templateMeta && templateMeta.hasTime) {
      const defTime = isEnd ? (templateMeta.hasSeconds ? "23:59:59" : "23:59") : (templateMeta.hasSeconds ? "00:00:00" : "00:00");
      return `${base} ${templateMeta.timeSuffix || defTime}`;
    }
    return base;
  }

  function addDays(date, deltaDays) {
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + deltaDays);
    return d;
  }

  function addCalendarMonthsSafe(date, deltaMonths) {
    const origDay = date.getDate();
    const target = new Date(date.getFullYear(), date.getMonth() + deltaMonths, 1, date.getHours(), date.getMinutes(), date.getSeconds(), 0);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(origDay, lastDay));
    return target;
  }

  function diffDaysCalendar(startDate, endDate) {
    return Math.round((startOfDay(endDate).getTime() - startOfDay(startDate).getTime()) / MS_PER_DAY);
  }

  function exceedsMaxSpan(startDate, endDate, spanMode) {
    if (spanMode === "3months") {
      const limit = addCalendarMonthsSafe(startOfDay(startDate), 3);
      return startOfDay(endDate).getTime() > limit.getTime();
    }
    const limitDays = spanMode === "90d" ? 90 : 89;
    return diffDaysCalendar(startDate, endDate) > limitDays;
  }

  function computeAlignedEnd(startDate, spanMode, allowFuture) {
    let target;
    if (spanMode === "3months") {
      target = addDays(addCalendarMonthsSafe(startOfDay(startDate), 3), -1);
    } else {
      const limitDays = spanMode === "90d" ? 90 : 89;
      target = addDays(startOfDay(startDate), limitDays);
    }
    const today = startOfDay(new Date());
    if (!allowFuture && startOfDay(startDate).getTime() <= today.getTime() && target.getTime() > today.getTime()) {
      target = today;
    }
    return target;
  }

  function computeAlignedStart(endDate, spanMode) {
    if (spanMode === "3months") {
      return addDays(addCalendarMonthsSafe(startOfDay(endDate), -3), 1);
    }
    const limitDays = spanMode === "90d" ? 90 : 89;
    return addDays(startOfDay(endDate), -limitDays);
  }

  function setNativeInputValue(inp, val) {
    if (!inp) return;
    try {
      const proto = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value");
      if (proto && typeof proto.set === "function") proto.set.call(inp, val);
      else inp.value = val;
    } catch {
      inp.value = val;
    }
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function adaptFrameworkDateVal(sampleVal, dateObj, formattedStr) {
    if (sampleVal instanceof Date) return new Date(dateObj.getTime());
    if (sampleVal && typeof sampleVal === "object") {
      if (typeof sampleVal.clone === "function" && (sampleVal._isAMomentObject || sampleVal.$d instanceof Date)) {
        try {
          if (typeof sampleVal.year === "function" && typeof sampleVal.month === "function" && typeof sampleVal.date === "function") {
            return sampleVal.clone().year(dateObj.getFullYear()).month(dateObj.getMonth()).date(dateObj.getDate());
          }
        } catch {}
      }
    }
    return formattedStr;
  }

  function findVue2DatePickerVm(el) {
    let cur = el;
    for (let depth = 0; cur && depth < 7; depth++, cur = cur.parentElement) {
      const vm = cur.__vue__;
      if (!vm) continue;
      const name = String((vm.$options && (vm.$options.name || vm.$options._componentTag)) || "");
      if (/date|picker|range/i.test(name) || typeof vm.emitInput === "function" || Array.isArray(vm.value)) {
        return vm;
      }
    }
    return null;
  }

  function findVue3DatePickerComp(el) {
    let cur = el;
    for (let depth = 0; cur && depth < 7; depth++, cur = cur.parentElement) {
      const comp = cur.__vueParentComponent;
      if (!comp) continue;
      const name = String((comp.type && (comp.type.name || comp.type.__name)) || "");
      if (/date|picker|range/i.test(name) && typeof comp.emit === "function") {
        return comp;
      }
    }
    return null;
  }

  function isElementVisible(el) {
    if (!el || !document.contains(el)) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 14) return false;
    const st = getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden" && Number(st.opacity) !== 0;
  }

  function readFieldLabel(container) {
    const formItem = container.closest
      ? container.closest(".el-form-item, .ant-form-item, [class*='form-item'], [class*='search-item']")
      : null;
    if (formItem) {
      const lbl = formItem.querySelector(".el-form-item__label, .ant-form-item-label, label");
      if (lbl && lbl.textContent) {
        const clean = lbl.textContent.replace(/[:：\s*]+$/g, "").replace(/^\*+/, "").trim();
        if (clean) return clean;
      }
    }
    const prev = container.previousElementSibling;
    if (prev && prev.textContent) {
      const clean = prev.textContent.replace(/[:：\s*]+$/g, "").trim();
      if (clean && clean.length <= 14) return clean;
    }
    const inp0 = container.querySelector("input");
    if (inp0 && inp0.placeholder) return inp0.placeholder.trim().slice(0, 12);
    return "日期范围";
  }

  function looksLikeDateInput(inp) {
    if (!inp || inp.tagName !== "INPUT") return false;
    const t = (inp.type || "text").toLowerCase();
    if (t === "date" || t === "datetime-local") return true;
    if (t !== "text" && t !== "search") return false;
    if (parseDateText(inp.value)) return true;
    const ph = String(inp.placeholder || "");
    const cls = String(inp.className || "");
    return /开始|结束|日期|时间|交期|date|time|yyyy/i.test(ph) || /date|range|picker/i.test(cls);
  }

  function findPrimarySearchButton(nearEl) {
    const scope = (nearEl && nearEl.closest && nearEl.closest("form, .el-form, .ant-form, [class*='search'], [class*='filter'], [class*='query']")) || document;
    const btns = Array.from(scope.querySelectorAll("button, .el-button, .ant-btn"));
    const matchText = (b) => {
      const txt = (b.textContent || "").replace(/\s+/g, "").trim();
      return /^(查询|搜索|检索)$/.test(txt);
    };
    const exact = btns.find((b) => isElementVisible(b) && !b.disabled && matchText(b));
    if (exact) return exact;
    if (scope !== document) {
      const globalBtns = Array.from(document.querySelectorAll("button, .el-button, .ant-btn"));
      return globalBtns.find((b) => isElementVisible(b) && !b.disabled && matchText(b)) || null;
    }
    return null;
  }

  function buildShortcutsGroupHtml() {
    return `
      <button type="button" class="dfmp-dg-el-btn" data-dg-act="prev3m" title="起止时间整体往前平移 3 个月">上 3 个月</button>
      <button type="button" class="dfmp-dg-el-btn" data-dg-act="next3m" title="起止时间整体往后平移 3 个月">下 3 个月</button>
      <button type="button" class="dfmp-dg-el-btn" data-dg-act="7d" title="最近 7 天">近 7 天</button>
      <button type="button" class="dfmp-dg-el-btn" data-dg-act="1m" title="最近 1 个月">近 1 个月</button>
      <button type="button" class="dfmp-dg-el-btn" data-dg-act="3m" title="最近 3 个月（合规满窗）">近 3 个月</button>
      <button type="button" class="dfmp-dg-el-btn is-clear" data-dg-act="clear" title="同时清空当前项的开始时间和结束时间">清除起止时间</button>
    `;
  }

  /* ===== Order Detail Table Parser (Zero DOM Mutation of Original Vue Table!) ===== */
  function isActionClickable(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (tag === "A" || tag === "BUTTON") return true;
    const cls = String(el.className || "");
    if (/el-button|el-link|ant-btn|link|btn|click|action/i.test(cls)) return true;
    if (el.getAttribute("role") === "button" || el.hasAttribute("href")) return true;
    try {
      if (getComputedStyle(el).cursor === "pointer") return true;
    } catch {}
    return false;
  }

  function extractCellPayload(valTd) {
    const actions = [];
    const seenEl = new Set();
    const candidates = valTd.querySelectorAll("a, button, .el-button, .el-link, .ant-btn, span, div");
    for (const el of candidates) {
      if (el.children.length > 0 && el.tagName !== "BUTTON" && el.tagName !== "A" && !/el-button|el-link|ant-btn/i.test(String(el.className || ""))) {
        continue;
      }
      if (!isActionClickable(el)) continue;
      // Skip nested spans inside an already-captured button/link
      let parentCaptured = false;
      for (const prev of seenEl) {
        if (prev.contains(el)) { parentCaptured = true; break; }
      }
      if (parentCaptured) continue;
      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt || txt.length > 22) continue;
      seenEl.add(el);
      actions.push({ text: txt, el, isPrimaryBtn: el.tagName === "BUTTON" || /el-button|ant-btn/i.test(String(el.className || "")) });
    }

    // Collect pure display text excluding action button labels so specs stay crisp!
    const clone = valTd.cloneNode(true);
    // Preserve <br> line breaks cleanly before stripping action buttons
    clone.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
    const cloneCands = clone.querySelectorAll("a, button, .el-button, .el-link, .ant-btn");
    cloneCands.forEach((n) => n.remove());
    // Also remove pointer-cursor spans whose text matches an extracted action
    const actionTexts = new Set(actions.map((a) => a.text));
    clone.querySelectorAll("span").forEach((sp) => {
      const t = (sp.textContent || "").replace(/\s+/g, " ").trim();
      if (actionTexts.has(t)) sp.remove();
    });
    const rawText = (clone.textContent || "")
      .replace(/\r/g, "")
      .split("\n")
      .map((s) => s.replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join("\n");

    const fullText = (valTd.textContent || "").replace(/\s+/g, " ").trim();
    return { text: rawText, fullText, actions, td: valTd };
  }

  const KNOWN_DETAIL_LABELS = new Set([
    "SMT订单编号", "SMT主要焊料", "BOM清单", "DFM结果", "订单备注", "工艺路径",
    "个性化需求", "个性化服务详情", "是否开治具", "板材类型", "板子层数",
    "元器件焊点", "板子尺寸", "板子厚度", "焊盘喷镀", "是否为返单", "装配位置",
    "手焊层", "元器件总数", "交期修改", "交期变更原因", "坐标文件", "SMT病历单",
    "QC记录", "贴片流水线进板尺寸", "客户编号", "贴片数量", "PCB订单编号",
    "贴片层(SMT)", "插件层(THT)", "生产确认状态", "PCB拼版方式", "PCB工程文件",
    "坐标拼版方式", "是否有X-ray", "订单联系人", "订单联系电话", "技术联系人", "技术联系电话"
  ]);

  function resolveLabelWithSibling(el, expectedLabel) {
    let cur = el;
    for (let up = 0; cur && up < 5; up++, cur = cur.parentElement) {
      if (cur.closest && cur.closest("#dfm-platform-root, .dfmp-berp-shell")) return null;
      if (normLabel(cur.textContent) !== expectedLabel) break;
      if (cur.nextElementSibling) return cur;
    }
    return null;
  }

  function isFormOrListHeaderEl(el) {
    if (!el || !el.closest) return false;
    if (el.closest("thead, .el-table__header-wrapper, .el-form-item__label, .ant-form-item-label")) return true;
    const tag = el.tagName;
    if (tag === "LABEL" && el.closest(".el-form, .ant-form")) return true;
    return false;
  }

  function getSearchDocuments() {
    const docs = [document];
    try {
      const iframes = document.querySelectorAll("iframe");
      for (const fr of iframes) {
        try {
          const d = fr.contentDocument;
          if (d && d.body && !docs.includes(d)) docs.push(d);
        } catch {}
      }
    } catch {}
    return docs;
  }

  function findAllAnchorCandidates(doc) {
    // Prioritize labels that ONLY appear inside the Order Detail grid (never in search forms or order-list headers!)
    const anchors = [
      "SMT主要焊料", "贴片流水线进板尺寸", "个性化服务详情", "SMT病历单",
      "坐标拼版方式", "元器件焊点", "BOM清单", "SMT订单编号"
    ];
    const nodes = doc.querySelectorAll("td, th, div, span, label, dt, p, li, b, strong");
    const out = [];
    const seen = new Set();
    for (const target of anchors) {
      for (const el of nodes) {
        if (el.closest && el.closest("#dfm-platform-root, .dfmp-berp-shell")) continue;
        if (isFormOrListHeaderEl(el)) continue;
        if (el.children.length > 4) continue;
        if (normLabel(el.textContent) !== target) continue;
        const resolved = resolveLabelWithSibling(el, target);
        if (!resolved || seen.has(resolved) || isFormOrListHeaderEl(resolved)) continue;
        if (!isElementVisible(resolved)) continue;
        seen.add(resolved);
        out.push(resolved);
      }
    }
    return out;
  }

  function countDetailMarkers(text) {
    if (!text) return 0;
    let hits = 0;
    for (const k of KNOWN_DETAIL_LABELS) {
      if (text.includes(k)) hits++;
      if (hits >= 8) return hits;
    }
    return hits;
  }

  function hasForeignPageChrome(el) {
    return Boolean(el && el.querySelector && el.querySelector(".el-pagination, .ant-pagination, .el-table__header-wrapper, .el-form"));
  }

  function collectUnwrappedDetailRows(parentEl, anchorEl) {
    const children = Array.from(parentEl.children);
    const startIdx = children.findIndex((c) => c === anchorEl || c.contains(anchorEl));
    if (startIdx < 0) return null;
    const refChild = children[startIdx];
    if (hasForeignPageChrome(refChild)) return null;
    const refTag = refChild.tagName;
    const refCls = String(refChild.className || "").trim();

    const isDetailSibling = (c) => {
      if (!c || c.id === "dfm-platform-root") return false;
      if (c.classList && (c.classList.contains("dfmp-berp-shell") || c.classList.contains("el-pagination") || c.classList.contains("ant-pagination"))) return false;
      if (hasForeignPageChrome(c)) return false;
      const txt = c.textContent || "";
      if (countDetailMarkers(txt) >= 1) return true;
      if (refCls && c.tagName === refTag && String(c.className || "").trim() === refCls) return true;
      return false;
    };

    const rows = [refChild];
    for (let i = startIdx - 1; i >= 0; i--) {
      if (isDetailSibling(children[i])) rows.unshift(children[i]);
      else break;
    }
    for (let i = startIdx + 1; i < children.length; i++) {
      if (isDetailSibling(children[i])) rows.push(children[i]);
      else break;
    }
    const combinedText = rows.map((r) => r.textContent || "").join(" ");
    return (rows.length >= 3 && countDetailMarkers(combinedText) >= 5) ? rows : null;
  }

  function findOrderDetailContainer() {
    for (const doc of getSearchDocuments()) {
      // 1) Fast path: standard HTML <table> (verify it actually parses >= 5 fields!)
      const tables = doc.querySelectorAll("table");
      for (const tbl of tables) {
        if (tbl.closest && tbl.closest("#dfm-platform-root, .dfmp-berp-shell")) continue;
        if (tbl.closest && tbl.closest(".el-table__header-wrapper")) continue;
        if (tbl.rows.length < 4) continue;
        if (countDetailMarkers(tbl.textContent || "") >= 5 && isElementVisible(tbl)) {
          const testParsed = parseOrderDetailNodes([tbl], null);
          if (testParsed.orderedKeys.length >= 5) {
            return { doc, container: tbl, origNodes: [tbl], anchorEl: null };
          }
        }
      }

      // 2) Universal path: iterate ALL detail-only anchor candidates (never hijacked by search form or list table!)
      const anchors = findAllAnchorCandidates(doc);
      const triedContainers = new Set();
      for (const anchorEl of anchors) {
        let cur = anchorEl.parentElement;
        let best = null;
        let unwrapped = null;
        for (let depth = 0; cur && cur !== doc.body && cur !== doc.documentElement && depth < 14; depth++, cur = cur.parentElement) {
          if (cur.closest && cur.closest("#dfm-platform-root, .dfmp-berp-shell")) { best = null; break; }
          const hits = countDetailMarkers(cur.textContent || "");
          if (hits >= 5) {
            const hasChrome = hasForeignPageChrome(cur);
            if (hasChrome) {
              if (best) break;
              unwrapped = collectUnwrappedDetailRows(cur, anchorEl);
              break;
            }
            best = cur;
            if (hits >= 8) break;
          }
        }
        const candNodes = unwrapped || (best ? [best] : null);
        if (!candNodes || !candNodes.length) continue;
        const keyNode = candNodes[0];
        if (triedContainers.has(keyNode)) continue;
        triedContainers.add(keyNode);
        const testParsed = parseOrderDetailNodes(candNodes, anchorEl);
        if (testParsed.orderedKeys.length >= 5) {
          return { doc, container: keyNode, origNodes: candNodes, anchorEl };
        }
      }
    }
    return null;
  }

  function diagnoseOrderDom() {
    const docs = getSearchDocuments();
    for (let di = 0; di < docs.length; di++) {
      const d = docs[di];
      const tag = di === 0 ? "主文档" : `同源iframe#${di}`;
      const walker = d.createTreeWalker(d.body || d.documentElement, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const t = (node.nodeValue || "").trim();
        if (t === "SMT主要焊料" || t === "BOM清单" || t === "贴片流水线进板尺寸") {
          const el = node.parentElement;
          if (!el || (el.closest && el.closest("#dfm-platform-root, .dfmp-berp-shell"))) continue;
          const p1 = el.parentElement;
          const p2 = p1 && p1.parentElement;
          const desc = (e) => e ? `<${e.tagName.toLowerCase()}${e.className ? "." + String(e.className).trim().split(/\s+/).slice(0, 2).join(".") : ""}>` : "";
          const sib = el.nextElementSibling ? desc(el.nextElementSibling) : "无兄弟";
          return `${tag}找到「${t}」: ${desc(el)}(右邻:${sib}) <- ${desc(p1)} <- ${desc(p2)}`;
        }
      }
    }
    const ifrCount = document.querySelectorAll("iframe").length;
    return `当前文档及同源iframe未见详情文本（页内iframe数:${ifrCount}）`;
  }

  function looksLikeGrayLabelBg(el) {
    try {
      const bg = getComputedStyle(el).backgroundColor || "";
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) return false;
      const r = +m[1], g = +m[2], b = +m[3];
      // Native ERP label cells are light cool-gray (#d8dfe8 ~ #eef2f7), NOT pure white (255,255,255) or transparent
      return (r < 248 || g < 248 || b < 248) && r > 175 && g > 175 && b > 175;
    } catch {
      return false;
    }
  }

  function parseOrderDetailNodes(origNodes, anchorEl) {
    const fields = new Map();
    const orderedKeys = [];
    const nodesList = Array.isArray(origNodes) ? origNodes : [origNodes];

    if (nodesList.length === 1 && nodesList[0].tagName === "TABLE") {
      const tbl = nodesList[0];
      for (const tr of Array.from(tbl.rows)) {
        const cells = Array.from(tr.cells);
        if (cells.length < 2) continue;
        for (let i = 0; i < cells.length - 1; i += 2) {
          const k = normLabel(cells[i].textContent);
          if (!k || k.length > 20) continue;
          const payload = extractCellPayload(cells[i + 1]);
          if (!fields.has(k)) orderedKeys.push(k);
          fields.set(k, { label: k, ...payload });
        }
      }
      // If standard 2-cell pairing succeeded (>= 5 known/clean keys), return directly;
      // otherwise fall through to universal DOM pair extraction (e.g. cell-wrapped <el-descriptions> tables)!
      if (orderedKeys.length >= 5) {
        return { fields, orderedKeys };
      }
      fields.clear();
      orderedKeys.length = 0;
    }

    // Universal DOM pair extraction for <div> / .el-row / .el-col / CSS grid / flex / multi-table / cell-wrapped layouts
    const anchorClass = anchorEl ? String(anchorEl.className || "").trim() : "";
    for (const root of nodesList) {
      const candidates = root.querySelectorAll("td, th, div, span, label, dt, p, li, b, strong");
      for (const el of candidates) {
        if (el.children.length > 4) continue;
        const k = normLabel(el.textContent);
        if (!k || k.length > 18 || fields.has(k)) continue;

        const labelEl = resolveLabelWithSibling(el, k);
        if (!labelEl) continue;
        const valEl = labelEl.nextElementSibling;
        if (!valEl) continue;

        const isKnown = KNOWN_DETAIL_LABELS.has(k);
        const sameClass = Boolean(anchorClass && String(labelEl.className || "").trim() === anchorClass);
        if (!isKnown && !(sameClass && looksLikeGrayLabelBg(labelEl))) continue;
        // Avoid capturing a value cell whose own text accidentally equals a label name
        if (labelEl.previousElementSibling && KNOWN_DETAIL_LABELS.has(normLabel(labelEl.previousElementSibling.textContent))) continue;

        const payload = extractCellPayload(valEl);
        orderedKeys.push(k);
        fields.set(k, { label: k, ...payload });
      }
    }
    return { fields, orderedKeys };
  }

  function buildActionChipLabel(fieldLabel, actText) {
    const a = String(actText || "").trim();
    if (fieldLabel === "个性化服务详情") {
      return a.includes("跳") ? "个性化跳转" : "个性化详情";
    }
    if (/^(查看|下载|编辑|查看详情|点击跳转)$/.test(a)) {
      const shortMap = {
        "DFM结果": "DFM 结果",
        "交期变更原因": "交期变更原因",
        "QC记录": "QC 记录",
        "PCB拼版方式": "PCB 拼版方式",
        "PCB工程文件": "下载 PCB 工程文件",
        "SMT病历单": `SMT 病历单(${a})`
      };
      if (fieldLabel === "PCB工程文件" && a === "下载") return "下载 PCB 工程文件";
      if (shortMap[fieldLabel]) return shortMap[fieldLabel];
      return `${fieldLabel} · ${a}`;
    }
    return a;
  }

  function detectPageNavTargets() {
    const items = [];
    const seen = new Set();
    const els = document.querySelectorAll(".el-tabs__item, .ant-tabs-tab, .el-menu-item, a[href]");
    for (const el of els) {
      if (el.closest && el.closest("#dfm-platform-root, .dfmp-berp-shell, table")) continue;
      if (!isElementVisible(el)) continue;
      const txt = (el.textContent || "").replace(/\s+/g, "").trim();
      if (!txt || txt.length > 14 || seen.has(txt)) continue;
      if (/PCB|钢网|治具|贴片|工程|BOM|DFM|拼版|附件|工单|报废|质检/i.test(txt)) {
        seen.add(txt);
        items.push({ label: txt, el });
      }
    }
    return items;
  }

  const betterErpPlugin = {
    apiVersion: 1,
    id: "erp-date-guard",
    name: "更好的ERP",
    shortName: "更好的ERP",
    version: "2.2.0",
    category: "ERP 效率",
    author: "SMT DFM Team",
    shortcut: "",
    defaultEnabled: true,
    description: "全方位优化嘉立创 ERP 操作体验：① 订单详情页智能分层重构为「功能区（含 PCB/钢网超链接）+ 订单详情区 + 次要数据区（默认折叠）」；② 搜索页日期防呆自动对齐 3 个月并原生融入日历左侧翻窗与一键清除起止时间。",
    highlights: [
      "订单详情页三层重构：顶部「功能区」聚合全部查看/下载操作与 PCB/钢网等跨页超链接；中部「订单详情区」突出个性化需求、备注与核心工艺参数；底部「次要数据区」默认折叠降低视觉噪音",
      "零侵入不破坏原页 Vue 事件：保留原表并支持一键切换查看原表，所有按钮实时代理原表点击且不发起任何额外网络请求",
      "搜索日期防呆快查：改单边日期超 3 个月自动对齐，点击打开日历时在左侧原生栏提供上/下 3 个月、近 7 天/1 月/3 月及清除起止时间"
    ],
    usage: [
      "1. 打开 ERP 订单详情页自动呈现「功能区 / 订单详情区 / 次要数据区（折叠）」三层视图，点右上角「原表」可随时切回",
      "2. 在功能区直接点 PCB / 钢网等快捷超链接直达对应位置（点右侧齿轮可自定义链接模板）",
      "3. 在工程列表页点击日期框修改时间时，直接在日历左侧栏使用上/下 3 个月或「清除起止时间」"
    ],
    tags: ["更好的ERP", "订单详情分层", "PCB钢网直达", "日期防呆", "左侧快捷栏"],
    icon: B_ICONS.main,
    pedestal: {
      preset: "gallery-white",
      depth: 48,
      thickness: 38,
      plaqueText: "BETTER ERP",
      pattern: "bevel"
    },

    mount(ctx) {
      const { ui, storage } = ctx;

      // Persistent settings
      let autoGuard = storage.get("autoGuard", true) !== false;
      let autoSearch = storage.get("autoSearch", true) !== false;
      let showLeftShortcuts = storage.get("showLeftShortcuts", true) !== false;
      let orderRedesignOn = storage.get("orderRedesignOn", true) !== false;
      let spanMode = storage.get("spanMode", "89d");
      if (!["89d", "90d", "3months"].includes(spanMode)) spanMode = "89d";

      let customLinks = storage.get("quickLinks", null);
      if (!Array.isArray(customLinks) || customLinks.length === 0) {
        customLinks = DEFAULT_QUICK_LINKS.map((x) => ({ ...x }));
      }

      const tracked = new Map();
      let activeWidget = null;
      let activePickerPanel = null;
      let scanTimer = 0;
      let pollTimer = 0;
      let pickerSyncTimer = 0;
      let sidePanelOpen = false;
      let sideBodyRef = null;
      let sideRenderedListRef = null;

      // Order detail redesign state
      let currentOrderDoc = document;
      let currentOrderContainer = null;
      let currentOrderOrigNodes = [];
      let currentOrderAnchor = null;
      let orderShellEl = null;
      let orderSig = "";
      let lastOrderDiag = "";
      let secondaryExpanded = false; // Default collapsed!
      let showingOrigTable = false;
      let linkEditorOpen = false;
      let liveActionRegistry = [];

      /* ===== Self-Contained Native ERP Flat Table CSS (Matches JLC ERP Visual Language 1:1!) ===== */
      const INLINE_CSS_TEXT = `
          /* Left-sidebar native calendar shortcuts */
          .dfmp-dg-el-group{margin-top:6px;padding-top:6px;border-top:1px solid #e4e7ed;display:flex;flex-direction:column;}
          .dfmp-dg-el-btn{display:flex;align-items:center;gap:5px;width:100%;border:0;background:transparent;line-height:26px;font-size:13px;color:#606266;padding:0 8px 0 12px;text-align:left;outline:none;cursor:pointer;font-family:inherit;white-space:nowrap;}
          .dfmp-dg-el-btn:hover{color:#409eff;background:rgba(64,158,255,0.06);}
          .dfmp-dg-el-btn.is-clear{margin-top:5px;padding-top:5px;border-top:1px solid #ebeef5;color:#909399;}
          .dfmp-dg-el-btn.is-clear:hover{color:#f56c6c;background:rgba(245,108,108,0.06);}
          .dfmp-dg-left-rail{position:fixed;z-index:99996;pointer-events:auto;display:none;flex-direction:column;width:108px;padding:6px 0;border-radius:4px 0 0 4px;background:#fff;border:1px solid #e4e7ed;border-right:none;box-shadow:-2px 2px 10px rgba(0,0,0,0.08);user-select:none;}
          .dfmp-dg-left-rail.open{display:flex;}
          .dfmp-dg-left-rail .dfmp-dg-el-group{margin-top:0;padding-top:0;border-top:none;}
          .dfmp-dg-btn.is-danger:hover{border-color:#f87171;color:#dc2626;background:rgba(239,68,68,0.12);}

          /* Order Detail 3-Layer Native ERP Flat Table Style (Minimal Visual Delta!) */
          .dfmp-berp-orig-hidden{display:none !important;}
          .dfmp-berp-shell{display:flex;flex-direction:column;gap:8px;margin:6px 0 10px;font-family:inherit;font-size:13px;color:#303133;}
          .dfmp-berp-box{background:#ffffff;border:1px solid #d7dee7;border-radius:2px;overflow:hidden;}
          .dfmp-berp-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 12px 5px 9px;background:#eef2f7;border-left:3px solid #409eff;border-bottom:1px solid #d7dee7;font-size:13px;font-weight:700;color:#303133;}
          .dfmp-berp-bar-l{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;}
          .dfmp-berp-bar-sub{font-size:12px;font-weight:400;color:#606266;}
          .dfmp-berp-bar-r{display:inline-flex;align-items:center;gap:10px;padding-right:42px;}
          .dfmp-berp-order-code{font-family:Consolas,Menlo,monospace;font-size:13.5px;font-weight:700;color:#303133;cursor:pointer;display:inline-flex;align-items:center;gap:4px;}
          .dfmp-berp-order-code:hover{color:#409eff;}
          .dfmp-berp-tag{display:inline-flex;align-items:center;height:20px;padding:0 6px;border-radius:2px;font-size:11.5px;font-weight:500;border:1px solid #d7dee7;background:#ffffff;color:#606266;}
          .dfmp-berp-tag.is-warn{background:#fdf6ec;border-color:#f5dab1;color:#e6a23c;font-weight:600;}
          .dfmp-berp-text-btn{border:none;background:transparent;padding:0;margin:0;color:#409eff;font-size:12.5px;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:3px;text-decoration:none;}
          .dfmp-berp-text-btn:hover{color:#66b1ff;text-decoration:underline;}

          /* Native ERP 4-column flat bordered table */
          .dfmp-berp-tbl{width:100%;border-collapse:collapse;table-layout:fixed;background:#ffffff;font-size:13px;color:#303133;}
          .dfmp-berp-tbl td{border-bottom:1px solid #e4e8ef;border-right:1px solid #e4e8ef;padding:6px 10px;line-height:1.5;vertical-align:middle;word-break:break-word;}
          .dfmp-berp-tbl tr:last-child td{border-bottom:none;}
          .dfmp-berp-tbl td:last-child{border-right:none;}
          .dfmp-berp-tbl td.k{width:138px;background:#e4e9f0;color:#303133;text-align:center;font-weight:500;}
          .dfmp-berp-tbl td.v{background:#ffffff;color:#303133;}
          .dfmp-berp-tbl td.v.is-warn-cell{background:#fdf6ec;color:#606266;}
          .dfmp-berp-links{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;}
          .dfmp-berp-link{border:none;background:transparent;padding:0;color:#409eff;font-size:13px;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:3px;text-decoration:none;white-space:nowrap;}
          .dfmp-berp-link:hover{color:#66b1ff;text-decoration:underline;}
          .dfmp-berp-inline-btn{height:22px;padding:0 8px;border-radius:3px;border:1px solid #409eff;background:#409eff;color:#ffffff;font-size:11.5px;font-family:inherit;cursor:pointer;margin-left:6px;}
          .dfmp-berp-inline-btn:hover{background:#66b1ff;border-color:#66b1ff;}

          /* Collapsible Secondary Data Zone */
          .dfmp-berp-bar.is-toggle{cursor:pointer;user-select:none;border-bottom:none;}
          .dfmp-berp-bar.is-toggle:hover{background:#dce3ec;}
          .dfmp-berp-box.is-open .dfmp-berp-bar.is-toggle{border-bottom:1px solid #d7dee7;}
          .dfmp-berp-chev{display:inline-flex;align-items:center;transition:transform 0.16s ease;color:#606266;}
          .dfmp-berp-box.is-open .dfmp-berp-chev{transform:rotate(180deg);}
          .dfmp-berp-sec-body{display:none;}
          .dfmp-berp-box.is-open .dfmp-berp-sec-body{display:block;}

          /* Inline quick-link config row */
          .dfmp-berp-link-cfg{padding:8px 12px;background:#f7f9fc;border-top:1px solid #e4e8ef;display:flex;flex-direction:column;gap:6px;font-size:12px;}
          .dfmp-berp-link-cfg-row{display:flex;align-items:center;gap:6px;}
          .dfmp-berp-link-cfg-row input{height:26px;padding:0 8px;border-radius:3px;border:1px solid #dcdfe6;font-size:12px;font-family:Consolas,monospace;color:#303133;background:#fff;}
          .dfmp-berp-link-cfg-row input.lbl-in{width:96px;font-family:inherit;}
          .dfmp-berp-link-cfg-row input.url-in{flex:1;}
        `;
      function ensureStyleInDoc(targetDoc) {
        if (!targetDoc) return;
        let st = targetDoc.getElementById("dfmp-berp-inline-style");
        if (!st) {
          st = targetDoc.createElement("style");
          st.id = "dfmp-berp-inline-style";
          st.textContent = INLINE_CSS_TEXT;
          (targetDoc.head || targetDoc.documentElement).appendChild(st);
        }
      }
      ensureStyleInDoc(document);

      /* ===== Fallback Flush Left Rail (for calendar popups without built-in sidebar) ===== */
      const leftRail = document.createElement("div");
      leftRail.className = "dfmp-dg-left-rail";
      leftRail.innerHTML = `<div class="dfmp-dg-el-group">${buildShortcutsGroupHtml()}</div>`;
      ui.root.appendChild(leftRail);

      leftRail.addEventListener("mousedown", (e) => e.preventDefault());
      leftRail.addEventListener("click", (e) => {
        const btn = e.target.closest && e.target.closest("[data-dg-act]");
        if (!btn || !activeWidget) return;
        e.stopPropagation();
        runQuickAction(activeWidget, btn.getAttribute("data-dg-act"), { closePopup: true });
      });

      function updateDockState() {
        const activeCount = tracked.size + (currentOrderContainer && orderRedesignOn ? 1 : 0);
        ui.setButtonActive(autoGuard || orderRedesignOn || sidePanelOpen);
        ui.setButtonBadge(activeCount > 0 ? activeCount : 0);
      }

      /* =========================================================================
       * PART A: Order Detail 3-Layer Native Flat Table Redesign
       * ========================================================================= */
      function resolveTemplateUrl(tpl, vars) {
        return String(tpl || "")
          .replace(/\{smtOrder\}/g, encodeURIComponent(vars.smtOrder || ""))
          .replace(/\{pcbOrder\}/g, encodeURIComponent(vars.pcbOrder || ""))
          .replace(/\{customerCode\}/g, encodeURIComponent(vars.customerCode || ""));
      }

      function unmountOrderRedesign() {
        for (const n of currentOrderOrigNodes) {
          if (n && n.classList) n.classList.remove("dfmp-berp-orig-hidden");
        }
        if (orderShellEl && orderShellEl.parentElement) {
          orderShellEl.remove();
        }
        orderShellEl = null;
        currentOrderContainer = null;
        currentOrderOrigNodes = [];
        currentOrderAnchor = null;
        orderSig = "";
        liveActionRegistry = [];
      }

      function buildNativePairsRowsHtml(items) {
        const rows = [];
        for (let i = 0; i < items.length; i++) {
          const a = items[i];
          if (a.fullRow) {
            rows.push(`
              <tr>
                <td class="k">${esc(a.label)}</td>
                <td class="v ${a.warn ? "is-warn-cell" : ""}" colspan="3" style="white-space:pre-line;">${esc(a.text || "")}${(a.inlineActs || []).map((ia) => `<button type="button" class="dfmp-berp-inline-btn" data-proxy-act="${ia.aid}">${esc(ia.text)}</button>`).join("")}</td>
              </tr>
            `);
            continue;
          }
          const b = (i + 1 < items.length && !items[i + 1].fullRow) ? items[++i] : null;
          const renderVal = (item) => {
            if (!item) return "";
            const txtHtml = esc(item.text || "").replace(/\n/g, "<br/>");
            const btnsHtml = (item.inlineActs || []).map((ia) => {
              const cls = ia.isPrimaryBtn ? "dfmp-berp-inline-btn" : "dfmp-berp-link";
              const sp = ia.isPrimaryBtn ? "" : ' style="margin-left:8px;"';
              return `<button type="button" class="${cls}"${sp} data-proxy-act="${ia.aid}">${esc(ia.text)}</button>`;
            }).join("");
            return `${txtHtml}${btnsHtml}`;
          };
          if (b) {
            rows.push(`
              <tr>
                <td class="k">${esc(a.label)}</td>
                <td class="v ${a.warn ? "is-warn-cell" : ""}">${renderVal(a)}</td>
                <td class="k">${esc(b.label)}</td>
                <td class="v ${b.warn ? "is-warn-cell" : ""}">${renderVal(b)}</td>
              </tr>
            `);
          } else {
            rows.push(`
              <tr>
                <td class="k">${esc(a.label)}</td>
                <td class="v ${a.warn ? "is-warn-cell" : ""}" colspan="3">${renderVal(a)}</td>
              </tr>
            `);
          }
        }
        return rows.join("");
      }

      function renderOrderDetailShell(targetDoc, container, origNodes, anchorEl, forceRebuild) {
        const doc = targetDoc || document;
        const nodesList = Array.isArray(origNodes) && origNodes.length ? origNodes : (container ? [container] : []);
        if (!orderRedesignOn || !container || !doc.contains(container) || !nodesList.length) {
          if (orderShellEl) unmountOrderRedesign();
          return;
        }
        ensureStyleInDoc(doc);
        const parsed = parseOrderDetailNodes(nodesList, anchorEl);
        if (parsed.orderedKeys.length < 5) return;

        const sigParts = [
          showingOrigTable ? "orig" : "layered",
          secondaryExpanded ? "open" : "closed",
          linkEditorOpen ? "edit" : "view"
        ];
        for (const k of parsed.orderedKeys) {
          const f = parsed.fields.get(k);
          sigParts.push(`${k}=${f.fullText}`);
        }
        const nextSig = sigParts.join("|");
        if (!forceRebuild && currentOrderContainer === container && orderShellEl && doc.contains(orderShellEl) && nextSig === orderSig) {
          return;
        }

        const newlyDetected = !currentOrderContainer || currentOrderContainer !== container;
        if (newlyDetected && currentOrderOrigNodes.length) {
          for (const n of currentOrderOrigNodes) {
            if (n && n.classList) n.classList.remove("dfmp-berp-orig-hidden");
          }
        }
        currentOrderDoc = doc;
        currentOrderContainer = container;
        currentOrderOrigNodes = nodesList;
        currentOrderAnchor = anchorEl;
        orderSig = nextSig;
        lastOrderDiag = "";

        if (!orderShellEl || !doc.contains(orderShellEl)) {
          orderShellEl = doc.createElement("div");
          orderShellEl.className = "dfmp-berp-shell";
          nodesList[0].parentElement.insertBefore(orderShellEl, nodesList[0]);
        }

        for (const n of nodesList) {
          if (n && n.classList) n.classList.toggle("dfmp-berp-orig-hidden", !showingOrigTable);
        }

        const fSmt = parsed.fields.get("SMT订单编号");
        const fPcb = parsed.fields.get("PCB订单编号");
        const fCust = parsed.fields.get("客户编号");
        const fCustom = parsed.fields.get("个性化需求");

        const smtRaw = fSmt ? fSmt.text : "";
        const smtCodeMatch = smtRaw.match(/[A-Za-z]{2,}\d{6,}/);
        const smtOrder = smtCodeMatch ? smtCodeMatch[0] : smtRaw.split(/[（(]/)[0].trim();
        const pcbOrder = fPcb ? fPcb.text.trim() : "";
        const customerCode = fCust ? fCust.text.trim() : "";
        const tplVars = { smtOrder, pcbOrder, customerCode };

        liveActionRegistry = [];
        const regAct = (el) => {
          const idx = liveActionRegistry.length;
          liveActionRegistry.push(el);
          return idx;
        };

        // Layer 1 native actions (all links/buttons extracted from original detail)
        const nativeActions = [];
        const actionSourceKeys = [
          "SMT订单编号", "BOM清单", "DFM结果", "坐标文件",
          "PCB拼版方式", "板子尺寸", "PCB工程文件", "SMT病历单",
          "QC记录", "个性化服务详情", "交期变更原因"
        ];
        for (const k of actionSourceKeys) {
          const f = parsed.fields.get(k);
          if (!f || !f.actions.length) continue;
          for (const a of f.actions) {
            nativeActions.push({
              aid: regAct(a.el),
              label: buildActionChipLabel(k, a.text)
            });
          }
        }

        const pageTabs = detectPageNavTargets();
        const quickLinkItems = customLinks.map((lnk) => {
          const tabRe = lnk.matchTab instanceof RegExp
            ? lnk.matchTab
            : (lnk.id === "pcb" ? /PCB|板厂|拼版/i : (lnk.id === "stencil" ? /钢网|开孔|治具/i : null));
          const liveTab = tabRe ? pageTabs.find((t) => tabRe.test(t.label)) : null;
          const liveTabIdx = liveTab ? regAct(liveTab.el) : -1;
          const resolvedUrl = resolveTemplateUrl(lnk.url, tplVars);
          return { ...lnk, liveTabIdx, liveTabLabel: liveTab ? liveTab.label : "", resolvedUrl };
        });

        // Layer 2 (订单详情区): Native 4-column table rows (matching original ERP visual style!)
        const primaryRowsOrder = [
          "SMT订单编号", "SMT主要焊料",
          "订单备注", "工艺路径",
          "个性化需求",
          "贴片数量", "生产确认状态",
          "贴片层(SMT)", "装配位置",
          "插件层(THT)", "手焊层",
          "板材类型", "板子层数",
          "板子厚度", "焊盘喷镀",
          "板子尺寸", "坐标拼版方式",
          "元器件总数", "元器件焊点",
          "交期修改", "是否开治具",
          "客户编号", "PCB订单编号"
        ];
        const primaryItems = [];
        const secondaryItems = [];
        const consumed = new Set([...ACTION_ONLY_LABELS]);

        for (const pk of primaryRowsOrder) {
          const f = parsed.fields.get(pk);
          if (!f) continue;
          consumed.add(pk);
          const isCustomNeed = pk === "个性化需求" && /需要/.test(f.text) && !/不需要/.test(f.text);
          primaryItems.push({
            label: f.label,
            text: f.text,
            fullRow: pk === "个性化需求",
            warn: isCustomNeed
          });
        }

        for (const sk of SECONDARY_DETAIL_ORDER) {
          const f = parsed.fields.get(sk);
          if (!f) continue;
          consumed.add(sk);
          const inlineActs = f.actions.map((a) => ({ text: a.text, aid: regAct(a.el), isPrimaryBtn: a.isPrimaryBtn }));
          secondaryItems.push({ label: f.label, text: f.text, inlineActs });
        }

        for (const k of parsed.orderedKeys) {
          if (consumed.has(k)) continue;
          const f = parsed.fields.get(k);
          const inlineActs = f.actions.map((a) => ({ text: a.text, aid: regAct(a.el), isPrimaryBtn: a.isPrimaryBtn }));
          secondaryItems.push({ label: f.label, text: f.text, inlineActs });
        }

        const needCustom = fCustom && /需要/.test(fCustom.text) && !/不需要/.test(fCustom.text);

        const linkEditorHtml = linkEditorOpen
          ? `<div class="dfmp-berp-link-cfg">
              <div style="color:#606266;display:flex;justify-content:space-between;align-items:center;">
                <span>自定义快捷超链接（可用变量：<code>{smtOrder}</code> <code>{pcbOrder}</code> <code>{customerCode}</code>）</span>
                <button type="button" class="dfmp-berp-text-btn" id="dfmp-berp-reset-links">恢复默认</button>
              </div>
              ${customLinks.map((lnk, i) => `
                <div class="dfmp-berp-link-cfg-row">
                  <input type="text" class="lbl-in" data-lidx="${i}" data-lprop="label" value="${esc(lnk.label)}" placeholder="名称" />
                  <input type="text" class="url-in" data-lidx="${i}" data-lprop="url" value="${esc(lnk.url)}" placeholder="https://..." />
                </div>
              `).join("")}
              <div style="display:flex;justify-content:flex-end;gap:10px;">
                <button type="button" class="dfmp-berp-text-btn" style="color:#606266;" id="dfmp-berp-cancel-links">取消</button>
                <button type="button" class="dfmp-berp-inline-btn" id="dfmp-berp-save-links">保存链接</button>
              </div>
            </div>`
          : "";

        orderShellEl.innerHTML = `
          <!-- 区块 1: 功能区（原生表格风） -->
          <div class="dfmp-berp-box">
            <div class="dfmp-berp-bar">
              <span class="dfmp-berp-bar-l">
                <span>功能区</span>
                ${smtOrder ? `<span class="dfmp-berp-order-code" id="dfmp-berp-copy-order" title="点击复制订单号">${esc(smtOrder)}${B_ICONS.copy}</span>` : ""}
                ${needCustom ? `<span class="dfmp-berp-tag is-warn">有个性化需求</span>` : ""}
              </span>
              <span class="dfmp-berp-bar-r">
                <button type="button" class="dfmp-berp-text-btn" id="dfmp-berp-cfg-links">${B_ICONS.settings}<span>配置超链接</span></button>
                <button type="button" class="dfmp-berp-text-btn" id="dfmp-berp-toggle-orig">${B_ICONS.table}<span>${showingOrigTable ? "隐藏原表" : "显示原表"}</span></button>
              </span>
            </div>
            <table class="dfmp-berp-tbl">
              <tbody>
                <tr>
                  <td class="k">快捷跳转</td>
                  <td class="v" colspan="3">
                    <div class="dfmp-berp-links">
                      ${quickLinkItems.map((ql) => {
                        const ico = B_ICONS[ql.icon] || B_ICONS.link;
                        if (ql.liveTabIdx >= 0) {
                          return `<button type="button" class="dfmp-berp-link" data-proxy-act="${ql.liveTabIdx}" title="直达当前页「${esc(ql.liveTabLabel)}」">${ico}<span>${esc(ql.label)}</span></button>`;
                        }
                        return `<a class="dfmp-berp-link" href="${esc(ql.resolvedUrl)}" target="_blank" rel="noopener noreferrer" title="${esc(ql.resolvedUrl)}">${ico}<span>${esc(ql.label)}</span>${B_ICONS.link}</a>`;
                      }).join("")}
                    </div>
                  </td>
                </tr>
                ${nativeActions.length ? `
                <tr>
                  <td class="k">本单功能</td>
                  <td class="v" colspan="3">
                    <div class="dfmp-berp-links">
                      ${nativeActions.map((a) => `<button type="button" class="dfmp-berp-link" data-proxy-act="${a.aid}">${esc(a.label)}</button>`).join("")}
                    </div>
                  </td>
                </tr>` : ""}
              </tbody>
            </table>
            ${linkEditorHtml}
          </div>

          <!-- 区块 2: 订单详情区（与原 ERP 完全一致的四列平铺表格） -->
          <div class="dfmp-berp-box">
            <div class="dfmp-berp-bar">
              <span class="dfmp-berp-bar-l">
                <span>订单详情区</span>
                <span class="dfmp-berp-bar-sub">核心工艺、板件规格与生产信息</span>
              </span>
            </div>
            <table class="dfmp-berp-tbl">
              <tbody>
                ${buildNativePairsRowsHtml(primaryItems)}
              </tbody>
            </table>
          </div>

          <!-- 区块 3: 次要数据区（默认折叠） -->
          <div class="dfmp-berp-box ${secondaryExpanded ? "is-open" : ""}" id="dfmp-berp-secondary">
            <div class="dfmp-berp-bar is-toggle" id="dfmp-berp-toggle-sec">
              <span class="dfmp-berp-bar-l">
                <span>次要数据区</span>
                <span class="dfmp-berp-bar-sub">联系人、联系电话、流水线进板、返单与 X-ray 等（共 ${secondaryItems.length} 项）</span>
              </span>
              <span class="dfmp-berp-bar-r">
                <span style="font-size:12px;font-weight:400;color:#409eff;">${secondaryExpanded ? "收起" : "展开"}</span>
                <span class="dfmp-berp-chev">${B_ICONS.chevDown}</span>
              </span>
            </div>
            <div class="dfmp-berp-sec-body">
              <table class="dfmp-berp-tbl">
                <tbody>
                  ${buildNativePairsRowsHtml(secondaryItems)}
                </tbody>
              </table>
            </div>
          </div>
        `;

        const copyOrderBtn = orderShellEl.querySelector("#dfmp-berp-copy-order");
        if (copyOrderBtn && smtOrder) {
          copyOrderBtn.onclick = async () => {
            await copyTextReliable(smtOrder);
            ui.toast(`已复制订单编号：${smtOrder}`, 1800);
          };
        }
        const toggleOrigBtn = orderShellEl.querySelector("#dfmp-berp-toggle-orig");
        if (toggleOrigBtn) {
          toggleOrigBtn.onclick = () => {
            showingOrigTable = !showingOrigTable;
            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);
          };
        }
        const toggleSecHead = orderShellEl.querySelector("#dfmp-berp-toggle-sec");
        if (toggleSecHead) {
          toggleSecHead.onclick = () => {
            secondaryExpanded = !secondaryExpanded;
            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);
          };
        }
        const cfgLinksBtn = orderShellEl.querySelector("#dfmp-berp-cfg-links");
        if (cfgLinksBtn) {
          cfgLinksBtn.onclick = () => {
            linkEditorOpen = !linkEditorOpen;
            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);
          };
        }
        const saveLinksBtn = orderShellEl.querySelector("#dfmp-berp-save-links");
        if (saveLinksBtn) {
          saveLinksBtn.onclick = () => {
            const next = customLinks.map((x) => ({ ...x }));
            orderShellEl.querySelectorAll("[data-lidx]").forEach((inp) => {
              const i = Number(inp.getAttribute("data-lidx"));
              const prop = inp.getAttribute("data-lprop");
              if (next[i] && prop) next[i][prop] = inp.value.trim();
            });
            customLinks = next.filter((x) => x.label && x.url);
            storage.set("quickLinks", customLinks);
            linkEditorOpen = false;
            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);
            ui.toast("已保存快捷超链接配置", 1800);
          };
        }
        const cancelLinksBtn = orderShellEl.querySelector("#dfmp-berp-cancel-links");
        if (cancelLinksBtn) {
          cancelLinksBtn.onclick = () => {
            linkEditorOpen = false;
            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);
          };
        }
        const resetLinksBtn = orderShellEl.querySelector("#dfmp-berp-reset-links");
        if (resetLinksBtn) {
          resetLinksBtn.onclick = () => {
            customLinks = DEFAULT_QUICK_LINKS.map((x) => ({ ...x }));
            storage.set("quickLinks", customLinks);
            renderOrderDetailShell(doc, container, nodesList, anchorEl, true);
            ui.toast("已恢复默认超链接模板", 1800);
          };
        }

        orderShellEl.querySelectorAll("[data-proxy-act]").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const aid = Number(btn.getAttribute("data-proxy-act"));
            const origEl = liveActionRegistry[aid];
            if (origEl && doc.contains(origEl)) {
              origEl.click();
              setTimeout(() => {
                if (currentOrderContainer) renderOrderDetailShell(currentOrderDoc, currentOrderContainer, currentOrderOrigNodes, currentOrderAnchor, false);
              }, 260);
            }
          });
        });

        updateDockState();
        if (newlyDetected && sidePanelOpen) renderSidePanelContent();
      }

      function scanOrderDetailPage() {
        if (!orderRedesignOn) {
          if (orderShellEl) unmountOrderRedesign();
          return;
        }
        // Keep watching existing container even while hidden (so Vue switching to another order updates cleanly!)
        if (currentOrderContainer && currentOrderDoc && currentOrderDoc.contains(currentOrderContainer)) {
          renderOrderDetailShell(currentOrderDoc, currentOrderContainer, currentOrderOrigNodes, currentOrderAnchor, false);
          return;
        }
        const hit = findOrderDetailContainer();
        if (hit && hit.container) {
          renderOrderDetailShell(hit.doc, hit.container, hit.origNodes, hit.anchorEl, false);
        } else if (currentOrderContainer && (!currentOrderDoc || !currentOrderDoc.contains(currentOrderContainer))) {
          unmountOrderRedesign();
          updateDockState();
        }
      }

      /* =========================================================================
       * PART B: Date-Range Auto-Guard & Native Left-Sidebar Shortcuts (v1.1.0)
       * ========================================================================= */
      function readWidgetDates(w) {
        const sVal = String(w.startInp.value || "").trim();
        const eVal = String(w.endInp.value || "").trim();
        const sp = parseDateText(sVal);
        const ep = parseDateText(eVal);
        if (sp) w.templateMeta = sp;
        else if (ep) w.templateMeta = ep;
        return { sVal, eVal, sp, ep };
      }

      function closeActiveDatePopup(w) {
        leftRail.classList.remove("open");
        try {
          if (w) {
            const vms = w.kind === "single-range"
              ? [findVue2DatePickerVm(w.el)]
              : [findVue2DatePickerVm(w.startInp), findVue2DatePickerVm(w.endInp)];
            for (const vm of vms) {
              if (vm && typeof vm.pickerVisible === "boolean") vm.pickerVisible = false;
              if (vm && typeof vm.handleClose === "function") {
                try { vm.handleClose(); } catch {}
              }
            }
            if (document.activeElement === w.startInp) w.startInp.blur();
            if (document.activeElement === w.endInp) w.endInp.blur();
          }
        } catch {}
        activePickerPanel = null;
      }

      function applyWidgetRange(w, startDate, endDate, opts) {
        const o = opts || {};
        const sDate = startOfDay(startDate);
        const eDate = startOfDay(endDate);
        const meta = w.templateMeta || { sep: "-", hasTime: false, hasSeconds: false };
        const sStr = formatDateLike(sDate, meta, false);
        const eStr = formatDateLike(eDate, meta, true);

        w.lastAutoAt = Date.now();
        w.prevStart = sStr;
        w.prevEnd = eStr;

        let frameworkUpdated = false;
        if (w.kind === "single-range") {
          const vm2 = findVue2DatePickerVm(w.el);
          if (vm2) {
            const sample = Array.isArray(vm2.value) ? vm2.value[0] : null;
            const v0 = adaptFrameworkDateVal(sample, sDate, sStr);
            const v1 = adaptFrameworkDateVal(sample, eDate, eStr);
            try {
              if (typeof vm2.emitInput === "function") vm2.emitInput([v0, v1]);
              else if (typeof vm2.$emit === "function") {
                vm2.$emit("input", [v0, v1]);
                vm2.$emit("change", [v0, v1]);
              }
              frameworkUpdated = true;
            } catch {}
          }
          if (!frameworkUpdated) {
            const comp3 = findVue3DatePickerComp(w.el);
            if (comp3) {
              const mv = comp3.props && comp3.props.modelValue;
              const sample = Array.isArray(mv) ? mv[0] : null;
              const v0 = adaptFrameworkDateVal(sample, sDate, sStr);
              const v1 = adaptFrameworkDateVal(sample, eDate, eStr);
              try {
                comp3.emit("update:modelValue", [v0, v1]);
                comp3.emit("change", [v0, v1]);
                frameworkUpdated = true;
              } catch {}
            }
          }
          if (w.startInp.value !== sStr) setNativeInputValue(w.startInp, sStr);
          if (w.endInp.value !== eStr) setNativeInputValue(w.endInp, eStr);
        } else {
          const vmS = findVue2DatePickerVm(w.startInp);
          const vmE = findVue2DatePickerVm(w.endInp);
          if (vmS && typeof vmS.$emit === "function") {
            const v0 = adaptFrameworkDateVal(vmS.value, sDate, sStr);
            try {
              if (typeof vmS.emitInput === "function") vmS.emitInput(v0);
              else { vmS.$emit("input", v0); vmS.$emit("change", v0); }
            } catch {}
          }
          if (vmE && typeof vmE.$emit === "function") {
            const v1 = adaptFrameworkDateVal(vmE.value, eDate, eStr);
            try {
              if (typeof vmE.emitInput === "function") vmE.emitInput(v1);
              else { vmE.$emit("input", v1); vmE.$emit("change", v1); }
            } catch {}
          }
          if (w.startInp.value !== sStr) setNativeInputValue(w.startInp, sStr);
          if (w.endInp.value !== eStr) setNativeInputValue(w.endInp, eStr);
        }

        if (o.closePopup) closeActiveDatePopup(w);
        if (o.toastText) ui.toast(o.toastText, 2400);
        if (sidePanelOpen) updateSidePanelRangesInPlace();

        if (o.triggerSearch && autoSearch) {
          setTimeout(() => {
            const btn = findPrimarySearchButton(w.el);
            if (btn) btn.click();
          }, 90);
        }
      }

      function clearWidgetRange(w, opts) {
        if (!w) return;
        const o = opts || {};
        w.lastAutoAt = Date.now();
        w.prevStart = "";
        w.prevEnd = "";

        if (w.kind === "single-range") {
          const vm2 = findVue2DatePickerVm(w.el);
          if (vm2) {
            try {
              if (vm2.userInput !== undefined) vm2.userInput = null;
              if (typeof vm2.emitInput === "function") vm2.emitInput(null);
              else if (typeof vm2.$emit === "function") {
                vm2.$emit("input", null);
                vm2.$emit("change", null);
              }
            } catch {}
          } else {
            const comp3 = findVue3DatePickerComp(w.el);
            if (comp3) {
              try {
                comp3.emit("update:modelValue", null);
                comp3.emit("change", null);
              } catch {}
            }
          }
          setNativeInputValue(w.startInp, "");
          setNativeInputValue(w.endInp, "");
        } else {
          for (const inp of [w.startInp, w.endInp]) {
            const vm = findVue2DatePickerVm(inp);
            if (vm) {
              try {
                if (vm.userInput !== undefined) vm.userInput = null;
                if (typeof vm.emitInput === "function") vm.emitInput("");
                else if (typeof vm.$emit === "function") {
                  vm.$emit("input", "");
                  vm.$emit("change", "");
                }
              } catch {}
            }
            const comp3 = findVue3DatePickerComp(inp);
            if (comp3) {
              try {
                comp3.emit("update:modelValue", "");
                comp3.emit("change", "");
              } catch {}
            }
            setNativeInputValue(inp, "");
          }
        }

        if (o.closePopup) closeActiveDatePopup(w);
        if (sidePanelOpen) updateSidePanelRangesInPlace();
        ui.toast(`已清空「${w.label}」开始和结束时间`, 2000);
      }

      function checkAndGuardWidget(w, opts) {
        if (!autoGuard || !w) return false;
        const o = opts || {};
        if (!o.force && (Date.now() - (w.lastAutoAt || 0)) < 350) return false;
        if (!document.contains(w.startInp) || !document.contains(w.endInp)) return false;

        const { sVal, eVal, sp, ep } = readWidgetDates(w);
        const startChanged = sVal !== w.prevStart;
        const endChanged = eVal !== w.prevEnd;

        if (!sp || !ep) {
          w.prevStart = sVal;
          w.prevEnd = eVal;
          return false;
        }
        if (startOfDay(sp.date).getTime() > startOfDay(ep.date).getTime()) {
          applyWidgetRange(w, ep.date, sp.date, { toastText: `已自动纠正「${w.label}」起止顺序` });
          return true;
        }
        if (!exceedsMaxSpan(sp.date, ep.date, spanMode)) {
          w.prevStart = sVal;
          w.prevEnd = eVal;
          return false;
        }

        let newStart = sp.date;
        let newEnd = ep.date;
        if (startChanged && !endChanged) {
          newEnd = computeAlignedEnd(sp.date, spanMode, w.allowFuture);
        } else if (endChanged && !startChanged) {
          newStart = computeAlignedStart(ep.date, spanMode);
        } else {
          newStart = computeAlignedStart(ep.date, spanMode);
        }

        const sDisp = `${newStart.getFullYear()}-${pad2(newStart.getMonth() + 1)}-${pad2(newStart.getDate())}`;
        const eDisp = `${newEnd.getFullYear()}-${pad2(newEnd.getMonth() + 1)}-${pad2(newEnd.getDate())}`;
        applyWidgetRange(w, newStart, newEnd, {
          toastText: `已自动将「${w.label}」对齐至 3 个月内（${sDisp} ~ ${eDisp}）`
        });
        return true;
      }

      function runQuickAction(w, act, opts) {
        if (!w) return;
        if (act === "clear") {
          clearWidgetRange(w, opts);
          return;
        }
        const today = startOfDay(new Date());
        const stepDays = spanMode === "90d" ? 90 : 89;
        const { sp, ep } = readWidgetDates(w);
        let newStart = null;
        let newEnd = null;
        let actName = "";

        if (act === "7d") {
          newEnd = today; newStart = addDays(today, -6); actName = "近 7 天";
        } else if (act === "1m") {
          newEnd = today; newStart = addDays(today, -29); actName = "近 1 个月";
        } else if (act === "3m") {
          if (w.allowFuture && sp && startOfDay(sp.date).getTime() > today.getTime()) {
            newStart = today; newEnd = computeAlignedEnd(today, spanMode, true);
          } else {
            newEnd = today; newStart = computeAlignedStart(today, spanMode);
          }
          actName = "近 3 个月";
        } else if (act === "prev3m") {
          if (sp && ep) {
            newEnd = addDays(startOfDay(sp.date), -1); newStart = computeAlignedStart(newEnd, spanMode);
          } else {
            newEnd = addDays(today, -(stepDays + 1)); newStart = computeAlignedStart(newEnd, spanMode);
          }
          actName = "前移 3 个月";
        } else if (act === "next3m") {
          if (sp && ep) {
            newStart = addDays(startOfDay(ep.date), 1);
            newEnd = computeAlignedEnd(newStart, spanMode, w.allowFuture);
            if (!w.allowFuture && newStart.getTime() > today.getTime()) {
              newEnd = today; newStart = computeAlignedStart(today, spanMode);
            }
          } else {
            newEnd = today; newStart = computeAlignedStart(today, spanMode);
          }
          actName = "后移 3 个月";
        }

        if (!newStart || !newEnd) return;
        const sDisp = `${newStart.getFullYear()}-${pad2(newStart.getMonth() + 1)}-${pad2(newStart.getDate())}`;
        const eDisp = `${newEnd.getFullYear()}-${pad2(newEnd.getMonth() + 1)}-${pad2(newEnd.getDate())}`;
        applyWidgetRange(w, newStart, newEnd, {
          triggerSearch: true,
          closePopup: Boolean(opts && opts.closePopup),
          toastText: `「${w.label}」${actName}：${sDisp} ~ ${eDisp}${autoSearch ? "（已自动查询）" : ""}`
        });
      }

      function findVisibleCalendarPopup() {
        const panels = document.querySelectorAll(
          ".el-picker-panel.el-date-picker, .el-picker-panel.el-date-range-picker, .ant-picker-dropdown:not(.ant-picker-dropdown-hidden)"
        );
        let best = null;
        let bestDist = Infinity;
        const anchorRect = activeWidget && isElementVisible(activeWidget.el)
          ? activeWidget.el.getBoundingClientRect()
          : null;

        for (const p of panels) {
          if (p.closest && p.closest("#dfm-platform-root")) continue;
          if (!isElementVisible(p)) continue;
          const r = p.getBoundingClientRect();
          if (r.width < 180 || r.height < 140) continue;
          if (!anchorRect) return p;
          const dist = Math.hypot(r.left - anchorRect.left, r.top - anchorRect.bottom);
          if (dist < bestDist) { bestDist = dist; best = p; }
        }
        return best;
      }

      function removeInjectedSidebarGroups() {
        document.querySelectorAll(".dfmp-dg-el-group[data-dfmp-injected='1']").forEach((el) => el.remove());
      }

      function syncCalendarLeftShortcuts() {
        if (!showLeftShortcuts || !activeWidget) {
          leftRail.classList.remove("open");
          return;
        }
        const panel = findVisibleCalendarPopup();
        if (!panel) {
          activePickerPanel = null;
          leftRail.classList.remove("open");
          return;
        }
        activePickerPanel = panel;

        const sidebar = panel.querySelector(".el-picker-panel__sidebar");
        if (sidebar) {
          leftRail.classList.remove("open");
          let grp = sidebar.querySelector(".dfmp-dg-el-group[data-dfmp-injected='1']");
          if (!grp) {
            grp = document.createElement("div");
            grp.className = "dfmp-dg-el-group";
            grp.setAttribute("data-dfmp-injected", "1");
            grp.innerHTML = buildShortcutsGroupHtml();
            grp.addEventListener("mousedown", (e) => e.preventDefault());
            grp.addEventListener("click", (e) => {
              const btn = e.target.closest && e.target.closest("[data-dg-act]");
              if (!btn || !activeWidget) return;
              e.stopPropagation();
              runQuickAction(activeWidget, btn.getAttribute("data-dg-act"), { closePopup: true });
            });
            sidebar.appendChild(grp);
          }
          return;
        }

        const pr = panel.getBoundingClientRect();
        const railW = 108;
        const left = pr.left >= railW + 4 ? (pr.left - railW + 1) : (pr.right - 1);
        leftRail.style.left = `${Math.max(4, left).toFixed(1)}px`;
        leftRail.style.top = `${Math.max(4, pr.top).toFixed(1)}px`;
        leftRail.style.minHeight = `${Math.min(260, Math.round(pr.height))}px`;
        leftRail.style.borderRadius = pr.left >= railW + 4 ? "4px 0 0 4px" : "0 4px 4px 0";
        leftRail.classList.add("open");
      }

      function schedulePickerSync() {
        clearTimeout(pickerSyncTimer);
        pickerSyncTimer = setTimeout(() => syncCalendarLeftShortcuts(), 45);
      }

      function registerWidget(el, startInp, endInp, kind) {
        if (!el || !startInp || !endInp || startInp === endInp) return;
        if (el.closest && el.closest("#dfm-platform-root, .dfmp-berp-shell")) return;
        if (tracked.has(el)) return;

        const label = readFieldLabel(el);
        const allowFuture = /交期|交付|计划|预计|排期|delivery/i.test(label);
        const w = {
          el, startInp, endInp, kind, label, allowFuture,
          prevStart: String(startInp.value || "").trim(),
          prevEnd: String(endInp.value || "").trim(),
          lastAutoAt: 0,
          templateMeta: parseDateText(startInp.value) || parseDateText(endInp.value) || null,
          _handlers: []
        };

        const bind = (target, evt, fn, cap) => {
          target.addEventListener(evt, fn, !!cap);
          w._handlers.push([target, evt, fn, !!cap]);
        };
        const onTriggerGuard = () => setTimeout(() => checkAndGuardWidget(w), 30);
        const onUserActivateDate = () => {
          activeWidget = w;
          schedulePickerSync();
          setTimeout(syncCalendarLeftShortcuts, 140);
        };

        bind(startInp, "change", onTriggerGuard, false);
        bind(endInp, "change", onTriggerGuard, false);
        bind(startInp, "blur", () => { onTriggerGuard(); setTimeout(syncCalendarLeftShortcuts, 160); }, false);
        bind(endInp, "blur", () => { onTriggerGuard(); setTimeout(syncCalendarLeftShortcuts, 160); }, false);
        bind(startInp, "focus", onUserActivateDate, false);
        bind(endInp, "focus", onUserActivateDate, false);
        bind(startInp, "mousedown", onUserActivateDate, false);
        bind(endInp, "mousedown", onUserActivateDate, false);

        tracked.set(el, w);
      }

      function discoverDateRanges(forceRenderPanel) {
        let changed = false;
        for (const [el, w] of Array.from(tracked.entries())) {
          if (!document.contains(el) || !document.contains(w.startInp) || !document.contains(w.endInp)) {
            for (const [t, ev, fn, cap] of w._handlers) t.removeEventListener(ev, fn, cap);
            tracked.delete(el);
            changed = true;
            if (activeWidget === w) {
              activeWidget = null;
              leftRail.classList.remove("open");
            }
          }
        }

        const claimedInputs = new Set();
        for (const w of tracked.values()) {
          claimedInputs.add(w.startInp);
          claimedInputs.add(w.endInp);
        }

        const rangeHosts = document.querySelectorAll(
          ".el-date-editor.el-range-editor, .el-range-editor, .ant-picker-range, .ant-calendar-range-picker"
        );
        for (const host of rangeHosts) {
          if (host.closest && host.closest("#dfm-platform-root, .dfmp-berp-shell")) continue;
          const inputs = Array.from(host.querySelectorAll("input")).filter((i) => !i.disabled && i.type !== "hidden");
          if (inputs.length >= 2) {
            claimedInputs.add(inputs[0]);
            claimedInputs.add(inputs[1]);
            if (!tracked.has(host)) {
              registerWidget(host, inputs[0], inputs[1], "single-range");
              changed = true;
            }
          }
        }

        const formItems = document.querySelectorAll(".el-form-item, .ant-form-item, [class*='form-item']");
        for (const fi of formItems) {
          if (fi.closest && fi.closest("#dfm-platform-root, .dfmp-berp-shell")) continue;
          const inputs = Array.from(fi.querySelectorAll("input")).filter(
            (i) => !claimedInputs.has(i) && !i.disabled && i.type !== "hidden" && looksLikeDateInput(i)
          );
          if (inputs.length === 2) {
            const box = fi.querySelector(".el-form-item__content, .ant-form-item-control") || fi;
            claimedInputs.add(inputs[0]);
            claimedInputs.add(inputs[1]);
            if (!tracked.has(box)) {
              registerWidget(box, inputs[0], inputs[1], "dual-input");
              changed = true;
            }
          }
        }

        if (changed) updateDockState();
        if (sidePanelOpen) {
          if (changed || forceRenderPanel) renderSidePanelContent();
          else updateSidePanelRangesInPlace();
        }
      }

      function scheduleScanAll() {
        if (scanTimer) return;
        scanTimer = setTimeout(() => {
          scanTimer = 0;
          discoverDateRanges();
          scanOrderDetailPage();
        }, 220);
      }

      function onDocClickCapture(e) {
        if (activePickerPanel && leftRail.classList.contains("open")) {
          setTimeout(syncCalendarLeftShortcuts, 120);
        }
        if (!autoGuard || tracked.size === 0) return;
        const btn = e.target && e.target.closest && e.target.closest("button, .el-button, .ant-btn");
        if (!btn) return;
        if (btn.closest && btn.closest("#dfm-platform-root, .dfmp-berp-shell")) return;
        const txt = (btn.textContent || "").replace(/\s+/g, "").trim();
        if (!/^(查询|搜索|检索)$/.test(txt)) return;
        for (const w of tracked.values()) {
          checkAndGuardWidget(w, { force: true });
        }
      }

      /* ===== Side Panel UI (Zero-Flicker In-Place Updates) ===== */
      function updateSidePanelRangesInPlace() {
        if (!sideBodyRef || !Array.isArray(sideRenderedListRef)) return;
        for (let idx = 0; idx < sideRenderedListRef.length; idx++) {
          const w = sideRenderedListRef[idx];
          const span = sideBodyRef.querySelector(`.dfmp-dg-field-item[data-widx="${idx}"] .dfmp-dg-field-range`);
          if (!span || !w) continue;
          const { sVal, eVal } = readWidgetDates(w);
          const nextTxt = (sVal || eVal) ? `${sVal || "?"} ~ ${eVal || "?"}` : "已清空";
          if (span.textContent !== nextTxt) span.textContent = nextTxt;
        }
      }

      function renderSidePanelContent() {
        if (!sideBodyRef) return;
        const list = Array.from(tracked.values());
        sideRenderedListRef = list;
        const fieldsHtml = list.length
          ? list.map((w, idx) => {
              const { sVal, eVal } = readWidgetDates(w);
              const rangeStr = (sVal || eVal) ? `${sVal || "?"} ~ ${eVal || "?"}` : "已清空";
              return `
                <div class="dfmp-dg-field-item" data-widx="${idx}">
                  <div class="dfmp-dg-field-head">
                    <span class="dfmp-dg-field-name">${esc(w.label)}${w.allowFuture ? "（可查未来）" : ""}</span>
                    <span class="dfmp-dg-field-range">${esc(rangeStr)}</span>
                  </div>
                  <div class="dfmp-dg-field-ops">
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="prev3m">${B_ICONS.prev}<span>上3月</span></button>
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="7d">近7天</button>
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="1m">近1月</button>
                    <button class="dfmp-dg-btn is-primary" data-pidx="${idx}" data-pact="3m">近3月</button>
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="next3m"><span>下3月</span>${B_ICONS.next}</button>
                    <button class="dfmp-dg-btn is-danger" data-pidx="${idx}" data-pact="clear" title="同时清空开始和结束时间">${B_ICONS.clear}<span>清除</span></button>
                  </div>
                </div>
              `;
            }).join("")
          : `<div class="dfmp-dg-sub">当前页面未检测到日期范围筛选框。</div>`;

        sideBodyRef.innerHTML = `
          <div class="dfmp-dg-panel">
            <div class="dfmp-dg-card">
              <div class="dfmp-dg-card-title">
                <span>订单详情页分层优化</span>
                <span style="font-size:11px;font-weight:500;color:#909399;">v2.2.0</span>
              </div>
              <label class="dfmp-dg-row" style="cursor:pointer;">
                <span>启用三层视图（功能区 / 详情区 / 次要折叠）</span>
                <input type="checkbox" id="dfmp-dgp-order-ui" ${orderRedesignOn ? "checked" : ""} />
              </label>
              <div class="dfmp-dg-sub">${currentOrderContainer ? "当前页已识别订单详情表，已自动分层展示。" : (lastOrderDiag ? esc(lastOrderDiag) : "打开 SMT 订单详情页后将自动分层重构（点下方「重新扫描」可查看诊断）。")}</div>
            </div>
            <div class="dfmp-dg-card">
              <div class="dfmp-dg-card-title">搜索日期防呆与快捷翻窗</div>
              <label class="dfmp-dg-row" style="cursor:pointer;">
                <span>超 3 个月自动对齐另一边</span>
                <input type="checkbox" id="dfmp-dgp-guard" ${autoGuard ? "checked" : ""} />
              </label>
              <label class="dfmp-dg-row" style="cursor:pointer;">
                <span>翻窗 / 预设后自动点「查询」</span>
                <input type="checkbox" id="dfmp-dgp-autosearch" ${autoSearch ? "checked" : ""} />
              </label>
              <label class="dfmp-dg-row" style="cursor:pointer;">
                <span>点击日期框时在日历左侧显示快捷项</span>
                <input type="checkbox" id="dfmp-dgp-left" ${showLeftShortcuts ? "checked" : ""} />
              </label>
              <div class="dfmp-dg-row">
                <span>最大对齐跨度</span>
                <select class="dfmp-dg-select" id="dfmp-dgp-span">
                  <option value="89d" ${spanMode === "89d" ? "selected" : ""}>89 天（最稳妥）</option>
                  <option value="90d" ${spanMode === "90d" ? "selected" : ""}>90 天</option>
                  <option value="3months" ${spanMode === "3months" ? "selected" : ""}>3 个自然月</option>
                </select>
              </div>
            </div>
            <div class="dfmp-dg-card">
              <div class="dfmp-dg-card-title">
                <span>当前页已识别日期框 (${list.length})</span>
                <button class="dfmp-dg-btn" id="dfmp-dgp-rescan">重新扫描</button>
              </div>
              ${fieldsHtml}
            </div>
          </div>
        `;

        const cOrder = sideBodyRef.querySelector("#dfmp-dgp-order-ui");
        const cGuard = sideBodyRef.querySelector("#dfmp-dgp-guard");
        const cAutoS = sideBodyRef.querySelector("#dfmp-dgp-autosearch");
        const cLeft = sideBodyRef.querySelector("#dfmp-dgp-left");
        const sSpan = sideBodyRef.querySelector("#dfmp-dgp-span");
        const bRescan = sideBodyRef.querySelector("#dfmp-dgp-rescan");

        if (cOrder) cOrder.onchange = () => {
          orderRedesignOn = !!cOrder.checked;
          storage.set("orderRedesignOn", orderRedesignOn);
          if (orderRedesignOn) scanOrderDetailPage();
          else unmountOrderRedesign();
          updateDockState();
        };
        if (cGuard) cGuard.onchange = () => {
          autoGuard = !!cGuard.checked;
          storage.set("autoGuard", autoGuard);
          updateDockState();
        };
        if (cAutoS) cAutoS.onchange = () => {
          autoSearch = !!cAutoS.checked;
          storage.set("autoSearch", autoSearch);
        };
        if (cLeft) cLeft.onchange = () => {
          showLeftShortcuts = !!cLeft.checked;
          storage.set("showLeftShortcuts", showLeftShortcuts);
          if (!showLeftShortcuts) {
            leftRail.classList.remove("open");
            removeInjectedSidebarGroups();
          }
        };
        if (sSpan) sSpan.onchange = () => {
          spanMode = sSpan.value;
          storage.set("spanMode", spanMode);
        };
        if (bRescan) bRescan.onclick = () => {
          discoverDateRanges(true);
          scanOrderDetailPage();
          if (!currentOrderContainer) {
            lastOrderDiag = diagnoseOrderDom();
            renderSidePanelContent();
          }
          ui.toast(`已扫描(v2.2.0)：日期框 ${tracked.size} 个${currentOrderContainer ? " · 已识别订单详情表" : " · 未命中详情区"}`, 2200);
        };
        sideBodyRef.querySelectorAll("[data-pact]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-pidx"));
            const act = btn.getAttribute("data-pact");
            if (list[idx]) runQuickAction(list[idx], act, { closePopup: true });
          });
        });
      }

      function toggleSidePanel() {
        if (sidePanelOpen) {
          ui.closeSidePanel();
          return;
        }
        discoverDateRanges();
        scanOrderDetailPage();
        sidePanelOpen = true;
        updateDockState();
        sideBodyRef = document.createElement("div");
        renderSidePanelContent();
        ui.openSidePanel({
          title: "更好的ERP",
          badge: currentOrderContainer ? "订单分层中" : `${tracked.size} 个日期框`,
          contentEl: sideBodyRef,
          width: 356,
          onClose() {
            sidePanelOpen = false;
            sideBodyRef = null;
            updateDockState();
          }
        });
      }

      /* ===== Observers & Lifecycle (Strictly Ignores Own UI & Injected Nodes!) ===== */
      document.addEventListener("click", onDocClickCapture, true);
      const onScrollOrResize = () => {
        if (activePickerPanel) syncCalendarLeftShortcuts();
      };
      window.addEventListener("scroll", onScrollOrResize, true);
      window.addEventListener("resize", onScrollOrResize);
      window.addEventListener("hashchange", scheduleScanAll);

      const mo = new MutationObserver((records) => {
        let shouldScan = false;
        let shouldSyncPopup = false;
        for (let i = 0; i < records.length; i++) {
          const t = records[i].target;
          if (!t) continue;
          if (t.id === "dfm-platform-root" || (t.closest && t.closest("#dfm-platform-root"))) continue;
          if (t.classList && t.classList.contains("dfmp-berp-shell")) continue;
          if (t.closest && t.closest(".dfmp-berp-shell, .dfmp-dg-el-group")) continue;
          if (t.classList && (t.classList.contains("el-picker-panel") || t.classList.contains("ant-picker-dropdown"))) {
            shouldSyncPopup = true;
            continue;
          }
          if (t.closest && t.closest(".el-picker-panel, .ant-picker-dropdown")) {
            shouldSyncPopup = true;
            continue;
          }
          shouldScan = true;
          if (activeWidget) shouldSyncPopup = true;
        }
        if (shouldScan) scheduleScanAll();
        if (shouldSyncPopup && activeWidget) schedulePickerSync();
      });
      if (document.body) {
        mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
      }

      pollTimer = setInterval(() => {
        if (orderRedesignOn) scanOrderDetailPage();
        if (tracked.size > 0) {
          if (autoGuard) {
            for (const w of tracked.values()) checkAndGuardWidget(w);
          }
          if (sidePanelOpen) updateSidePanelRangesInPlace();
          if (activeWidget && showLeftShortcuts) {
            const vis = findVisibleCalendarPopup();
            if (vis && vis !== activePickerPanel) syncCalendarLeftShortcuts();
            else if (!vis && (activePickerPanel || leftRail.classList.contains("open"))) {
              activePickerPanel = null;
              leftRail.classList.remove("open");
            }
          }
        }
      }, 240);

      discoverDateRanges();
      scanOrderDetailPage();

      return {
        isActive: () => autoGuard || orderRedesignOn || sidePanelOpen,
        toggle: () => toggleSidePanel(),
        rescan: () => { discoverDateRanges(true); scanOrderDetailPage(); },
        getTrackedCount: () => tracked.size,
        hasOrderShell: () => Boolean(orderShellEl && document.contains(orderShellEl)),
        destroy() {
          clearTimeout(scanTimer);
          clearTimeout(pickerSyncTimer);
          if (pollTimer) { clearInterval(pollTimer); pollTimer = 0; }
          mo.disconnect();
          document.removeEventListener("click", onDocClickCapture, true);
          window.removeEventListener("scroll", onScrollOrResize, true);
          window.removeEventListener("resize", onScrollOrResize);
          window.removeEventListener("hashchange", scheduleScanAll);
          for (const w of tracked.values()) {
            for (const [t, ev, fn, cap] of w._handlers) t.removeEventListener(ev, fn, cap);
          }
          tracked.clear();
          unmountOrderRedesign();
          removeInjectedSidebarGroups();
          if (sidePanelOpen) ui.closeSidePanel();
          leftRail.remove();
        }
      };
    }
  };

  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === "function") {
    global.DFMPlatform.definePlugin(betterErpPlugin);
  } else if (global.DFMPlatform && typeof global.DFMPlatform.registerModule === "function") {
    global.DFMPlatform.registerModule(betterErpPlugin);
  } else {
    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];
    global.__DFM_PENDING_MODULES__.push(betterErpPlugin);
  }
})(window);
  };
  g.__DFM_STATIC_PLUGIN_FACTORIES__ = factories;
})(window);
