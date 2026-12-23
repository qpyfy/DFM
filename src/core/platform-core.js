/**
 * SMT DFM ERP Modular Plugin Platform — Core Runtime (v1.0.0)
 * Runs in page MAIN world (via Tampermonkey or Chrome Extension MV3).
 * Non-invasively hooks window._MSG_BUS_ & #smt-engine-canvas on nw.jlcerp.com.
 */
(function (global) {
  "use strict";

  const CORE_VERSION = "1.0.1";
  const DEFAULT_GITHUB_UPDATE_BASE = "https://raw.githubusercontent.com/qpyfy/DFM/main/src";
  const STORAGE_PREFIX = "dfmp_v1_";
  const MM_TO_MIL = 1 / 0.0254;

  function normalizeUpdateBaseUrl(raw) {
    let s = String(raw || "").trim().replace(/\/+$/, "");
    if (!s) return "";
    // Auto-convert GitHub repo URL (e.g. https://github.com/qpyfy/DFM.git) -> raw src URL
    const ghMatch = s.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/tree\/([^/]+)(?:\/(.*))?)?$/i);
    if (ghMatch) {
      const owner = ghMatch[1];
      const repo = ghMatch[2];
      const branch = ghMatch[3] || "main";
      const sub = (ghMatch[4] || "src").replace(/^\/+|\/+$/g, "");
      return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${sub}`;
    }
    return s;
  }

  function compareSemver(a, b) {
    const pa = String(a || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length, 3);
    for (let i = 0; i < len; i++) {
      const va = pa[i] || 0;
      const vb = pb[i] || 0;
      if (va > vb) return 1;
      if (va < vb) return -1;
    }
    return 0;
  }

  // Prevent double initialization if hot-reloaded or injected twice
  if (global.DFMPlatform && global.DFMPlatform.__initialized) {
    if (typeof global.DFMPlatform.__onReentry === "function") {
      global.DFMPlatform.__onReentry();
    }
    return;
  }

  /* =========================================================================
   * 1. Storage & Host Bridge Abstraction (Tampermonkey / Chrome Ext / Local)
   * ========================================================================= */
  function getHost() {
    return global.__DFM_PLATFORM_HOST__ || {
      mode: "standalone-page",
      version: CORE_VERSION,
      defaultUpdateBaseUrl: "",
      storageGet(key, fallback) {
        try {
          const raw = localStorage.getItem(STORAGE_PREFIX + key);
          return raw === null ? fallback : JSON.parse(raw);
        } catch {
          return fallback;
        }
      },
      storageSet(key, val) {
        try {
          localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
        } catch {}
      },
      async fetchText(url) {
        const resp = await fetch(url, { cache: "no-store" });
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return await resp.text();
      },
      async checkUpdates() {
        return { ok: false, message: "当前运行模式未配置远程热更新代理" };
      },
      async clearHotCache() {
        return { ok: true };
      }
    };
  }

  function storageGet(key, fallback) {
    try {
      const h = getHost();
      const v = h.storageGet ? h.storageGet(key, fallback) : fallback;
      return v === undefined ? fallback : v;
    } catch {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      const h = getHost();
      if (h.storageSet) h.storageSet(key, value);
    } catch {}
  }

  /* =========================================================================
   * 2. Lightweight Internal Event Bus
   * ========================================================================= */
  class MiniEmitter {
    constructor() {
      this._map = new Map();
    }
    on(evt, fn) {
      if (!this._map.has(evt)) this._map.set(evt, new Set());
      this._map.get(evt).add(fn);
      return () => this.off(evt, fn);
    }
    off(evt, fn) {
      const s = this._map.get(evt);
      if (s) s.delete(fn);
    }
    emit(evt, payload) {
      const s = this._map.get(evt);
      if (!s) return;
      for (const fn of Array.from(s)) {
        try { fn(payload); } catch (err) { console.error("[DFMP] listener error:", evt, err); }
      }
    }
  }

  /* =========================================================================
   * 3. ERP Engine Bridge (Non-Invasive Hook onto window._MSG_BUS_ & Canvas)
   * ========================================================================= */
  class ERPBridge {
    constructor(emitter) {
      this.emitter = emitter;
      this.bus = null;
      this.canvasEl = null;
      this.cameraId = null; // Auto-detected: "default" on ERP, "main" on offline viewer
      this.isTopView = true;
      this.is2DHint = null;
      this.lastCameraScale = 0.15;
      this.lastCursorMm = null; // { x, y, mouseX, mouseY }
      this.engineReady = false;
      this._busHooked = false;
      this._busSubscribed = false;
      this._pendingSubs = [];
      this._canvasObserver = null;
      this._pollTimer = 0;

      // Passively captured order payload references for future modules (DFM/Probe/Stencil)
      this.captured = {
        webText: null,
        blobText: null,
        orderCode: ""
      };

      this._extractOrderFromUrl();
      this._installBusTrap();
      this._watchCanvas();
    }

    _extractOrderFromUrl() {
      try {
        const sp = new URLSearchParams(location.search);
        this.captured.orderCode = sp.get("smtOrderCode") || sp.get("order") || "";
      } catch {}
    }

    _installBusTrap() {
      if (global._MSG_BUS_ && typeof global._MSG_BUS_.rpcCall === "function") {
        this._attachBus(global._MSG_BUS_);
        return;
      }
      // Trap window._MSG_BUS_ assignment at document-start
      let internalBus = global._MSG_BUS_;
      try {
        const desc = Object.getOwnPropertyDescriptor(global, "_MSG_BUS_");
        if (!desc || desc.configurable) {
          const self = this;
          Object.defineProperty(global, "_MSG_BUS_", {
            configurable: true,
            enumerable: true,
            get() {
              return internalBus;
            },
            set(val) {
              internalBus = val;
              if (val && typeof val.rpcCall === "function") {
                setTimeout(() => self._attachBus(val), 0);
              }
            }
          });
        }
      } catch {}

      // Backup polling in case _MSG_BUS_ is set via a non-trapped path
      this._pollTimer = setInterval(() => {
        if (global._MSG_BUS_ && typeof global._MSG_BUS_.rpcCall === "function") {
          this._attachBus(global._MSG_BUS_);
        }
        if (!this.canvasEl || !document.contains(this.canvasEl)) {
          this._findCanvas();
        }
        if (this.bus && this.canvasEl && document.contains(this.canvasEl)) {
          this._checkReady();
        }
      }, 400);
    }

    _attachBus(bus) {
      if (!bus || this.bus === bus) return;
      this.bus = bus;

      // Wrap rpcCall once to passively track cameraId / 2D-3D / side / web.json
      if (!bus.__dfmpWrapped && typeof bus.rpcCall === "function") {
        const origRpc = bus.rpcCall.bind(bus);
        const self = this;
        bus.rpcCall = function dfmpWrappedRpcCall(...args) {
          const topic = args[0];
          const payload = args[1];
          try {
            if (topic === "/engine/camera/add" && Array.isArray(payload) && payload[0]) {
              self.cameraId = String(payload[0]);
            } else if (topic === "/engine/camera/changeChecked" && typeof payload === "string") {
              self.cameraId = payload;
            } else if (topic === "/engine/camera/set2DType" && Array.isArray(payload)) {
              if (payload[0]) self.cameraId = String(payload[0]);
              if (typeof payload[1] === "boolean") self.isTopView = payload[1];
              self.is2DHint = true;
              self.emitter.emit("camera:mode", { is2D: true, isTopView: self.isTopView });
            } else if (topic === "/engine/camera/set3DType" && Array.isArray(payload)) {
              if (payload[0]) self.cameraId = String(payload[0]);
              self.is2DHint = false;
              self.emitter.emit("camera:mode", { is2D: false, isTopView: self.isTopView });
            } else if (topic === "/engine/camera/setDirect" && Array.isArray(payload)) {
              if (payload[0]) self.cameraId = String(payload[0]);
              if (typeof payload[1] === "boolean") self.isTopView = payload[1];
              self.emitter.emit("camera:side", { isTopView: self.isTopView });
            } else if (topic === "/engine/loadData" && Array.isArray(payload) && typeof payload[0] === "string") {
              self.captured.webText = payload[0];
              self.emitter.emit("data:web", { length: payload[0].length });
            } else if (topic === "/engine/layer/loadBlob" && typeof payload === "string") {
              self.captured.blobText = payload;
            }
          } catch {}
          return origRpc(...args);
        };
        bus.__dfmpWrapped = true;
      }

      if (!this._busSubscribed && typeof bus.subscribe === "function") {
        this._busSubscribed = true;

        bus.subscribe("/engine/mouse/moved", (ev) => {
          if (!ev || !Number.isFinite(ev.pcbX) || !Number.isFinite(ev.pcbY)) return;
          this.lastCursorMm = {
            x: ev.pcbX * 0.0254,
            y: ev.pcbY * 0.0254,
            mouseX: ev.mouseX,
            mouseY: ev.mouseY
          };
          this.emitter.emit("engine:mouseMoved", this.lastCursorMm);
        });

        bus.subscribe("/engine/camera/update", (ev) => {
          if (ev) {
            if (ev.id && !this.cameraId) this.cameraId = String(ev.id);
            if (Number.isFinite(ev.scale) && ev.scale > 0) this.lastCameraScale = ev.scale;
          }
          this.emitter.emit("engine:cameraUpdate", ev || {});
        });

        bus.subscribe("/engine/camera/changeDirect", (isFront) => {
          if (typeof isFront === "boolean") {
            this.isTopView = isFront;
            this.emitter.emit("camera:side", { isTopView: isFront });
          }
        });

        // Flush any module subscriptions queued before bus existed
        for (const item of this._pendingSubs) {
          try { bus.subscribe(item.topic, item.fn); } catch {}
        }
        this._pendingSubs = [];
      }

      this._findCanvas();
      this._checkReady();
    }

    _watchCanvas() {
      const tryAttach = () => {
        if (this._findCanvas()) {
          this._checkReady();
        }
      };

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", tryAttach, { once: true });
      } else {
        tryAttach();
      }

      const startObserver = () => {
        if (!document.body || this._canvasObserver) return;
        this._canvasObserver = new MutationObserver(() => {
          if (!this.canvasEl || !document.contains(this.canvasEl)) {
            if (this._findCanvas()) {
              this._checkReady();
              this.emitter.emit("engine:canvasChanged", this.canvasEl);
            }
          }
        });
        this._canvasObserver.observe(document.body, { childList: true, subtree: true });
      };

      if (document.body) startObserver();
      else document.addEventListener("DOMContentLoaded", startObserver, { once: true });
    }

    _findCanvas() {
      const byId = document.getElementById("smt-engine-canvas");
      if (byId && byId.tagName === "CANVAS") {
        const changed = this.canvasEl !== byId;
        this.canvasEl = byId;
        if (changed) this.emitter.emit("engine:canvasChanged", byId);
        return true;
      }
      // Fallback: largest visible WebGL canvas on page
      const canvases = Array.from(document.querySelectorAll("canvas"));
      let best = null;
      let bestArea = 0;
      for (const c of canvases) {
        const r = c.getBoundingClientRect();
        const area = r.width * r.height;
        if (area > bestArea && r.width > 200 && r.height > 150) {
          bestArea = area;
          best = c;
        }
      }
      if (best) {
        const changed = this.canvasEl !== best;
        this.canvasEl = best;
        if (changed) this.emitter.emit("engine:canvasChanged", best);
        return true;
      }
      return false;
    }

    _checkReady() {
      const ready = Boolean(this.bus && this.canvasEl && document.contains(this.canvasEl));
      if (ready && !this.engineReady) {
        this.engineReady = true;
        this.emitter.emit("engine:ready", { bridge: this });
      }
    }

    getCanvas() {
      if (!this.canvasEl || !document.contains(this.canvasEl)) {
        this._findCanvas();
      }
      return this.canvasEl;
    }

    async rpc(topic, payload, timeoutMs = 2500) {
      if (!this.bus) throw new Error("3D 引擎消息总线尚未就绪");
      // Guard against ERP MessageBus rpcService lacking try/catch (throwing hangs Promise forever!)
      let timer = 0;
      const timeoutPromise = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`RPC timeout (${timeoutMs}ms): ${topic}`)), timeoutMs);
      });
      try {
        const res = await Promise.race([
          Promise.resolve(this.bus.rpcCall(topic, payload)),
          timeoutPromise
        ]);
        return res && typeof res === "object" && "message" in res ? res.message : res;
      } finally {
        clearTimeout(timer);
      }
    }

    subscribe(topic, fn) {
      if (this.bus && typeof this.bus.subscribe === "function") {
        this.bus.subscribe(topic, fn);
      } else {
        this._pendingSubs.push({ topic, fn });
      }
    }

    async resolveCameraId() {
      if (this.cameraId) return this.cameraId;
      // Probe common camera IDs used by JLC ERP ("default") and offline viewer ("main_cam" / "main")
      const candidates = ["default", "main_cam", "main", "0", "camera"];
      for (const id of candidates) {
        try {
          const bb = await this.rpc("/engine/camera/getBBox", id, 260);
          if (bb && Number.isFinite(bb.minX)) {
            this.cameraId = id;
            return id;
          }
        } catch (err) {
          const msg = String(err && err.message ? err.message : err);
          if (msg.includes("is2D")) {
            this.cameraId = id;
            return id;
          }
        }
      }
      // On JLC ERP, default camera ID is "default" (may currently be in 3D mode where getBBox throws silently)
      this.cameraId = "default";
      return this.cameraId;
    }

    async get2DCameraBBox() {
      const camId = await this.resolveCameraId();
      try {
        const bb = await this.rpc("/engine/camera/getBBox", camId, 320);
        if (bb && Number.isFinite(bb.minX) && bb.maxX !== bb.minX && bb.maxY !== bb.minY) {
          this.is2DHint = true;
          return bb;
        }
        return null;
      } catch {
        this.is2DHint = false;
        return null;
      }
    }

    async ensure2DMode() {
      // If we already know camera is in 3D mode, switch directly to 2D without waiting for getBBox timeout!
      if (this.is2DHint !== false) {
        const existing = await this.get2DCameraBBox();
        if (existing) return { switched: false, bbox: existing };
      }

      const camId = await this.resolveCameraId();
      await this.rpc("/engine/camera/set2DType", [camId, this.isTopView], 1000).catch(() => {});
      await this.rpc("/engine/camera/adapt", camId, 1000).catch(() => {});
      await this.rpc("/engine/camera/setNeedRender", [camId, true], 800).catch(() => {});
      await new Promise((r) => setTimeout(r, 80));
      let bb = await this.get2DCameraBBox();

      // If cameraId was guessed wrong (e.g., offline viewer uses "main_cam"), retry fallback IDs
      if (!bb) {
        for (const altId of ["default", "main_cam", "main"]) {
          if (altId === camId) continue;
          await this.rpc("/engine/camera/set2DType", [altId, this.isTopView], 600).catch(() => {});
          await this.rpc("/engine/camera/setNeedRender", [altId, true], 500).catch(() => {});
          await new Promise((r) => setTimeout(r, 50));
          const altBb = await this.rpc("/engine/camera/getBBox", altId, 300).catch(() => null);
          if (altBb && Number.isFinite(altBb.minX) && altBb.maxX !== altBb.minX) {
            this.cameraId = altId;
            this.is2DHint = true;
            bb = altBb;
            break;
          }
        }
      }
      return { switched: true, bbox: bb };
    }

    async requestRender() {
      const camId = await this.resolveCameraId();
      await this.rpc("/engine/camera/setNeedRender", [camId, true], 800).catch(() => {});
    }
  }

  /* =========================================================================
   * 4. Platform Core Shell & Module Registry
   * ========================================================================= */
  class DFMPlatformRuntime {
    constructor() {
      this.version = CORE_VERSION;
      this.mmToMil = MM_TO_MIL;
      this.bus = new MiniEmitter();
      this.bridge = new ERPBridge(this.bus);
      this.modules = new Map(); // id -> { def, enabled, instance, btnEl, badgeEl }
      this.rootEl = null;
      this.dockEl = null;
      this.dockModulesEl = null;
      this.statusDotEl = null;
      this.updateDotEl = null;
      this.updateCardEl = null;
      this.toastEl = null;
      this.modalEl = null;
      this.toastTimer = 0;
      this.pendingUpdate = null;
      this._autoCheckScheduled = false;
      this.__initialized = true;

      this._disabledMap = storageGet("disabled_modules", {});
      this._uiReady = false;

      this._initUIWhenDomReady();
      this._bindGlobalShortcuts();
    }

    _initUIWhenDomReady() {
      const isDfmUrl = /dfm|render_preview/i.test(location.href);
      const mount = () => {
        if (this._uiReady) return;
        if (!document.body) return;
        // On non-DFM pages (e.g. main ERP portal outside the 3D iframe), stay invisible until engine appears!
        if (!isDfmUrl && !this.bridge.engineReady && !document.getElementById("smt-engine-canvas") && !global._MSG_BUS_) {
          return;
        }
        this._uiReady = true;
        this._ensureStyles();
        this._createShellDom();
        this._mountAllRegisteredModules();
        this._updateEngineDot();
        this._scheduleAutoUpdateCheck();
      };
      if (document.body) mount();
      else document.addEventListener("DOMContentLoaded", mount, { once: true });

      this.bus.on("engine:ready", () => {
        if (!this._uiReady) mount();
        this._updateEngineDot();
      });
      this.bus.on("engine:canvasChanged", () => {
        if (!this._uiReady) mount();
      });
    }

    _ensureStyles() {
      if (document.getElementById("dfmp-core-style")) return;
      if (global.__DFM_PLATFORM_CSS__) {
        const st = document.createElement("style");
        st.id = "dfmp-core-style";
        st.textContent = global.__DFM_PLATFORM_CSS__;
        (document.head || document.documentElement).appendChild(st);
      }
    }

    _createShellDom() {
      let root = document.getElementById("dfm-platform-root");
      if (!root) {
        root = document.createElement("div");
        root.id = "dfm-platform-root";
        document.body.appendChild(root);
      }
      this.rootEl = root;

      // Floating draggable dock
      const dock = document.createElement("div");
      dock.className = "dfmp-dock";
      dock.innerHTML = `
        <div class="dfmp-dock-handle" title="按住拖动工具条位置">
          <span class="dfmp-status-dot" id="dfmp-status-dot"></span>
          <span>DFM 工具</span>
        </div>
        <span class="dfmp-dock-sep"></span>
        <div class="dfmp-dock-modules" id="dfmp-dock-modules"></div>
        <span class="dfmp-dock-sep"></span>
        <button class="dfmp-dock-btn" id="dfmp-btn-manager" title="插件平台管理 & 热更新设置">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1"></rect>
            <rect x="14" y="3" width="7" height="7" rx="1"></rect>
            <rect x="14" y="14" width="7" height="7" rx="1"></rect>
            <rect x="3" y="14" width="7" height="7" rx="1"></rect>
          </svg>
          <span>插件</span>
          <span class="dfmp-update-dot" id="dfmp-update-dot" title="发现新版本可更新"></span>
        </button>
      `;
      root.appendChild(dock);
      this.dockEl = dock;
      this.dockModulesEl = dock.querySelector("#dfmp-dock-modules");
      this.statusDotEl = dock.querySelector("#dfmp-status-dot");
      this.updateDotEl = dock.querySelector("#dfmp-update-dot");

      // Restore saved dock position
      const savedPos = storageGet("dock_pos", null);
      if (savedPos && Number.isFinite(savedPos.left) && Number.isFinite(savedPos.top)) {
        const maxLeft = Math.max(8, window.innerWidth - 180);
        const maxTop = Math.max(8, window.innerHeight - 60);
        dock.style.left = Math.min(maxLeft, Math.max(8, savedPos.left)) + "px";
        dock.style.top = Math.min(maxTop, Math.max(8, savedPos.top)) + "px";
      }
      this._makeDraggable(dock, dock.querySelector(".dfmp-dock-handle"));

      // Toast
      const toast = document.createElement("div");
      toast.className = "dfmp-toast";
      root.appendChild(toast);
      this.toastEl = toast;

      // Update Prompt Card (non-blocking bottom-right confirmation dialog)
      const updateCard = document.createElement("div");
      updateCard.className = "dfmp-update-card";
      updateCard.innerHTML = `
        <div class="dfmp-uc-head">
          <div class="dfmp-uc-title">
            <span>✨ 发现插件新版本</span>
            <span class="dfmp-uc-ver" id="dfmp-uc-ver">v1.0.0</span>
          </div>
          <button class="dfmp-close-btn" id="dfmp-uc-close" title="稍后再说">✕</button>
        </div>
        <div class="dfmp-uc-changelog" id="dfmp-uc-changelog"></div>
        <div class="dfmp-uc-actions">
          <button class="dfmp-uc-link-btn" id="dfmp-uc-ignore" title="此版本不再主动弹窗提醒">忽略此版本</button>
          <button class="dfmp-btn" id="dfmp-uc-later" style="height:28px;font-size:12px;">稍后再说</button>
          <button class="dfmp-btn primary" id="dfmp-uc-apply" style="height:28px;font-size:12px;">立即更新</button>
        </div>
      `;
      root.appendChild(updateCard);
      this.updateCardEl = updateCard;

      updateCard.querySelector("#dfmp-uc-close").addEventListener("click", () => {
        updateCard.classList.remove("open");
      });
      updateCard.querySelector("#dfmp-uc-later").addEventListener("click", () => {
        updateCard.classList.remove("open");
        this.toast("可随时点击工具条「插件」按钮进行更新");
      });
      updateCard.querySelector("#dfmp-uc-ignore").addEventListener("click", () => {
        if (this.pendingUpdate && this.pendingUpdate.remoteVersion) {
          storageSet("ignored_update_version", this.pendingUpdate.remoteVersion);
        }
        updateCard.classList.remove("open");
        this.toast("已忽略此版本提醒（新版本发布后将重新提醒）");
      });
      updateCard.querySelector("#dfmp-uc-apply").addEventListener("click", async () => {
        await this.applyPendingUpdate();
      });

      // Plugin Manager Modal
      const backdrop = document.createElement("div");
      backdrop.className = "dfmp-modal-backdrop";
      backdrop.innerHTML = `
        <div class="dfmp-modal" role="dialog" aria-label="DFM 插件平台">
          <div class="dfmp-modal-head">
            <div class="dfmp-modal-title">
              <span>SMT DFM 增强插件平台</span>
              <span class="dfmp-tag" id="dfmp-mgr-mode">v${CORE_VERSION}</span>
            </div>
            <button class="dfmp-close-btn" id="dfmp-mgr-close" title="关闭">✕</button>
          </div>
          <div class="dfmp-modal-body">
            <div class="dfmp-mgr-update-banner" id="dfmp-mgr-update-banner">
              <span id="dfmp-mgr-update-text">发现新版本</span>
              <button class="dfmp-btn primary" id="dfmp-mgr-apply-now" style="height:26px;font-size:11.5px;">立即更新</button>
            </div>
            <div>
              <div class="dfmp-section-title">
                <span>已安装功能模块</span>
                <span style="font-weight:400;color:#64748b;" id="dfmp-mgr-engine-state">等待 3D 引擎...</span>
              </div>
              <div class="dfmp-module-list" id="dfmp-mgr-mod-list"></div>
            </div>
            <div>
              <div class="dfmp-section-title">
                <span>GitHub / 模块化热更新源</span>
                <span style="font-weight:400;color:#64748b;">自动检测新版本并提示更新</span>
              </div>
              <div class="dfmp-update-box">
                <div class="dfmp-input-row">
                  <input type="text" class="dfmp-input" id="dfmp-inp-update-url" placeholder="${DEFAULT_GITHUB_UPDATE_BASE}" />
                  <button class="dfmp-btn primary" id="dfmp-btn-check-update">检测更新</button>
                </div>
                <div style="display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
                  <div class="dfmp-update-msg" id="dfmp-update-msg">默认源：GitHub (qpyfy/DFM)，支持自动降级 jsDelivr 加速镜像</div>
                  <div style="display:flex;gap:6px;">
                    <button class="dfmp-btn" id="dfmp-btn-save-url" style="height:26px;font-size:11.5px;">保存地址</button>
                    <button class="dfmp-btn" id="dfmp-btn-restore-gh" style="height:26px;font-size:11.5px;">恢复GitHub源</button>
                    <button class="dfmp-btn" id="dfmp-btn-clear-cache" style="height:26px;font-size:11.5px;">清除缓存</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="dfmp-modal-foot">
            <span id="dfmp-mgr-foot-info">Core v${CORE_VERSION}</span>
            <button class="dfmp-btn" id="dfmp-btn-reset-pos" style="height:26px;font-size:11.5px;">重置工具条位置</button>
          </div>
        </div>
      `;
      root.appendChild(backdrop);
      this.modalEl = backdrop;

      dock.querySelector("#dfmp-btn-manager").addEventListener("click", () => this.openManager());
      backdrop.querySelector("#dfmp-mgr-close").addEventListener("click", () => this.closeManager());
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) this.closeManager();
      });

      const inpUrl = backdrop.querySelector("#dfmp-inp-update-url");
      const msgEl = backdrop.querySelector("#dfmp-update-msg");
      const setMsg = (text, kind = "") => {
        msgEl.textContent = text;
        msgEl.className = "dfmp-update-msg" + (kind ? " " + kind : "");
      };

      backdrop.querySelector("#dfmp-mgr-apply-now").addEventListener("click", async () => {
        await this.applyPendingUpdate();
      });

      backdrop.querySelector("#dfmp-btn-save-url").addEventListener("click", () => {
        const clean = normalizeUpdateBaseUrl(inpUrl.value);
        inpUrl.value = clean;
        storageSet("update_base_url", clean);
        const host = getHost();
        if (typeof host.setUpdateBaseUrl === "function") host.setUpdateBaseUrl(clean);
        setMsg(clean ? `已保存更新源：${clean}` : "已清空更新源（仅使用内置模块）", "ok");
      });

      backdrop.querySelector("#dfmp-btn-restore-gh").addEventListener("click", () => {
        inpUrl.value = DEFAULT_GITHUB_UPDATE_BASE;
        storageSet("update_base_url", DEFAULT_GITHUB_UPDATE_BASE);
        const host = getHost();
        if (typeof host.setUpdateBaseUrl === "function") host.setUpdateBaseUrl(DEFAULT_GITHUB_UPDATE_BASE);
        setMsg(`已恢复默认 GitHub 更新源：${DEFAULT_GITHUB_UPDATE_BASE}`, "ok");
      });

      backdrop.querySelector("#dfmp-btn-check-update").addEventListener("click", async () => {
        const clean = normalizeUpdateBaseUrl(inpUrl.value) || this.getConfiguredUpdateBaseUrl();
        inpUrl.value = clean;
        storageSet("update_base_url", clean);
        const host = getHost();
        if (typeof host.setUpdateBaseUrl === "function") host.setUpdateBaseUrl(clean);
        if (!clean) {
          setMsg("请先填写更新源地址", "err");
          return;
        }
        setMsg("正在连接更新源检测最新版本...");
        try {
          const diff = await this.probeForUpdates({ baseUrl: clean, silent: false, forceShowPrompt: true });
          if (!diff.ok) {
            setMsg(diff.message || "检测更新失败", "err");
          } else if (diff.hasUpdate) {
            setMsg(`发现新版本 v${diff.remoteVersion}（当前 v${diff.localVersion}），请确认是否立即更新`, "ok");
          } else {
            setMsg(`当前已是最新版本 v${diff.localVersion} ✓`, "ok");
          }
        } catch (err) {
          setMsg("检测更新失败：" + (err && err.message ? err.message : err), "err");
        }
      });

      backdrop.querySelector("#dfmp-btn-clear-cache").addEventListener("click", async () => {
        const host = getHost();
        if (typeof host.clearHotCache === "function") {
          await host.clearHotCache();
        }
        storageSet("ignored_update_version", "");
        this.pendingUpdate = null;
        this._syncUpdateIndicators();
        setMsg("已清除热更新缓存，刷新页面后将使用内置模块", "ok");
      });

      backdrop.querySelector("#dfmp-btn-reset-pos").addEventListener("click", () => {
        this.dockEl.style.left = "16px";
        this.dockEl.style.top = "56px";
        storageSet("dock_pos", { left: 16, top: 56 });
        this.toast("已重置悬浮工具条位置");
      });
    }

    _makeDraggable(box, handle) {
      let dragging = false;
      let startX = 0, startY = 0, origLeft = 0, origTop = 0;

      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        dragging = true;
        const r = box.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = r.left;
        origTop = r.top;
        handle.setPointerCapture?.(e.pointerId);
        e.preventDefault();
      });

      window.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const nx = Math.max(6, Math.min(window.innerWidth - box.offsetWidth - 6, origLeft + (e.clientX - startX)));
        const ny = Math.max(6, Math.min(window.innerHeight - box.offsetHeight - 6, origTop + (e.clientY - startY)));
        box.style.left = nx + "px";
        box.style.top = ny + "px";
      });

      window.addEventListener("pointerup", () => {
        if (!dragging) return;
        dragging = false;
        const r = box.getBoundingClientRect();
        storageSet("dock_pos", { left: Math.round(r.left), top: Math.round(r.top) });
      });
    }

    _updateEngineDot() {
      if (!this.statusDotEl) return;
      const ready = this.bridge.engineReady;
      this.statusDotEl.classList.toggle("ready", ready);
      this.statusDotEl.title = ready
        ? `3D 引擎已连接 (camera=${this.bridge.cameraId || "auto"})`
        : "等待 ERP 3D 引擎加载...";
    }

    toast(msg, durationMs = 2600) {
      if (!this.toastEl) return;
      this.toastEl.textContent = msg;
      this.toastEl.classList.add("show");
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toastEl.classList.remove("show");
      }, durationMs);
    }

    openManager() {
      if (!this.modalEl) return;
      const host = getHost();
      const modeBadge = this.modalEl.querySelector("#dfmp-mgr-mode");
      modeBadge.textContent = `${host.modeLabel || host.mode || "Platform"} · v${CORE_VERSION}`;
      const engState = this.modalEl.querySelector("#dfmp-mgr-engine-state");
      engState.textContent = this.bridge.engineReady
        ? `● 引擎已连接 (${this.bridge.cameraId || "default"})`
        : "○ 等待 3D 画布初始化";
      engState.style.color = this.bridge.engineReady ? "#059669" : "#d97706";

      const inpUrl = this.modalEl.querySelector("#dfmp-inp-update-url");
      const savedUrl = this.getConfiguredUpdateBaseUrl();
      inpUrl.value = savedUrl || "";

      this.modalEl.querySelector("#dfmp-mgr-foot-info").textContent =
        `Core v${CORE_VERSION} · 已加载 ${this.modules.size} 个模块`;

      this._syncUpdateIndicators();
      this._renderManagerModules();
      this.modalEl.classList.add("open");
    }

    getConfiguredUpdateBaseUrl() {
      const host = getHost();
      const saved = storageGet("update_base_url", null);
      if (saved !== null && saved !== undefined && String(saved).trim() !== "") {
        return normalizeUpdateBaseUrl(saved);
      }
      return normalizeUpdateBaseUrl(host.defaultUpdateBaseUrl || DEFAULT_GITHUB_UPDATE_BASE);
    }

    _getInstalledPlatformVersion() {
      const host = getHost();
      if (typeof host.getInstalledVersion === "function") {
        const v = host.getInstalledVersion();
        if (v) return String(v);
      }
      return storageGet("installed_platform_version", CORE_VERSION) || CORE_VERSION;
    }

    _buildUpdateDiff(manifest, resolvedBaseUrl) {
      const localVersion = this._getInstalledPlatformVersion();
      const remoteVersion = String((manifest && manifest.platformVersion) || localVersion);
      const remoteMods = Array.isArray(manifest && manifest.modules) ? manifest.modules : [];
      const changes = [];

      for (const rm of remoteMods) {
        if (!rm || !rm.id) continue;
        const localRec = this.modules.get(rm.id);
        if (!localRec) {
          changes.push({
            type: "added",
            id: rm.id,
            name: rm.name || rm.id,
            to: rm.version || "1.0.0",
            changelog: rm.changelog || rm.description || ""
          });
        } else {
          const lv = (localRec.def && localRec.def.version) || "1.0.0";
          const rv = rm.version || "1.0.0";
          if (compareSemver(rv, lv) > 0) {
            changes.push({
              type: "updated",
              id: rm.id,
              name: rm.name || localRec.def.name || rm.id,
              from: lv,
              to: rv,
              changelog: rm.changelog || ""
            });
          }
        }
      }

      const platformNewer = compareSemver(remoteVersion, localVersion) > 0;
      const coreNewer = Boolean(
        manifest && manifest.core && manifest.core.version && compareSemver(manifest.core.version, CORE_VERSION) > 0
      );
      const hasUpdate = platformNewer || coreNewer || changes.length > 0;

      return {
        ok: true,
        hasUpdate,
        localVersion,
        remoteVersion,
        coreNewer,
        updatedAt: (manifest && manifest.updatedAt) || "",
        changelog: (manifest && manifest.changelog) || "",
        changes,
        resolvedBaseUrl: resolvedBaseUrl || this.getConfiguredUpdateBaseUrl(),
        manifest
      };
    }

    _syncUpdateIndicators() {
      const has = Boolean(this.pendingUpdate && this.pendingUpdate.hasUpdate);
      if (this.updateDotEl) {
        this.updateDotEl.classList.toggle("show", has);
      }
      if (this.modalEl) {
        const banner = this.modalEl.querySelector("#dfmp-mgr-update-banner");
        const txt = this.modalEl.querySelector("#dfmp-mgr-update-text");
        if (banner && txt) {
          banner.classList.toggle("show", has);
          if (has) {
            txt.textContent = `发现新版本 v${this.pendingUpdate.remoteVersion}（当前 v${this.pendingUpdate.localVersion}）`;
          }
        }
      }
    }

    showUpdatePrompt(diff) {
      if (!this.updateCardEl || !diff || !diff.hasUpdate) return;
      this.updateCardEl.querySelector("#dfmp-uc-ver").textContent =
        `v${diff.localVersion} → v${diff.remoteVersion}`;
      const logEl = this.updateCardEl.querySelector("#dfmp-uc-changelog");
      const lines = [];
      if (diff.changelog) {
        lines.push(`<div>${this._esc(diff.changelog)}</div>`);
      }
      if (diff.updatedAt) {
        lines.push(`<div style="font-size:11px;color:#64748b;margin-top:2px;">发布日期：${this._esc(diff.updatedAt)}</div>`);
      }
      for (const ch of (diff.changes || [])) {
        if (ch.type === "added") {
          lines.push(
            `<div class="dfmp-uc-change-item"><span class="dfmp-uc-badge-add">新增</span><span><b>${this._esc(ch.name)}</b> v${this._esc(ch.to)}${ch.changelog ? " · " + this._esc(ch.changelog) : ""}</span></div>`
          );
        } else {
          lines.push(
            `<div class="dfmp-uc-change-item"><span class="dfmp-uc-badge-upd">升级</span><span><b>${this._esc(ch.name)}</b> v${this._esc(ch.from)} → v${this._esc(ch.to)}${ch.changelog ? " · " + this._esc(ch.changelog) : ""}</span></div>`
          );
        }
      }
      if (lines.length === 0) {
        lines.push(`<div>检测到远端平台新版本，是否立即热更新？</div>`);
      }
      logEl.innerHTML = lines.join("");
      const btnApply = this.updateCardEl.querySelector("#dfmp-uc-apply");
      btnApply.disabled = false;
      btnApply.textContent = "立即更新";
      this.updateCardEl.classList.add("open");
    }

    async probeForUpdates(opts) {
      const { baseUrl, silent = true, forceShowPrompt = false } = opts || {};
      const targetUrl = normalizeUpdateBaseUrl(baseUrl || this.getConfiguredUpdateBaseUrl());
      if (!targetUrl) {
        return { ok: false, hasUpdate: false, message: "未配置更新源地址" };
      }
      const host = getHost();
      let res;
      if (typeof host.probeUpdates === "function") {
        res = await host.probeUpdates(targetUrl);
      } else {
        // Fallback direct fetch
        const sep = targetUrl.includes("?") ? "&" : "?";
        const text = await host.fetchText(`${targetUrl}/manifest.json${sep}_ts=${Date.now()}`);
        res = { ok: true, manifest: JSON.parse(text), resolvedBaseUrl: targetUrl };
      }
      if (!res || !res.ok || !res.manifest) {
        return { ok: false, hasUpdate: false, message: (res && res.message) || "无法读取远端 manifest.json" };
      }

      const diff = this._buildUpdateDiff(res.manifest, res.resolvedBaseUrl || targetUrl);
      this.pendingUpdate = diff.hasUpdate ? diff : null;
      this._syncUpdateIndicators();

      if (diff.hasUpdate) {
        const ignored = storageGet("ignored_update_version", "");
        if (forceShowPrompt || ignored !== diff.remoteVersion) {
          this.showUpdatePrompt(diff);
        }
      } else if (!silent) {
        this.toast(`当前已是最新版本 v${diff.localVersion}`);
      }
      return diff;
    }

    async applyPendingUpdate() {
      const diff = this.pendingUpdate;
      if (!diff || !diff.hasUpdate) {
        this.toast("当前没有待安装的更新");
        return { ok: false, message: "无可用更新" };
      }
      const btnCard = this.updateCardEl ? this.updateCardEl.querySelector("#dfmp-uc-apply") : null;
      const btnMgr = this.modalEl ? this.modalEl.querySelector("#dfmp-mgr-apply-now") : null;
      if (btnCard) { btnCard.disabled = true; btnCard.textContent = "正在更新..."; }
      if (btnMgr) { btnMgr.disabled = true; btnMgr.textContent = "更新中..."; }

      const host = getHost();
      try {
        const base = diff.resolvedBaseUrl || this.getConfiguredUpdateBaseUrl();
        const res = typeof host.applyUpdates === "function"
          ? await host.applyUpdates(base, diff.manifest)
          : await host.checkUpdates(base);

        if (res && res.ok) {
          storageSet("installed_platform_version", diff.remoteVersion);
          storageSet("ignored_update_version", "");
          this.pendingUpdate = null;
          this._syncUpdateIndicators();
          if (this.updateCardEl) this.updateCardEl.classList.remove("open");
          this._renderManagerModules();
          const needRefreshHint = diff.coreNewer ? "（核心已升级，刷新页面后生效）" : "（模块已实时热更新生效）";
          this.toast(`已更新至 v${diff.remoteVersion} ${needRefreshHint}`, 4200);
          return res;
        }
        const errMsg = (res && res.message) || "更新失败";
        this.toast("更新失败：" + errMsg, 3600);
        return { ok: false, message: errMsg };
      } catch (err) {
        const errMsg = err && err.message ? err.message : String(err);
        this.toast("更新失败：" + errMsg, 3600);
        return { ok: false, message: errMsg };
      } finally {
        if (btnCard) { btnCard.disabled = false; btnCard.textContent = "立即更新"; }
        if (btnMgr) { btnMgr.disabled = false; btnMgr.textContent = "立即更新"; }
      }
    }

    _scheduleAutoUpdateCheck() {
      if (this._autoCheckScheduled) return;
      this._autoCheckScheduled = true;
      setTimeout(() => {
        const url = this.getConfiguredUpdateBaseUrl();
        if (!url) return;
        this.probeForUpdates({ baseUrl: url, silent: true, forceShowPrompt: false }).catch(() => {});
      }, 1500);
    }

    closeManager() {
      if (this.modalEl) this.modalEl.classList.remove("open");
    }

    _renderManagerModules() {
      if (!this.modalEl) return;
      const list = this.modalEl.querySelector("#dfmp-mgr-mod-list");
      list.innerHTML = "";
      if (this.modules.size === 0) {
        list.innerHTML = `<div style="padding:14px;text-align:center;color:#94a3b8;font-size:12px;">暂无已注册模块</div>`;
        return;
      }
      for (const [id, rec] of this.modules.entries()) {
        const row = document.createElement("div");
        row.className = "dfmp-module-item";
        const sc = rec.def.shortcut ? `<span class="dfmp-tag" style="font-family:var(--dfmp-mono);">${rec.def.shortcut}</span>` : "";
        row.innerHTML = `
          <div style="min-width:0;">
            <div class="dfmp-module-name">
              <span>${this._esc(rec.def.name || id)}</span>
              <span class="dfmp-module-ver">v${this._esc(rec.def.version || "1.0.0")}</span>
              ${sc}
            </div>
            <div class="dfmp-module-desc">${this._esc(rec.def.description || "")}</div>
          </div>
          <label class="dfmp-switch" title="启用或禁用此模块">
            <input type="checkbox" ${rec.enabled ? "checked" : ""} />
            <span class="dfmp-switch-slider"></span>
          </label>
        `;
        const chk = row.querySelector("input");
        chk.addEventListener("change", () => {
          this.setModuleEnabled(id, chk.checked);
        });
        list.appendChild(row);
      }
    }

    _esc(str) {
      return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    registerModule(def) {
      if (!def || !def.id || typeof def.mount !== "function") {
        console.warn("[DFMP] Invalid module definition:", def);
        return;
      }
      const id = String(def.id);
      // If hot-reloading an existing module, cleanly destroy old instance first
      if (this.modules.has(id)) {
        this._unmountModule(id);
      }

      const enabled = this._disabledMap[id] === true ? false : (def.defaultEnabled !== false);
      const rec = {
        def,
        enabled,
        instance: null,
        btnEl: null,
        badgeEl: null
      };
      this.modules.set(id, rec);

      if (this._uiReady) {
        this._mountModuleIfEnabled(id);
      }
    }

    _mountAllRegisteredModules() {
      for (const id of this.modules.keys()) {
        this._mountModuleIfEnabled(id);
      }
    }

    _mountModuleIfEnabled(id) {
      const rec = this.modules.get(id);
      if (!rec || !rec.enabled || rec.instance) return;

      const btn = document.createElement("button");
      btn.className = "dfmp-dock-btn";
      btn.dataset.moduleId = id;
      btn.title = `${rec.def.name || id}${rec.def.shortcut ? ` (快捷键 ${rec.def.shortcut})` : ""}`;
      btn.innerHTML =
        `${rec.def.icon || ""}` +
        `<span>${this._esc(rec.def.shortName || rec.def.name || id)}</span>` +
        `<span class="dfmp-btn-badge"></span>` +
        (rec.def.shortcut ? `<span class="dfmp-kbd">${this._esc(rec.def.shortcut)}</span>` : "");

      const badge = btn.querySelector(".dfmp-btn-badge");
      this.dockModulesEl.appendChild(btn);
      rec.btnEl = btn;
      rec.badgeEl = badge;

      const ctx = {
        bridge: this.bridge,
        bus: this.bus,
        platform: this,
        storage: {
          get: (k, fb) => storageGet(`mod_${id}_${k}`, fb),
          set: (k, v) => storageSet(`mod_${id}_${k}`, v)
        },
        ui: {
          root: this.rootEl,
          toast: (m, d) => this.toast(m, d),
          setButtonActive: (active) => btn.classList.toggle("active", Boolean(active)),
          setButtonBadge: (val) => {
            const has = val !== null && val !== undefined && val !== "" && val !== 0;
            badge.textContent = has ? String(val) : "";
            badge.classList.toggle("show", has);
          }
        }
      };

      try {
        rec.instance = rec.def.mount(ctx) || {};
      } catch (err) {
        console.error(`[DFMP] Failed to mount module "${id}":`, err);
        this.toast(`模块 ${rec.def.name || id} 加载失败`);
      }

      btn.addEventListener("click", () => {
        if (rec.instance && typeof rec.instance.toggle === "function") {
          rec.instance.toggle();
        }
      });
    }

    _unmountModule(id) {
      const rec = this.modules.get(id);
      if (!rec) return;
      try {
        if (rec.instance && typeof rec.instance.destroy === "function") {
          rec.instance.destroy();
        }
      } catch (err) {
        console.error(`[DFMP] Error destroying module "${id}":`, err);
      }
      rec.instance = null;
      if (rec.btnEl && rec.btnEl.parentNode) {
        rec.btnEl.parentNode.removeChild(rec.btnEl);
      }
      rec.btnEl = null;
      rec.badgeEl = null;
    }

    setModuleEnabled(id, enabled) {
      const rec = this.modules.get(id);
      if (!rec) return;
      rec.enabled = Boolean(enabled);
      if (rec.enabled) {
        delete this._disabledMap[id];
        this._mountModuleIfEnabled(id);
        this.toast(`已启用模块：${rec.def.name || id}`);
      } else {
        this._disabledMap[id] = true;
        this._unmountModule(id);
        this.toast(`已停用模块：${rec.def.name || id}`);
      }
      storageSet("disabled_modules", this._disabledMap);
    }

    _bindGlobalShortcuts() {
      window.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable)) {
          return;
        }
        const key = String(e.key || "").toUpperCase();
        for (const rec of this.modules.values()) {
          if (!rec.enabled || !rec.def.shortcut) continue;
          if (String(rec.def.shortcut).toUpperCase() === key) {
            e.preventDefault();
            if (rec.instance && typeof rec.instance.toggle === "function") {
              rec.instance.toggle();
            }
            return;
          }
        }
      });
    }
  }

  global.DFMPlatform = new DFMPlatformRuntime();

  // Flush any modules that registered before core loaded
  if (Array.isArray(global.__DFM_PENDING_MODULES__)) {
    for (const def of global.__DFM_PENDING_MODULES__) {
      global.DFMPlatform.registerModule(def);
    }
    global.__DFM_PENDING_MODULES__ = [];
  }
})(window);
