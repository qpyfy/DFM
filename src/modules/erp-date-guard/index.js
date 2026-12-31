/**
 * SMT DFM Platform Module: ERP Date-Range Auto-Guard & Quick Quarter Shifter (v1.0.0 · SDK v1)
 * - Auto-aligns date-range search fields (e.g. 确认时间, 交期) whenever span exceeds 3 months (default 89 days)
 *   so users are never blocked by the "只能搜索3个月" popup after editing one side of a date range!
 * - Floating zero-intrusion Quick-Shift Bar on hover/focus: [◀ 上3月] [近7天] [近1月] [近3月] [下3月 ▶] + optional Auto-Search
 * - Supports Vue 2 Element UI, Vue 3 Element Plus, Ant Design / Ant Design Vue, and native dual date inputs
 * - Zero Emoji, pure hand-drawn SVG icons, 100% --dfmp-* light/dark frosted-glass theme sync
 */
(function (global) {
  "use strict";

  const MS_PER_DAY = 86400000;

  // Hand-drawn inline SVG icons (zero Emoji policy!)
  const DG_ICONS = {
    main: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"></rect><line x1="16" y1="2.5" x2="16" y2="6.5"></line><line x1="8" y1="2.5" x2="8" y2="6.5"></line><line x1="3" y1="10" x2="21" y2="10"></line><polyline points="9 15.2 11.2 17.4 15.5 13.1"></polyline></svg>`,
    prev: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>`,
    next: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
    cal: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"></rect><line x1="16" y1="2.5" x2="16" y2="6.5"></line><line x1="8" y1="2.5" x2="8" y2="6.5"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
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
      // Moment.js / Day.js object detection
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

  const erpDateGuardPlugin = {
    apiVersion: 1,
    id: "erp-date-guard",
    name: "ERP 日期防呆快查",
    shortName: "日期快查",
    version: "1.0.1",
    category: "ERP 效率",
    author: "SMT DFM Team",
    shortcut: "",
    defaultEnabled: true,
    description: "优化 ERP 确认时间、交期等 3 个月查询限制：修改单边日期跨度超 3 个月时自动顺推/拉齐另一边不再弹窗卡住；悬停或聚焦日期框浮现「上3月 / 近7天 / 近1月 / 近3月 / 下3月」快捷翻窗条，一键平移并自动查询。",
    highlights: [
      "日期防呆自动联动：改开始时间超 3 个月自动顺推结束时间，改结束时间自动拉齐开始时间，点查询前自动兜底对齐，零报错拦截",
      "一键滑动翻窗：悬停/聚焦日期框浮现「◀ 上3月 / 近7天 / 近1月 / 近3月 / 下3月 ▶」极简浮条，支持翻窗后自动点击查询",
      "自动区分「交期（允许未来日期）」与「确认/创建时间（不超今天）」，零侵入 ERP 原表单排版并 100% 同步浅/深毛玻璃主题"
    ],
    usage: [
      "1. 安装启用后在 ERP 列表页自动生效，修改确认时间或交期超 3 个月时自动对齐",
      "2. 鼠标移到或点击任意日期范围框，使用浮现的「◀ 上3月 / 下3月 ▶ / 近3月」一键翻窗查询",
      "3. 点击右侧悬浮条日历图标可打开设置面板，随时切换自动对齐、自动搜索及跨度上限（89天 / 90天 / 3自然月）"
    ],
    tags: ["ERP效率", "日期防呆", "3个月限制", "快捷翻窗", "确认时间", "交期"],
    icon: DG_ICONS.main,
    pedestal: {
      preset: "gallery-white",
      depth: 48,
      thickness: 38,
      plaqueText: "DATE GUARD",
      pattern: "bevel"
    },

    mount(ctx) {
      const { ui, storage } = ctx;

      // Persistent settings
      let autoGuard = storage.get("autoGuard", true) !== false;
      let autoSearch = storage.get("autoSearch", true) !== false;
      let showFloatBar = storage.get("showFloatBar", true) !== false;
      let spanMode = storage.get("spanMode", "89d"); // "89d" | "90d" | "3months"
      if (!["89d", "90d", "3months"].includes(spanMode)) spanMode = "89d";

      // Tracked date-range widgets on current page
      // Map<HTMLElement, { el, startInp, endInp, kind, label, allowFuture, prevStart, prevEnd, lastAutoAt, templateMeta }>
      const tracked = new Map();
      let activeWidget = null;
      let hideBarTimer = 0;
      let scanTimer = 0;
      let pollTimer = 0;
      let sidePanelOpen = false;
      let sideBodyRef = null;
      let sideRenderedListRef = null;

      /* ===== Floating Quick-Shift Bar (Rendered inside #dfm-platform-root, zero ERP DOM mutation!) ===== */
      const floatBar = document.createElement("div");
      floatBar.className = "dfmp-dg-bar";
      floatBar.innerHTML = `
        <span class="dfmp-dg-label" id="dfmp-dg-bar-lbl">${DG_ICONS.cal}<span id="dfmp-dg-bar-name">日期</span></span>
        <button class="dfmp-dg-btn" data-act="prev3m" title="起止时间整体往前平移一个 3 个月窗口">${DG_ICONS.prev}<span>上3月</span></button>
        <button class="dfmp-dg-btn" data-act="7d" title="最近 7 天">近7天</button>
        <button class="dfmp-dg-btn" data-act="1m" title="最近 1 个月">近1月</button>
        <button class="dfmp-dg-btn is-primary" data-act="3m" title="最近 3 个月（合规满窗）">近3月</button>
        <button class="dfmp-dg-btn" data-act="next3m" title="起止时间整体往后平移一个 3 个月窗口"><span>下3月</span>${DG_ICONS.next}</button>
        <label class="dfmp-dg-chk" title="点击快捷翻窗后自动点击页面「查询/搜索」按钮">
          <input type="checkbox" id="dfmp-dg-auto-search" ${autoSearch ? "checked" : ""} />
          <span>自动搜</span>
        </label>
      `;
      ui.root.appendChild(floatBar);

      const barNameEl = floatBar.querySelector("#dfmp-dg-bar-name");
      const barAutoSearchChk = floatBar.querySelector("#dfmp-dg-auto-search");

      function updateDockState() {
        ui.setButtonActive(autoGuard || sidePanelOpen);
        ui.setButtonBadge(tracked.size > 0 ? tracked.size : 0);
      }

      /* ===== Widget Value Read / Write ===== */
      function readWidgetDates(w) {
        const sVal = String(w.startInp.value || "").trim();
        const eVal = String(w.endInp.value || "").trim();
        const sp = parseDateText(sVal);
        const ep = parseDateText(eVal);
        if (sp) w.templateMeta = sp;
        else if (ep) w.templateMeta = ep;
        return { sVal, eVal, sp, ep };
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
          // 1) Vue 2 Element UI / AntD Vue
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
          // 2) Vue 3 Element Plus / AntD Vue 3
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
          // 3) Always sync underlying DOM inputs too (covers React AntD & plain inputs!)
          if (w.startInp.value !== sStr) setNativeInputValue(w.startInp, sStr);
          if (w.endInp.value !== eStr) setNativeInputValue(w.endInp, eStr);
        } else {
          // Dual separate date inputs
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

        if (o.toastText) ui.toast(o.toastText, 2400);
        if (sidePanelOpen) updateSidePanelRangesInPlace();

        if (o.triggerSearch && autoSearch) {
          setTimeout(() => {
            const btn = findPrimarySearchButton(w.el);
            if (btn) btn.click();
          }, 90);
        }
      }

      /* ===== Feature 1: Auto-Guard Alignment (<= 3 Months) ===== */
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

        // If user accidentally picked start > end, swap smoothly!
        if (startOfDay(sp.date).getTime() > startOfDay(ep.date).getTime()) {
          applyWidgetRange(w, ep.date, sp.date, {
            toastText: `已自动纠正「${w.label}」起止顺序`
          });
          return true;
        }

        if (!exceedsMaxSpan(sp.date, ep.date, spanMode)) {
          w.prevStart = sVal;
          w.prevEnd = eVal;
          return false;
        }

        // Exceeded 3-month limit -> auto-align the opposite side smoothly!
        let newStart = sp.date;
        let newEnd = ep.date;
        if (startChanged && !endChanged) {
          newEnd = computeAlignedEnd(sp.date, spanMode, w.allowFuture);
        } else if (endChanged && !startChanged) {
          newStart = computeAlignedStart(ep.date, spanMode);
        } else {
          // Both changed together (e.g. calendar range selection > 3 months): keep end, pull start into valid window
          newStart = computeAlignedStart(ep.date, spanMode);
        }

        const sDisp = `${newStart.getFullYear()}-${pad2(newStart.getMonth() + 1)}-${pad2(newStart.getDate())}`;
        const eDisp = `${newEnd.getFullYear()}-${pad2(newEnd.getMonth() + 1)}-${pad2(newEnd.getDate())}`;
        applyWidgetRange(w, newStart, newEnd, {
          toastText: `已自动将「${w.label}」对齐至 3 个月内（${sDisp} ~ ${eDisp}）`
        });
        return true;
      }

      /* ===== Feature 2: Sliding 3-Month Window & Quick Presets ===== */
      function runQuickAction(w, act) {
        if (!w) return;
        const today = startOfDay(new Date());
        const stepDays = spanMode === "90d" ? 90 : 89;
        const { sp, ep } = readWidgetDates(w);
        let newStart = null;
        let newEnd = null;
        let actName = "";

        if (act === "7d") {
          newEnd = today;
          newStart = addDays(today, -6);
          actName = "近 7 天";
        } else if (act === "1m") {
          newEnd = today;
          newStart = addDays(today, -29);
          actName = "近 1 个月";
        } else if (act === "3m") {
          if (w.allowFuture && sp && startOfDay(sp.date).getTime() > today.getTime()) {
            newStart = today;
            newEnd = computeAlignedEnd(today, spanMode, true);
          } else {
            newEnd = today;
            newStart = computeAlignedStart(today, spanMode);
          }
          actName = "近 3 个月";
        } else if (act === "prev3m") {
          if (sp && ep) {
            newEnd = addDays(startOfDay(sp.date), -1);
            newStart = computeAlignedStart(newEnd, spanMode);
          } else {
            newEnd = addDays(today, -(stepDays + 1));
            newStart = computeAlignedStart(newEnd, spanMode);
          }
          actName = "前移 3 个月";
        } else if (act === "next3m") {
          if (sp && ep) {
            newStart = addDays(startOfDay(ep.date), 1);
            newEnd = computeAlignedEnd(newStart, spanMode, w.allowFuture);
            if (!w.allowFuture && newStart.getTime() > today.getTime()) {
              newEnd = today;
              newStart = computeAlignedStart(today, spanMode);
            }
          } else {
            newEnd = today;
            newStart = computeAlignedStart(today, spanMode);
          }
          actName = "后移 3 个月";
        }

        if (!newStart || !newEnd) return;
        const sDisp = `${newStart.getFullYear()}-${pad2(newStart.getMonth() + 1)}-${pad2(newStart.getDate())}`;
        const eDisp = `${newEnd.getFullYear()}-${pad2(newEnd.getMonth() + 1)}-${pad2(newEnd.getDate())}`;
        applyWidgetRange(w, newStart, newEnd, {
          triggerSearch: true,
          toastText: `「${w.label}」${actName}：${sDisp} ~ ${eDisp}${autoSearch ? "（已自动查询）" : ""}`
        });
      }

      /* ===== Floating Bar Positioning ===== */
      function positionFloatBar(w) {
        if (!w || !isElementVisible(w.el)) {
          floatBar.classList.remove("open");
          return;
        }
        barNameEl.textContent = w.label;
        barAutoSearchChk.checked = autoSearch;
        floatBar.classList.add("open");

        const r = w.el.getBoundingClientRect();
        const barW = floatBar.offsetWidth || 350;
        const barH = floatBar.offsetHeight || 30;
        let left = Math.max(8, Math.min(window.innerWidth - barW - 8, r.left));
        // Prefer directly ABOVE the input so it never covers Element UI's downward calendar popover!
        let top = r.top - barH - 6;
        if (top < 8) top = Math.min(window.innerHeight - barH - 8, r.bottom + 6);
        floatBar.style.left = `${left.toFixed(1)}px`;
        floatBar.style.top = `${top.toFixed(1)}px`;
      }

      function showBarForWidget(w) {
        if (!showFloatBar || !w) return;
        clearTimeout(hideBarTimer);
        activeWidget = w;
        positionFloatBar(w);
      }

      function scheduleHideBar(delayMs) {
        clearTimeout(hideBarTimer);
        hideBarTimer = setTimeout(() => {
          floatBar.classList.remove("open");
        }, delayMs || 260);
      }

      floatBar.addEventListener("mouseenter", () => clearTimeout(hideBarTimer));
      floatBar.addEventListener("mouseleave", () => scheduleHideBar(260));
      floatBar.addEventListener("mousedown", (e) => {
        if (e.target.tagName !== "INPUT") e.preventDefault();
      });
      floatBar.addEventListener("click", (e) => {
        const btn = e.target.closest && e.target.closest("[data-act]");
        if (!btn || !activeWidget) return;
        e.stopPropagation();
        runQuickAction(activeWidget, btn.getAttribute("data-act"));
      });
      barAutoSearchChk.addEventListener("change", () => {
        autoSearch = !!barAutoSearchChk.checked;
        storage.set("autoSearch", autoSearch);
        if (sidePanelOpen && sideBodyRef) {
          const cAuto = sideBodyRef.querySelector("#dfmp-dgp-autosearch");
          if (cAuto) cAuto.checked = autoSearch;
        }
      });

      /* ===== DOM Discovery ===== */
      function registerWidget(el, startInp, endInp, kind) {
        if (!el || !startInp || !endInp || startInp === endInp) return;
        if (el.closest && el.closest("#dfm-platform-root")) return;
        if (tracked.has(el)) return;

        const label = readFieldLabel(el);
        const allowFuture = /交期|交付|计划|预计|排期|delivery/i.test(label);
        const w = {
          el,
          startInp,
          endInp,
          kind,
          label,
          allowFuture,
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

        const onTriggerGuard = () => {
          setTimeout(() => checkAndGuardWidget(w), 30);
        };
        bind(startInp, "change", onTriggerGuard, false);
        bind(endInp, "change", onTriggerGuard, false);
        bind(startInp, "blur", onTriggerGuard, false);
        bind(endInp, "blur", onTriggerGuard, false);
        bind(el, "mouseenter", () => showBarForWidget(w), false);
        bind(el, "mouseleave", () => scheduleHideBar(320), false);
        bind(startInp, "focus", () => showBarForWidget(w), false);
        bind(endInp, "focus", () => showBarForWidget(w), false);

        tracked.set(el, w);
      }

      function discoverDateRanges(forceRenderPanel) {
        let changed = false;
        // Prune detached widgets
        for (const [el, w] of Array.from(tracked.entries())) {
          if (!document.contains(el) || !document.contains(w.startInp) || !document.contains(w.endInp)) {
            for (const [t, ev, fn, cap] of w._handlers) t.removeEventListener(ev, fn, cap);
            tracked.delete(el);
            changed = true;
            if (activeWidget === w) {
              activeWidget = null;
              floatBar.classList.remove("open");
            }
          }
        }

        const claimedInputs = new Set();
        for (const w of tracked.values()) {
          claimedInputs.add(w.startInp);
          claimedInputs.add(w.endInp);
        }

        // 1) Element UI / Element Plus & Ant Design unified range pickers
        const rangeHosts = document.querySelectorAll(
          ".el-date-editor.el-range-editor, .el-range-editor, .ant-picker-range, .ant-calendar-range-picker"
        );
        for (const host of rangeHosts) {
          if (host.closest && host.closest("#dfm-platform-root")) continue;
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

        // 2) Dual separate date inputs inside a single form-item container
        const formItems = document.querySelectorAll(".el-form-item, .ant-form-item, [class*='form-item']");
        for (const fi of formItems) {
          if (fi.closest && fi.closest("#dfm-platform-root")) continue;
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

      function scheduleDiscover() {
        if (scanTimer) return;
        scanTimer = setTimeout(() => {
          scanTimer = 0;
          discoverDateRanges();
        }, 220);
      }

      /* ===== Pre-Search Capture Guard (Intercepts Search Click BEFORE ERP Rejects >3m!) ===== */
      function onDocClickCapture(e) {
        if (!autoGuard || tracked.size === 0) return;
        const btn = e.target && e.target.closest && e.target.closest("button, .el-button, .ant-btn");
        if (!btn) return;
        if (btn.closest && btn.closest("#dfm-platform-root")) return;
        const txt = (btn.textContent || "").replace(/\s+/g, "").trim();
        if (!/^(查询|搜索|检索)$/.test(txt)) return;
        for (const w of tracked.values()) {
          checkAndGuardWidget(w, { force: true });
        }
      }

      /* ===== Side Panel UI (Mutual-Exclusion Slot, Theme-Synced, Zero-Flicker In-Place Updates) ===== */
      function updateSidePanelRangesInPlace() {
        if (!sideBodyRef || !Array.isArray(sideRenderedListRef)) return;
        for (let idx = 0; idx < sideRenderedListRef.length; idx++) {
          const w = sideRenderedListRef[idx];
          const span = sideBodyRef.querySelector(`.dfmp-dg-field-item[data-widx="${idx}"] .dfmp-dg-field-range`);
          if (!span || !w) continue;
          const { sVal, eVal } = readWidgetDates(w);
          const nextTxt = (sVal || eVal) ? `${sVal || "?"} ~ ${eVal || "?"}` : "未填日期";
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
              const rangeStr = (sVal || eVal) ? `${sVal || "?"} ~ ${eVal || "?"}` : "未填日期";
              return `
                <div class="dfmp-dg-field-item" data-widx="${idx}">
                  <div class="dfmp-dg-field-head">
                    <span class="dfmp-dg-field-name">${esc(w.label)}${w.allowFuture ? "（可查未来）" : ""}</span>
                    <span class="dfmp-dg-field-range">${esc(rangeStr)}</span>
                  </div>
                  <div class="dfmp-dg-field-ops">
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="prev3m">${DG_ICONS.prev}<span>上3月</span></button>
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="7d">近7天</button>
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="1m">近1月</button>
                    <button class="dfmp-dg-btn is-primary" data-pidx="${idx}" data-pact="3m">近3月</button>
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="next3m"><span>下3月</span>${DG_ICONS.next}</button>
                  </div>
                </div>
              `;
            }).join("")
          : `<div class="dfmp-dg-sub">当前页面未检测到日期范围筛选框（切换到含「确认时间 / 交期」等日期范围的 ERP 列表页后会自动识别）。</div>`;

        sideBodyRef.innerHTML = `
          <div class="dfmp-dg-panel">
            <div class="dfmp-dg-card">
              <div class="dfmp-dg-card-title">防呆与快捷翻窗设置</div>
              <label class="dfmp-dg-row" style="cursor:pointer;">
                <span>超 3 个月自动对齐另一边</span>
                <input type="checkbox" id="dfmp-dgp-guard" ${autoGuard ? "checked" : ""} />
              </label>
              <label class="dfmp-dg-row" style="cursor:pointer;">
                <span>翻窗 / 预设后自动点「查询」</span>
                <input type="checkbox" id="dfmp-dgp-autosearch" ${autoSearch ? "checked" : ""} />
              </label>
              <label class="dfmp-dg-row" style="cursor:pointer;">
                <span>悬停日期框显示快捷翻窗条</span>
                <input type="checkbox" id="dfmp-dgp-float" ${showFloatBar ? "checked" : ""} />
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

        const cGuard = sideBodyRef.querySelector("#dfmp-dgp-guard");
        const cAutoS = sideBodyRef.querySelector("#dfmp-dgp-autosearch");
        const cFloat = sideBodyRef.querySelector("#dfmp-dgp-float");
        const sSpan = sideBodyRef.querySelector("#dfmp-dgp-span");
        const bRescan = sideBodyRef.querySelector("#dfmp-dgp-rescan");

        if (cGuard) cGuard.onchange = () => {
          autoGuard = !!cGuard.checked;
          storage.set("autoGuard", autoGuard);
          updateDockState();
        };
        if (cAutoS) cAutoS.onchange = () => {
          autoSearch = !!cAutoS.checked;
          storage.set("autoSearch", autoSearch);
          barAutoSearchChk.checked = autoSearch;
        };
        if (cFloat) cFloat.onchange = () => {
          showFloatBar = !!cFloat.checked;
          storage.set("showFloatBar", showFloatBar);
          if (!showFloatBar) floatBar.classList.remove("open");
        };
        if (sSpan) sSpan.onchange = () => {
          spanMode = sSpan.value;
          storage.set("spanMode", spanMode);
        };
        if (bRescan) bRescan.onclick = () => {
          discoverDateRanges(true);
          ui.toast(`已扫描：识别到 ${tracked.size} 个日期范围框`, 1800);
        };
        sideBodyRef.querySelectorAll("[data-pact]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-pidx"));
            const act = btn.getAttribute("data-pact");
            if (list[idx]) runQuickAction(list[idx], act);
          });
        });
      }

      function toggleSidePanel() {
        if (sidePanelOpen) {
          ui.closeSidePanel();
          return;
        }
        discoverDateRanges();
        sidePanelOpen = true;
        updateDockState();
        sideBodyRef = document.createElement("div");
        renderSidePanelContent();
        ui.openSidePanel({
          title: "ERP 日期防呆快查",
          badge: `${tracked.size} 个日期框`,
          contentEl: sideBodyRef,
          width: 348,
          onClose() {
            sidePanelOpen = false;
            sideBodyRef = null;
            updateDockState();
          }
        });
      }

      /* ===== Observers & Lifecycle ===== */
      document.addEventListener("click", onDocClickCapture, true);
      const onScrollOrResize = () => {
        if (floatBar.classList.contains("open") && activeWidget) positionFloatBar(activeWidget);
      };
      window.addEventListener("scroll", onScrollOrResize, true);
      window.addEventListener("resize", onScrollOrResize);
      window.addEventListener("hashchange", scheduleDiscover);

      // Ignore mutations inside our own platform UI root so opening/clicking the side panel NEVER triggers a re-render loop!
      const mo = new MutationObserver((records) => {
        for (let i = 0; i < records.length; i++) {
          const t = records[i].target;
          if (t && t.closest && t.closest("#dfm-platform-root")) continue;
          if (t && t.id === "dfm-platform-root") continue;
          scheduleDiscover();
          return;
        }
      });
      if (document.body) {
        mo.observe(document.body, { childList: true, subtree: true });
      }

      // Lightweight 240ms watcher on discovered widgets so Vue/AntD calendar popover clicks trigger auto-guard immediately!
      pollTimer = setInterval(() => {
        if (tracked.size === 0) return;
        if (autoGuard) {
          for (const w of tracked.values()) {
            checkAndGuardWidget(w);
          }
        }
        if (sidePanelOpen) updateSidePanelRangesInPlace();
      }, 240);

      discoverDateRanges();

      return {
        isActive: () => autoGuard || sidePanelOpen,
        toggle: () => toggleSidePanel(),
        rescan: () => discoverDateRanges(),
        getTrackedCount: () => tracked.size,
        destroy() {
          clearTimeout(hideBarTimer);
          clearTimeout(scanTimer);
          if (pollTimer) { clearInterval(pollTimer); pollTimer = 0; }
          mo.disconnect();
          document.removeEventListener("click", onDocClickCapture, true);
          window.removeEventListener("scroll", onScrollOrResize, true);
          window.removeEventListener("resize", onScrollOrResize);
          window.removeEventListener("hashchange", scheduleDiscover);
          for (const w of tracked.values()) {
            for (const [t, ev, fn, cap] of w._handlers) t.removeEventListener(ev, fn, cap);
          }
          tracked.clear();
          if (sidePanelOpen) ui.closeSidePanel();
          floatBar.remove();
        }
      };
    }
  };

  if (global.DFMPlatform && typeof global.DFMPlatform.definePlugin === "function") {
    global.DFMPlatform.definePlugin(erpDateGuardPlugin);
  } else if (global.DFMPlatform && typeof global.DFMPlatform.registerModule === "function") {
    global.DFMPlatform.registerModule(erpDateGuardPlugin);
  } else {
    global.__DFM_PENDING_MODULES__ = global.__DFM_PENDING_MODULES__ || [];
    global.__DFM_PENDING_MODULES__.push(erpDateGuardPlugin);
  }
})(window);
