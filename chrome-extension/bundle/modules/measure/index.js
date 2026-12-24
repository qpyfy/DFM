/**
 * SMT DFM Platform Module: 2D Multi-Measurement Ruler (v1.1.0 · SDK v1)
 * - Supports unlimited simultaneous measurements on 2D / Gerber PCB view
 * - Assigns a distinct high-contrast color to each measurement automatically
 * - Smart horizontal / vertical auto-snap, Shift 0°/45°/90° lock, Alt free angle
 * - Live camera pan/zoom tracking, Top/Bottom auto X-mirror calibration, mm/mil toggle
 * - Individual hover highlight, single copy/delete, undo (Ctrl+Z), batch copy, keep-annotations mode
 */
(function (global) {
  "use strict";

  const MM_TO_MIL = 1 / 0.0254;

  // Hand-drawn inline SVG icons (zero Emoji policy!)
  const M_ICONS = {
    copy: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
    del: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    check: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
  };

  // 10 distinct high-contrast CAD colors for consecutive measurements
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

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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
    const { autoSnap = true, shiftKey = false, altKey = false } = opts || {};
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

    // Smart Horizontal / Vertical Auto-Snap: <= 5.5° or <= 9px perpendicular screen tolerance
    const scale = Math.max(0.1, Number(pxPerMm) || 10);
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const degH = (Math.atan2(absDy, absDx) * 180) / Math.PI;
    const degV = (Math.atan2(absDx, absDy) * 180) / Math.PI;
    const perpHPx = absDy * scale;
    const perpVPx = absDx * scale;

    if (absDx >= absDy && (degH <= 5.5 || perpHPx <= 9)) {
      return { x: rawMm.x, y: originMm.y, snap: "H" };
    }
    if (absDy > absDx && (degV <= 5.5 || perpVPx <= 9)) {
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

  const measureModuleDef = {
    apiVersion: 1,
    id: "measure",
    name: "2D 多次测量标尺",
    shortName: "测距",
    version: "1.1.0",
    category: "测量工具",
    author: "SMT DFM Team",
    shortcut: "R",
    defaultEnabled: true,
    description: "支持连续多次 2D 测量并同时保留不同颜色标注、正交自动吸附、mm/mil 切换、画布标尺与一键复制。",
    highlights: [
      "支持同时保留多条不同高对比色彩的 2D 测量线，不再覆盖上一次测量",
      "自动水平/垂直正交吸附（Shift 锁 0°/45°/90°，Alt 临时自由角度）",
      "切至 3D 自动暂停清理并关闭 WebGL 标尺，切回 2D 按 PCB 毫米坐标无损恢复"
    ],
    usage: [
      "1. 点击右侧悬浮条标尺图标或按快捷键 R 启动（3D 下自动同步切 2D）",
      "2. 左键依次点击起点与终点留存标注，继续点击直接测下一条",
      "3. 按 Esc 结束取点但保留彩色标注，悬停列表可高亮并单条复制/删除"
    ],
    tags: ["2D", "多次测量", "多色区分", "正交吸附", "mm/mil"],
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

      // Persistent preferences
      let coordUnit = storage.get("unit", "mm") === "mil" ? "mil" : "mm";
      let autoSnap = storage.get("autoSnap", true) !== false;
      let engineRulerWanted = false;   // User's 2D ruler toggle preference
      let engineRulerApplied = false;  // Actual WebGL openRuler state (always forced false in 3D!)

      // Multi-measurement state
      let pickingActive = false;       // True when click-to-measure crosshair mode is ON
      let annotationsVisible = true;   // Saved measurements remain visible even after exiting picking mode
      let measurements = [];           // [{ id, seq, colorIdx, start: {x,y}, end: {x,y,snap} }]
      let nextSeq = 1;                 // Monotonically increasing measurement number (#1, #2, ...)
      let draftStartMm = null;         // { x, y } while waiting for 2nd click
      let hoverHighlightId = null;     // ID of saved measurement hovered in list
      let listCollapsed = false;

      let shiftDown = false;
      let altDown = false;
      let cachedCamBBox = null;
      let lastXInverted = false;
      let isIn3DView = Boolean(bridge.is2DHint === false || (typeof bridge.isErpDomIn3D === "function" && bridge.isErpDomIn3D()));
      let renderRaf = 0;
      let bboxRaf = 0;
      let drawSeq = 0;                 // Cancels stale async drawOverlay() results after 2D->3D switch
      let modeSettleTimers = [];
      let pointerDownPos = null;
      let rightDownPos = null;
      let boundCanvas = null;
      let resizeObserver = null;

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

      async function setEngineRulerState(wantOn) {
        const target = Boolean(wantOn) && !isCurrently3D();
        if (target === engineRulerApplied) return;
        engineRulerApplied = target;
        if (target) {
          await bridge.rpc("/engine/scene/setUnit", coordUnit, 500).catch(() => {});
        }
        await bridge.rpc("/engine/scene/setOpenRuler", target, 500).catch(() => {});
        await bridge.requestRender();
      }

      function getNextPalette() {
        return MEASURE_PALETTE[(nextSeq - 1) % MEASURE_PALETTE.length];
      }

      function getPaletteByIdx(idx) {
        return MEASURE_PALETTE[((idx % MEASURE_PALETTE.length) + MEASURE_PALETTE.length) % MEASURE_PALETTE.length];
      }

      /* ===== DOM Creation ===== */
      const svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svgEl.setAttribute("class", "dfmp-measure-svg");
      ui.root.appendChild(svgEl);

      const hudEl = document.createElement("div");
      hudEl.className = "dfmp-measure-hud";
      hudEl.innerHTML = `
        <span class="dfmp-m-title">
          <span class="dfmp-m-swatch" id="dfmp-m-next-swatch"></span>
          <span>多次测距</span>
        </span>
        <span class="dfmp-m-readout" id="dfmp-m-readout">点击板面定起点</span>
        <span class="dfmp-m-snap" id="dfmp-m-snap"></span>
        <button class="dfmp-m-btn" id="dfmp-m-unit" title="切换单位 (mm / mil)">mm</button>
        <button class="dfmp-m-btn" id="dfmp-m-snap-btn" title="水平/垂直自动吸附（按住 Shift 锁 0°/45°/90°，按住 Alt 自由角度）">正交吸附</button>
        <button class="dfmp-m-btn" id="dfmp-m-ruler" title="开启/关闭 2D 画布四周原生刻度标尺">画布标尺</button>
        <button class="dfmp-m-btn" id="dfmp-m-undo" title="撤销当前起点或删除上一条测量 (Ctrl+Z)">撤销</button>
        <button class="dfmp-m-btn" id="dfmp-m-copy" title="复制全部测量结果到剪贴板">复制全部</button>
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
            <button class="dfmp-m-btn" id="dfmp-ml-toggle-vis" style="height:21px;padding:0 6px;font-size:11px;" title="显示或隐藏画布上的测量线">隐藏</button>
            <button class="dfmp-m-btn" id="dfmp-ml-collapse" style="height:21px;padding:0 6px;font-size:11px;" title="折叠/展开记录列表">收起</button>
            <button class="dfmp-m-btn danger" id="dfmp-ml-clear-all" style="height:21px;padding:0 6px;font-size:11px;" title="清空全部测量记录">清空</button>
          </div>
        </div>
        <div class="dfmp-ml-body" id="dfmp-ml-body"></div>
      `;
      ui.root.appendChild(listCardEl);

      const swatchEl = hudEl.querySelector("#dfmp-m-next-swatch");
      const readoutEl = hudEl.querySelector("#dfmp-m-readout");
      const snapBadgeEl = hudEl.querySelector("#dfmp-m-snap");
      const btnUnit = hudEl.querySelector("#dfmp-m-unit");
      const btnSnap = hudEl.querySelector("#dfmp-m-snap-btn");
      const btnRuler = hudEl.querySelector("#dfmp-m-ruler");
      const btnUndo = hudEl.querySelector("#dfmp-m-undo");
      const btnCopy = hudEl.querySelector("#dfmp-m-copy");
      const btnClear = hudEl.querySelector("#dfmp-m-clear");
      const btnExit = hudEl.querySelector("#dfmp-m-exit");

      const mlTitleEl = listCardEl.querySelector("#dfmp-ml-title");
      const mlBodyEl = listCardEl.querySelector("#dfmp-ml-body");
      const btnMlVis = listCardEl.querySelector("#dfmp-ml-toggle-vis");
      const btnMlCollapse = listCardEl.querySelector("#dfmp-ml-collapse");
      const btnMlClearAll = listCardEl.querySelector("#dfmp-ml-clear-all");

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
        return annotationsVisible && measurements.length > 0;
      }

      function updateDockBadge() {
        ui.setButtonActive(pickingActive);
        ui.setButtonBadge(measurements.length > 0 ? measurements.length : 0);
      }

      function syncListCard() {
        const count = measurements.length;
        // Hide 2D measurement list card while in 3D view (records stay safely preserved & auto-restore in 2D!)
        listCardEl.classList.toggle("open", count > 0 && !isCurrently3D());
        mlTitleEl.textContent = `已保留测量 (${count})`;
        btnMlVis.textContent = annotationsVisible ? "隐藏" : "显示";
        btnMlVis.classList.toggle("active", !annotationsVisible);
        btnMlCollapse.textContent = listCollapsed ? "展开" : "收起";
        mlBodyEl.classList.toggle("collapsed", listCollapsed);

        if (count === 0) {
          mlBodyEl.innerHTML = "";
          return;
        }

        const frag = document.createDocumentFragment();
        for (const m of measurements) {
          const pal = getPaletteByIdx(m.colorIdx);
          const d = formatCoordData(m.end, m.start, coordUnit);
          const snapTxt = m.end.snap === "H" ? "水平" : (m.end.snap === "V" ? "垂直" : (m.end.snap === "D45" ? "45°" : d.angStr));
          const row = document.createElement("div");
          row.className = "dfmp-ml-row";
          row.dataset.mid = String(m.id);
          row.innerHTML = `
            <div class="dfmp-ml-left">
              <span class="dfmp-ml-idx" style="background:${pal.badgeBg};">#${m.seq}</span>
              <div class="dfmp-ml-info">
                <div class="dfmp-ml-dist">${esc(d.distStr)} ${esc(d.unit)} <span style="font-size:10.5px;color:var(--dfmp-ink-2);font-weight:500;">${esc(snapTxt)}</span></div>
                <div class="dfmp-ml-sub">ΔX ${esc(d.dxStr)} · ΔY ${esc(d.dyStr)}</div>
              </div>
            </div>
            <div class="dfmp-ml-ops">
              <button class="dfmp-ml-icon-btn copy" title="复制此条测量">${M_ICONS.copy}</button>
              <button class="dfmp-ml-icon-btn del" title="删除此条测量">${M_ICONS.del}</button>
            </div>
          `;
          row.addEventListener("mouseenter", () => {
            hoverHighlightId = m.id;
            scheduleDraw(false);
          });
          row.addEventListener("mouseleave", () => {
            if (hoverHighlightId === m.id) {
              hoverHighlightId = null;
              scheduleDraw(false);
            }
          });
          row.querySelector(".copy").addEventListener("click", (e) => {
            e.stopPropagation();
            copyMeasurements([m]);
          });
          row.querySelector(".del").addEventListener("click", (e) => {
            e.stopPropagation();
            removeMeasurement(m.id);
          });
          frag.appendChild(row);
        }
        mlBodyEl.innerHTML = "";
        mlBodyEl.appendChild(frag);
      }

      function renderHud(rect) {
        if (!pickingActive) {
          hudEl.classList.remove("open");
          return;
        }
        hudEl.classList.add("open");
        const nextPal = getNextPalette();
        swatchEl.style.background = nextPal.stroke;
        btnUnit.textContent = coordUnit;
        btnSnap.classList.toggle("active", autoSnap);
        btnSnap.innerHTML = autoSnap ? `<span>正交吸附</span>${M_ICONS.check}` : `<span>正交吸附</span>`;
        btnRuler.classList.toggle("ruler-on", engineRulerWanted && engineRulerApplied);
        btnUndo.disabled = !draftStartMm && measurements.length === 0;
        btnClear.disabled = !draftStartMm && measurements.length === 0;

        if (isIn3DView) {
          snapBadgeEl.className = "dfmp-m-snap";
          snapBadgeEl.textContent = "";
          readoutEl.innerHTML = `<span style="color:var(--dfmp-warn);font-weight:600;">当前为 3D 视图</span> · 请切回 2D / Gerber 视图测量`;
          return;
        }

        const cursor = bridge.lastCursorMm;
        const activeEnd = draftStartMm && cursor
          ? snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {
              autoSnap,
              shiftKey: shiftDown,
              altKey: altDown
            })
          : null;

        const snapKind = activeEnd ? (activeEnd.snap || "none") : "none";
        if (snapKind === "H") {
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
          const d = formatCoordData(cursor, null, coordUnit);
          const cntNote = measurements.length > 0 ? `已留 ${measurements.length} 条 · ` : "";
          readoutEl.innerHTML =
            `<span style="color:var(--dfmp-accent);font-weight:600;">${cntNote}点击定 #${nextSeq} 起点</span> · ` +
            `X <span class="dfmp-m-val">${esc(d.xStr)}</span> Y <span class="dfmp-m-val">${esc(d.yStr)}</span> ${esc(d.unit)}`;
        } else {
          readoutEl.textContent = `移动鼠标到 2D 板面，点击定 #${nextSeq} 起点`;
        }
      }

      /* ===== SVG Drawing (Multi-Color Segments + Live Draft) ===== */
      function buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, opts) {
        const { isDraft = false, isHighlighted = false } = opts || {};
        const pal = getPaletteByIdx(seg.colorIdx);
        const p0 = pcbMmToScreenPx(seg.start.x, seg.start.y, bbox, rect, xInv);
        const p1 = pcbMmToScreenPx(seg.end.x, seg.end.y, bbox, rect, xInv);
        const snap = seg.end.snap || "none";
        const d = formatCoordData(seg.end, seg.start, coordUnit);
        const lineW = isHighlighted ? 3.4 : (isDraft ? 2.4 : 2.2);
        const haloW = isHighlighted ? 6.2 : 4.4;

        // Full-axis snap guide ONLY for active draft line (keeps saved canvas clean!)
        if (isDraft) {
          if (snap === "H") {
            parts.push(`<line x1="0" y1="${p0.y.toFixed(1)}" x2="${W}" y2="${p0.y.toFixed(1)}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="6 4"/>`);
          } else if (snap === "V") {
            parts.push(`<line x1="${p0.x.toFixed(1)}" y1="0" x2="${p0.x.toFixed(1)}" y2="${H}" stroke="${pal.guide}" stroke-width="1.2" stroke-dasharray="6 4"/>`);
          }
        }

        // Diagonal orthogonal ΔX / ΔY right-triangle projection guides
        const dxPx = Math.abs(p1.x - p0.x);
        const dyPx = Math.abs(p1.y - p0.y);
        if (snap === "none" || snap === "D45") {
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

        // Main line (dark contrast halo + distinct palette foreground stroke)
        const dashAttr = isDraft ? ` stroke-dasharray="7 4"` : "";
        parts.push(
          `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="rgba(15,23,42,0.78)" stroke-width="${haloW}" stroke-linecap="round"/>`,
          `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="${lineW}" stroke-linecap="round"${dashAttr}/>`
        );

        // Origin & Endpoint markers in this measurement's distinct color
        parts.push(
          `<circle cx="${p0.x.toFixed(1)}" cy="${p0.y.toFixed(1)}" r="${isHighlighted ? 6.5 : 5}" fill="${pal.soft}" stroke="${pal.stroke}" stroke-width="1.8"/>`,
          `<line x1="${(p0.x - 9).toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${(p0.x + 9).toFixed(1)}" y2="${p0.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.4"/>`,
          `<line x1="${p0.x.toFixed(1)}" y1="${(p0.y - 9).toFixed(1)}" x2="${p0.x.toFixed(1)}" y2="${(p0.y + 9).toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.4"/>`,
          `<circle cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="${isHighlighted ? 5.8 : 4.5}" fill="${pal.stroke}" stroke="#ffffff" stroke-width="1.5"/>`,
          `<line x1="${(p1.x - 9).toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${(p1.x + 9).toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.2"/>`,
          `<line x1="${p1.x.toFixed(1)}" y1="${(p1.y - 9).toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${(p1.y + 9).toFixed(1)}" stroke="${pal.stroke}" stroke-width="1.2"/>`
        );

        // Floating midpoint dimension pill with #N colored index chip!
        const snapPrefix = snap === "H" ? "水平 " : (snap === "V" ? "垂直 " : (snap === "D45" ? "45° " : ""));
        const idxLbl = `#${seg.seq}`;
        const valLbl = `${snapPrefix}${d.distStr} ${d.unit}`;
        const idxW = idxLbl.length * 7.2 + 10;
        const valW = valLbl.length * 7.2 + 12;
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
          // Abort if view switched to 3D or a newer draw superseded this async call!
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
        renderHud(rect);

        const bbox = cachedCamBBox;
        const W = rect.width;
        const H = rect.height;

        // Self-calibrate X mirror direction from live cursor
        let xInv = !bridge.isTopView;
        const spanX = bbox.maxX - bbox.minX;
        const cursor = bridge.lastCursorMm;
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

        const parts = [];

        // 1. Draw all saved measurements (each with its own distinct color!)
        if (annotationsVisible && measurements.length > 0) {
          for (const seg of measurements) {
            buildSegmentSvg(parts, seg, bbox, rect, xInv, W, H, {
              isDraft: false,
              isHighlighted: hoverHighlightId === seg.id
            });
          }
        }

        // 2. Draw active picking state (aiming crosshair OR live rubber-band draft)
        if (pickingActive) {
          const nextPal = getNextPalette();
          if (!draftStartMm) {
            if (cursor) {
              const cp = pcbMmToScreenPx(cursor.x, cursor.y, bbox, rect, xInv);
              const d = formatCoordData(cursor, null, coordUnit);
              const lbl = `#${nextSeq}  X ${d.xStr}  Y ${d.yStr} ${d.unit}`;
              const boxW = lbl.length * 6.9 + 14;
              const lx = Math.min(W - boxW - 10, Math.max(10, cp.x + 14));
              const ly = Math.max(26, cp.y - 14);
              parts.push(
                `<line x1="0" y1="${cp.y.toFixed(1)}" x2="${W}" y2="${cp.y.toFixed(1)}" stroke="${nextPal.guide}" stroke-width="1" stroke-dasharray="5 4"/>`,
                `<line x1="${cp.x.toFixed(1)}" y1="0" x2="${cp.x.toFixed(1)}" y2="${H}" stroke="${nextPal.guide}" stroke-width="1" stroke-dasharray="5 4"/>`,
                `<circle cx="${cp.x.toFixed(1)}" cy="${cp.y.toFixed(1)}" r="4.5" fill="none" stroke="${nextPal.stroke}" stroke-width="1.8"/>`,
                `<rect x="${lx.toFixed(1)}" y="${(ly - 15).toFixed(1)}" width="${boxW.toFixed(1)}" height="20" rx="4" fill="rgba(15,23,42,0.9)" stroke="${nextPal.stroke}" stroke-width="1.1"/>`,
                `<text x="${(lx + 7).toFixed(1)}" y="${(ly - 1).toFixed(1)}" fill="#f8fafc" font-size="11" font-family="Consolas,Menlo,monospace" font-weight="700">${esc(lbl)}</text>`
              );
            }
          } else {
            const endObj = cursor
              ? snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {
                  autoSnap,
                  shiftKey: shiftDown,
                  altKey: altDown
                })
              : null;
            if (endObj) {
              buildSegmentSvg(
                parts,
                { seq: nextSeq, colorIdx: nextSeq - 1, start: draftStartMm, end: endObj },
                bbox,
                rect,
                xInv,
                W,
                H,
                { isDraft: true, isHighlighted: false }
              );
            } else {
              const p0 = pcbMmToScreenPx(draftStartMm.x, draftStartMm.y, bbox, rect, xInv);
              parts.push(
                `<circle cx="${p0.x.toFixed(1)}" cy="${p0.y.toFixed(1)}" r="6" fill="${nextPal.soft}" stroke="${nextPal.stroke}" stroke-width="1.8"/>`
              );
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

      /* ===== ERP 2D <-> 3D Clean Handoff ===== */
      function enter3DSuspend(opts) {
        const { silent = false } = opts || {};
        const wasPicking = pickingActive;
        const hadSaved = measurements.length > 0;
        const wasAlready3D = isIn3DView && !wasPicking && !svgEl.classList.contains("open") && !hudEl.classList.contains("open") && !listCardEl.classList.contains("open");

        clearModeSettleTimers();
        if (renderRaf) { cancelAnimationFrame(renderRaf); renderRaf = 0; }
        if (bboxRaf) { cancelAnimationFrame(bboxRaf); bboxRaf = 0; }
        drawSeq++;

        isIn3DView = true;
        cachedCamBBox = null;
        pickingActive = false;
        draftStartMm = null;
        pointerDownPos = null;
        rightDownPos = null;
        shiftDown = false;
        altDown = false;

        const canvas = bridge.getCanvas();
        if (canvas && canvas.style.cursor === "crosshair") {
          canvas.style.cursor = "";
        }

        // Hide all 2D-only overlays so 3D viewport stays 100% clean and zero-overhead
        svgEl.classList.remove("open");
        svgEl.innerHTML = "";
        hudEl.classList.remove("open");
        listCardEl.classList.remove("open");

        // Force-disable WebGL 2D ruler in 3D mode to prevent WebGL depth/tick corruption!
        if (engineRulerApplied) {
          setEngineRulerState(false);
        }

        updateDockBadge();
        if (!silent && !wasAlready3D && (wasPicking || hadSaved)) {
          if (hadSaved) {
            ui.toast(`已切至 3D 视图，2D 测距已自动暂停（已保留 ${measurements.length} 条标注，切回 2D 自动恢复）`, 3000);
          } else {
            ui.toast("已切至 3D 视图，2D 测距已自动退出", 2200);
          }
        }
      }

      function onReturnTo2D() {
        clearModeSettleTimers();
        isIn3DView = false;
        cachedCamBBox = null;
        if (engineRulerWanted && (pickingActive || measurements.length > 0)) {
          setEngineRulerState(true);
        }
        syncListCard();
        if (measurements.length > 0 && annotationsVisible) {
          // Wait briefly for ERP's 2D camera transition to finish before fetching bbox
          modeSettleTimers.push(setTimeout(() => {
            if (!isCurrently3D()) scheduleDraw(true);
          }, 90));
          modeSettleTimers.push(setTimeout(() => {
            if (!isCurrently3D()) scheduleDraw(true);
          }, 260));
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
          ui.toast("未能切换至 2D 视图，请先手动点击页面顶部的「2D」按钮后再测距", 3200);
          return;
        }
        cachedCamBBox = res.bbox;
        isIn3DView = false;
        // Wait for ERP's native measure to deactivate BEFORE applying crosshair cursor (fixes async cursor overwrite!)
        await bridge.rpc("/engine/measure/deactive", { clearContent: true }, 400).catch(() => {});

        pickingActive = true;
        annotationsVisible = true;
        draftStartMm = null;
        pointerDownPos = null;
        rightDownPos = null;

        const canvas = bridge.getCanvas();
        if (canvas) canvas.style.cursor = "crosshair";
        if (engineRulerWanted) {
          setEngineRulerState(true);
        }
        updateDockBadge();
        syncListCard();
        scheduleDraw(true);

        if (res.switched) {
          ui.toast("已同步切至 2D 视图，左键连续点击可留下多条不同颜色测量（切回 3D 自动暂停）");
        } else {
          ui.toast("多次测距已开启：点起点→点终点自动留存，继续点画下一条（Esc 结束取点）");
        }
      }

      async function deactivatePicking(opts) {
        const { clearAll = false, silent = false } = opts || {};
        pickingActive = false;
        draftStartMm = null;
        pointerDownPos = null;
        rightDownPos = null;
        const canvas = bridge.getCanvas();
        if (canvas && canvas.style.cursor === "crosshair") canvas.style.cursor = "";
        if (clearAll) {
          measurements = [];
          nextSeq = 1;
          hoverHighlightId = null;
        }
        if (clearAll && (engineRulerWanted || engineRulerApplied)) {
          engineRulerWanted = false;
          await setEngineRulerState(false);
        }
        updateDockBadge();
        syncListCard();
        scheduleDraw(false);
        if (!silent) {
          ui.toast(
            measurements.length > 0
              ? `已结束取点（画布保留 ${measurements.length} 条彩色标注，随时可点「清空」）`
              : "已退出测距模式"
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

      function clearAllMeasurements() {
        draftStartMm = null;
        measurements = [];
        nextSeq = 1;
        hoverHighlightId = null;
        updateDockBadge();
        syncListCard();
        scheduleDraw(false);
        ui.toast("已清空全部测量标注");
      }

      function undoLast() {
        if (draftStartMm) {
          draftStartMm = null;
          scheduleDraw(false);
          ui.toast("已取消当前未完成起点");
          return;
        }
        if (measurements.length > 0) {
          const removed = measurements.pop();
          if (measurements.length === 0) nextSeq = 1;
          updateDockBadge();
          syncListCard();
          scheduleDraw(false);
          ui.toast(`已撤销测量 #${removed.seq}`);
        }
      }

      async function copyMeasurements(list) {
        const arr = list && list.length ? list : measurements;
        if (arr.length === 0) {
          ui.toast("当前没有可复制的测量记录");
          return;
        }
        const lines = arr.map((m) => {
          const d0 = formatCoordData(m.start, null, coordUnit);
          const d1 = formatCoordData(m.end, m.start, coordUnit);
          return `#${m.seq} 直线=${d1.distStr}${d1.unit} (ΔX=${d1.dxStr}, ΔY=${d1.dyStr}, 角度=${d1.angStr}) | 起点(${d0.xStr},${d0.yStr}) -> 终点(${d1.xStr},${d1.yStr})`;
        });
        const text = lines.join("\n");
        try {
          await navigator.clipboard.writeText(text);
          ui.toast(arr.length === 1 ? `已复制 #${arr[0].seq} 测量结果` : `已复制全部 ${arr.length} 条测量结果`);
        } catch {
          ui.toast("剪贴板不可用：" + lines[0]);
        }
      }

      /* ===== Button Bindings ===== */
      btnUnit.addEventListener("click", async () => {
        coordUnit = coordUnit === "mm" ? "mil" : "mm";
        storage.set("unit", coordUnit);
        if (engineRulerApplied && !isCurrently3D()) {
          await bridge.rpc("/engine/scene/setUnit", coordUnit, 500).catch(() => {});
          await bridge.requestRender();
        }
        syncListCard();
        scheduleDraw(false);
      });

      btnSnap.addEventListener("click", () => {
        autoSnap = !autoSnap;
        storage.set("autoSnap", autoSnap);
        scheduleDraw(false);
        ui.toast(autoSnap ? "已开启水平/垂直自动吸附（按住 Alt 临时自由角度）" : "已关闭自动吸附（按住 Shift 仍可锁 0°/45°/90°）");
      });

      btnRuler.addEventListener("click", async () => {
        if (isCurrently3D()) {
          ui.toast("画布边缘标尺仅在 2D 视图下可用");
          return;
        }
        engineRulerWanted = !engineRulerWanted;
        await setEngineRulerState(engineRulerWanted);
        renderHud(syncSvgRect());
        ui.toast(engineRulerWanted ? `已开启画布边缘刻度标尺 (${coordUnit}，切至 3D 自动关闭)` : "已关闭画布边缘刻度标尺");
      });

      btnUndo.addEventListener("click", () => undoLast());
      btnCopy.addEventListener("click", () => copyMeasurements(measurements));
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
      function onCanvasPointerDown(e) {
        if (!pickingActive || isCurrently3D()) return;
        if (e.button === 0) {
          pointerDownPos = { x: e.clientX, y: e.clientY };
        } else if (e.button === 2) {
          rightDownPos = { x: e.clientX, y: e.clientY };
        }
      }

      function onCanvasPointerUp(e) {
        if (!pickingActive || isCurrently3D()) {
          pointerDownPos = null;
          rightDownPos = null;
          return;
        }

        // Right-click (without drag): cancel current draft point first
        if (e.button === 2 && rightDownPos) {
          const movedR = Math.hypot(e.clientX - rightDownPos.x, e.clientY - rightDownPos.y);
          rightDownPos = null;
          if (movedR < 5 && draftStartMm) {
            draftStartMm = null;
            scheduleDraw(false);
            ui.toast("已取消当前未完成起点");
          }
          return;
        }

        if (e.button !== 0 || !pointerDownPos) return;
        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        pointerDownPos = null;
        if (moved >= 5 || isCurrently3D()) return; // Panning >=5px never drops a point!

        const cursor = bridge.lastCursorMm;
        if (!cursor) return;

        if (!draftStartMm) {
          // Click 1: start a new measurement in next distinct color
          draftStartMm = { x: cursor.x, y: cursor.y };
          scheduleDraw(false);
        } else {
          // Click 2: commit snapped measurement and immediately get ready for next one!
          const rect = syncSvgRect();
          const snapped = snapMeasurePointMm(draftStartMm, cursor, getPxPerMm(rect), {
            autoSnap,
            shiftKey: e.shiftKey || shiftDown,
            altKey: e.altKey || altDown
          });
          const seq = nextSeq++;
          const colorIdx = seq - 1;
          const rec = {
            id: `${Date.now()}_${seq}`,
            seq,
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
          ui.toast(`已留存 #${seq} (${pal.name})：${d.distStr} ${d.unit} · 继续点击可测下一条`);
        }
      }

      function onCanvasPointerCancel() {
        pointerDownPos = null;
        rightDownPos = null;
      }

      function onCanvasPointerMove(e) {
        if (isCurrently3D()) return;
        if (e.buttons !== 0 && shouldRenderOverlay()) {
          scheduleDraw(true);
        }
      }

      function onCanvasWheel() {
        if (isCurrently3D()) return;
        if (shouldRenderOverlay()) scheduleDraw(true);
      }

      function onCanvasContextMenu(e) {
        if (pickingActive && !isCurrently3D() && draftStartMm) {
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
        canvas.addEventListener("wheel", onCanvasWheel, { passive: true });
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
        boundCanvas.removeEventListener("wheel", onCanvasWheel);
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
          if (draftStartMm) scheduleDraw(false);
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
          if (draftStartMm || measurements.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            undoLast();
          }
        }
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          if (draftStartMm) {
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
          if (pickingActive && !isCurrently3D() && draftStartMm) scheduleDraw(false);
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

      // Attach to current canvas and react to SPA canvas remounts / engine events
      attachCanvas(bridge.getCanvas());
      const offCanvas = bus.on("engine:canvasChanged", (c) => attachCanvas(c));
      const offMouse = bus.on("engine:mouseMoved", () => {
        if (pickingActive && !isCurrently3D()) scheduleDraw(false);
      });
      const offCam = bus.on("engine:cameraUpdate", () => {
        if (!isCurrently3D() && shouldRenderOverlay()) scheduleDraw(true);
      });
      const offMode = bus.on("camera:mode", (ev) => {
        if (ev && ev.is2D === false) {
          enter3DSuspend({ silent: false });
        } else if (ev && ev.is2D === true) {
          onReturnTo2D();
        }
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
        destroy() {
          clearModeSettleTimers();
          if (renderRaf) { cancelAnimationFrame(renderRaf); renderRaf = 0; }
          if (bboxRaf) { cancelAnimationFrame(bboxRaf); bboxRaf = 0; }
          deactivatePicking({ clearAll: true, silent: true });
          detachCanvas();
          offCanvas();
          offMouse();
          offCam();
          offMode();
          offSide();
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
