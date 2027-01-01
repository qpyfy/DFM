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
