/**
 * SMT DFM Platform Module: ERP Date-Range Auto-Guard & Native Left-Sidebar Quick Shifter (v1.1.0 · SDK v1)
 * - Auto-aligns date-range search fields (e.g. 确认时间, 交期) whenever span exceeds 3 months (default 89 days)
 * - Zero hover clutter / zero protrusion over adjacent ERP controls:
 *   ONLY appears when the user clicks to edit a date, seamlessly embedded into the LEFT sidebar of Element UI's
 *   date-picker popup (matching native "今天 / 昨天 / 一周前" typography), or flush on the left edge as fallback!
 * - Includes one-click "清除起止时间" to clear both start & end inputs together
 * - Zero Emoji, pure hand-drawn SVG icons, 100% --dfmp-* theme sync for side panel
 */
(function (global) {
  "use strict";

  const MS_PER_DAY = 86400000;

  // Hand-drawn inline SVG icons (zero Emoji policy!)
  const DG_ICONS = {
    main: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"></rect><line x1="16" y1="2.5" x2="16" y2="6.5"></line><line x1="8" y1="2.5" x2="8" y2="6.5"></line><line x1="3" y1="10" x2="21" y2="10"></line><polyline points="9 15.2 11.2 17.4 15.5 13.1"></polyline></svg>`,
    prev: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>`,
    next: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
    clear: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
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

  const erpDateGuardPlugin = {
    apiVersion: 1,
    id: "erp-date-guard",
    name: "ERP 日期防呆快查",
    shortName: "日期快查",
    version: "1.1.0",
    category: "ERP 效率",
    author: "SMT DFM Team",
    shortcut: "",
    defaultEnabled: true,
    description: "点击日期框修改时间时，无缝融入原日历弹窗左侧栏提供「上 3 个月 / 下 3 个月 / 近 7 天 / 近 1 个月 / 近 3 个月 / 清除起止时间」，绝不遮挡上方表单；修改单边超 3 个月自动对齐不卡住。",
    highlights: [
      "零突出、不挡原界面：仅在点击修改时间打开日历时显示在日历弹窗左侧（原生融入「今天 / 昨天 / 一周前」下方），悬停不再误弹窗",
      "一键「清除起止时间」：同时清空当前日期项的开始时间与结束时间，方便按单号/客户精准检索",
      "日期防呆自动联动：改开始/结束时间超 3 个月自动对齐另一边，自动区分交期（可查未来）与确认时间（不超今天）"
    ],
    usage: [
      "1. 安装启用后在 ERP 列表页自动生效；修改确认时间或交期超 3 个月时自动对齐另一边",
      "2. 点击任意日期输入框打开日历后，直接在日历左侧栏点击「上 3 个月 / 下 3 个月 / 近 3 个月 / 清除起止时间」",
      "3. 点击右侧悬浮条日历图标可打开设置面板，随时开关自动对齐、自动搜索及跨度上限"
    ],
    tags: ["ERP效率", "日期防呆", "左侧快捷栏", "清除起止时间", "3个月限制"],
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
      let showLeftShortcuts = storage.get("showLeftShortcuts", true) !== false;
      let spanMode = storage.get("spanMode", "89d"); // "89d" | "90d" | "3months"
      if (!["89d", "90d", "3months"].includes(spanMode)) spanMode = "89d";

      const tracked = new Map();
      let activeWidget = null;
      let activePickerPanel = null;
      let scanTimer = 0;
      let pollTimer = 0;
      let pickerSyncTimer = 0;
      let sidePanelOpen = false;
      let sideBodyRef = null;
      let sideRenderedListRef = null;

      /* ===== Self-Contained Native Sidebar CSS (works immediately even on Core v2.2.6!) ===== */
      let inlineStyleEl = document.getElementById("dfmp-dg-inline-style");
      if (!inlineStyleEl) {
        inlineStyleEl = document.createElement("style");
        inlineStyleEl.id = "dfmp-dg-inline-style";
        inlineStyleEl.textContent = `
          .dfmp-dg-el-group{margin-top:6px;padding-top:6px;border-top:1px solid #e4e7ed;display:flex;flex-direction:column;}
          .dfmp-dg-el-btn{display:flex;align-items:center;gap:5px;width:100%;border:0;background:transparent;line-height:26px;font-size:13px;color:#606266;padding:0 8px 0 12px;text-align:left;outline:none;cursor:pointer;font-family:inherit;white-space:nowrap;}
          .dfmp-dg-el-btn:hover{color:#409eff;background:rgba(64,158,255,0.06);}
          .dfmp-dg-el-btn.is-clear{margin-top:5px;padding-top:5px;border-top:1px solid #ebeef5;color:#909399;}
          .dfmp-dg-el-btn.is-clear:hover{color:#f56c6c;background:rgba(245,108,108,0.06);}
          .dfmp-dg-left-rail{position:fixed;z-index:99996;pointer-events:auto;display:none;flex-direction:column;width:108px;padding:6px 0;border-radius:4px 0 0 4px;background:#fff;border:1px solid #e4e7ed;border-right:none;box-shadow:-2px 2px 10px rgba(0,0,0,0.08);user-select:none;}
          .dfmp-dg-left-rail.open{display:flex;}
          .dfmp-dg-left-rail .dfmp-dg-el-group{margin-top:0;padding-top:0;border-top:none;}
          .dfmp-dg-btn.is-danger:hover{border-color:#f87171;color:#dc2626;background:rgba(239,68,68,0.12);}
        `;
        (document.head || document.documentElement).appendChild(inlineStyleEl);
      }

      /* ===== Fallback Flush Left Rail (ONLY for calendar popups without a built-in .el-picker-panel__sidebar) ===== */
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
        ui.setButtonActive(autoGuard || sidePanelOpen);
        ui.setButtonBadge(tracked.size > 0 ? tracked.size : 0);
      }

      /* ===== Widget Value Read / Write / Clear ===== */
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

      /* ===== Feature 2: Sliding 3-Month Window, Presets & Clear ===== */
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
          closePopup: Boolean(opts && opts.closePopup),
          toastText: `「${w.label}」${actName}：${sDisp} ~ ${eDisp}${autoSearch ? "（已自动查询）" : ""}`
        });
      }

      /* ===== Native Calendar Left-Sidebar Integration (Triggered ONLY on Date Click!) ===== */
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
          if (dist < bestDist) {
            bestDist = dist;
            best = p;
          }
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

        // Case A: Native Element UI sidebar exists (.el-picker-panel__sidebar with "今天/昨天/一周前")!
        // Embed seamlessly right beneath the native shortcuts — ZERO protrusion over surrounding ERP UI!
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

        // Case B: Calendar popup has NO built-in sidebar -> attach flush on its LEFT edge (ONLY while calendar is open!)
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
        pickerSyncTimer = setTimeout(() => {
          syncCalendarLeftShortcuts();
        }, 45);
      }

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
        const onUserActivateDate = () => {
          activeWidget = w;
          // Sync twice (immediately + after Element UI transition finishes) so left sidebar always appears cleanly
          schedulePickerSync();
          setTimeout(syncCalendarLeftShortcuts, 140);
        };

        bind(startInp, "change", onTriggerGuard, false);
        bind(endInp, "change", onTriggerGuard, false);
        bind(startInp, "blur", () => { onTriggerGuard(); setTimeout(syncCalendarLeftShortcuts, 160); }, false);
        bind(endInp, "blur", () => { onTriggerGuard(); setTimeout(syncCalendarLeftShortcuts, 160); }, false);

        // ONLY open left-sidebar tools on intentional CLICK / FOCUS to edit the date — NEVER on mouse hover!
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

      /* ===== Pre-Search Capture Guard ===== */
      function onDocClickCapture(e) {
        if (activePickerPanel && leftRail.classList.contains("open")) {
          setTimeout(syncCalendarLeftShortcuts, 120);
        }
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
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="prev3m">${DG_ICONS.prev}<span>上3月</span></button>
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="7d">近7天</button>
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="1m">近1月</button>
                    <button class="dfmp-dg-btn is-primary" data-pidx="${idx}" data-pact="3m">近3月</button>
                    <button class="dfmp-dg-btn" data-pidx="${idx}" data-pact="next3m"><span>下3月</span>${DG_ICONS.next}</button>
                    <button class="dfmp-dg-btn is-danger" data-pidx="${idx}" data-pact="clear" title="同时清空开始和结束时间">${DG_ICONS.clear}<span>清除</span></button>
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

        const cGuard = sideBodyRef.querySelector("#dfmp-dgp-guard");
        const cAutoS = sideBodyRef.querySelector("#dfmp-dgp-autosearch");
        const cLeft = sideBodyRef.querySelector("#dfmp-dgp-left");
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
          ui.toast(`已扫描：识别到 ${tracked.size} 个日期范围框`, 1800);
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
        sidePanelOpen = true;
        updateDockState();
        sideBodyRef = document.createElement("div");
        renderSidePanelContent();
        ui.openSidePanel({
          title: "ERP 日期防呆快查",
          badge: `${tracked.size} 个日期框`,
          contentEl: sideBodyRef,
          width: 356,
          onClose() {
            sidePanelOpen = false;
            sideBodyRef = null;
            updateDockState();
          }
        });
      }

      /* ===== Observers & Lifecycle (Strictly Ignores Own UI & Injected Sidebar Nodes!) ===== */
      document.addEventListener("click", onDocClickCapture, true);
      const onScrollOrResize = () => {
        if (activePickerPanel) syncCalendarLeftShortcuts();
      };
      window.addEventListener("scroll", onScrollOrResize, true);
      window.addEventListener("resize", onScrollOrResize);
      window.addEventListener("hashchange", scheduleDiscover);

      const mo = new MutationObserver((records) => {
        let shouldScanFields = false;
        let shouldSyncPopup = false;
        for (let i = 0; i < records.length; i++) {
          const t = records[i].target;
          if (!t) continue;
          if (t.id === "dfm-platform-root" || (t.closest && t.closest("#dfm-platform-root"))) continue;
          if (t.closest && t.closest(".dfmp-dg-el-group")) continue;
          if (t.classList && (t.classList.contains("el-picker-panel") || t.classList.contains("ant-picker-dropdown"))) {
            shouldSyncPopup = true;
            continue;
          }
          if (t.closest && t.closest(".el-picker-panel, .ant-picker-dropdown")) {
            shouldSyncPopup = true;
            continue;
          }
          shouldScanFields = true;
          if (activeWidget) shouldSyncPopup = true;
        }
        if (shouldScanFields) scheduleDiscover();
        if (shouldSyncPopup && activeWidget) schedulePickerSync();
      });
      if (document.body) {
        mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
      }

      pollTimer = setInterval(() => {
        if (tracked.size === 0) return;
        if (autoGuard) {
          for (const w of tracked.values()) {
            checkAndGuardWidget(w);
          }
        }
        if (sidePanelOpen) updateSidePanelRangesInPlace();
        if (activeWidget && showLeftShortcuts) {
          // Keep left-sidebar visibility cleanly synced when Element UI hides/closes its calendar popover
          const vis = findVisibleCalendarPopup();
          if (vis && vis !== activePickerPanel) syncCalendarLeftShortcuts();
          else if (!vis && (activePickerPanel || leftRail.classList.contains("open"))) {
            activePickerPanel = null;
            leftRail.classList.remove("open");
          }
        }
      }, 240);

      discoverDateRanges();

      return {
        isActive: () => autoGuard || sidePanelOpen,
        toggle: () => toggleSidePanel(),
        rescan: () => discoverDateRanges(true),
        getTrackedCount: () => tracked.size,
        destroy() {
          clearTimeout(scanTimer);
          clearTimeout(pickerSyncTimer);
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
          removeInjectedSidebarGroups();
          if (sidePanelOpen) ui.closeSidePanel();
          leftRail.remove();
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
