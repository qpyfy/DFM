/**
 * SMT DFM ERP Plugin Platform — Unified Plugin Authoring SDK (API v1)
 *
 * All third-party and official plugins MUST conform to this interface.
 * Usage in any plugin entry script:
 *
 *   window.DFMPlatform.definePlugin({ ... });
 *
 * Or before Core loads (auto-queued):
 *   (window.__DFM_PENDING_MODULES__ = window.__DFM_PENDING_MODULES__ || []).push({ ... });
 */

export type GlassTheme = "light" | "dark";

export type PedestalPreset =
  | "gallery-white"
  | "gallery-dark"
  | "alabaster"
  | "stone"
  | "obsidian"
  | "titanium"
  | "custom";

export type PedestalPattern = "none" | "grid" | "stripes" | "circuit" | "bevel";

/**
 * Customizes the 3D rectangular pedestal protruding from the Trophy Showcase Wall.
 * Declarative fields work BOTH in `registry.json` (before install) and in `definePlugin()`.
 */
export interface PedestalConfig {
  /** Built-in material preset. Defaults to "alabaster" (light) / "obsidian" (dark). */
  preset?: PedestalPreset;
  /** CSS color or gradient for the top shelf face where the trophy icon sits. */
  topColor?: string;
  /** CSS color or gradient for the front extruded face of the cuboid. */
  frontColor?: string;
  /** CSS color or gradient for the left/right/bottom extruded side faces. */
  sideColor?: string;
  /** Border / rim highlight color of the 3D pedestal edges. */
  borderColor?: string;
  /** Accent color used for the spotlight rim & active indicator bar. */
  accentColor?: string;
  /** Ambient underglow / hover glow CSS color (rgba recommended). */
  glowColor?: string;
  /** Text color for the plugin name / plaque on the front face. */
  textColor?: string;
  /** How far the 3D cuboid protrudes out from the wall in px (clamped 30..76, default 48). */
  depth?: number;
  /** Vertical front thickness of the 3D cuboid in px (clamped 24..56, default 36). */
  thickness?: number;
  /** Optional short engraved label displayed on the pedestal plaque (e.g. "CAD RULER"). */
  plaqueText?: string;
  /** Subtle surface texture pattern rendered onto the top/front face. */
  pattern?: PedestalPattern;
  /**
   * Optional runtime hook invoked when the Trophy Showcase renders this plugin's 3D pedestal
   * (only runs for installed plugins). Allows injecting custom SVG decals, LED meters, etc.
   */
  renderPedestal?: (faces: PedestalFaces, ctx: PedestalRenderContext) => void;
}

export interface PedestalFaces {
  /** Outer 3D slot container. */
  slot: HTMLElement;
  /** 3D transform stage. */
  stage: HTMLElement;
  /** 3D cuboid wrapper (transform-style: preserve-3d). */
  box: HTMLElement;
  /** Top shelf face (where trophy emblem sits). */
  top: HTMLElement;
  /** Front extruded face (plaque & title face). */
  front: HTMLElement;
  /** Left extruded side face. */
  left: HTMLElement;
  /** Right extruded side face. */
  right: HTMLElement;
  /** Floating trophy hero container above top face. */
  hero: HTMLElement;
}

export interface PedestalRenderContext {
  mode: "wall" | "detail";
  theme: GlassTheme;
  installed: boolean;
  hasUpdate: boolean;
  pluginId: string;
  version: string;
}

export interface SidePanelOptions {
  id?: string;
  title: string;
  badge?: string;
  contentEl: HTMLElement;
  width?: number;
  onClose?: () => void;
}

export interface PluginStorageAPI {
  get<T = unknown>(key: string, fallback?: T): T;
  set(key: string, value: unknown): void;
  remove(key: string): void;
}

export interface PluginUIAPI {
  /** Root fixed overlay container (#dfm-platform-root). Always append plugin DOM here! */
  readonly root: HTMLElement;
  /** Show a subtle top-center toast notification (theme-synced). */
  toast(message: string, durationMs?: number): void;
  /** Highlight or unhighlight this plugin's icon button on the right-edge dock. */
  setButtonActive(active: boolean): void;
  /** Display a numeric or short text badge on this plugin's dock icon (0 or "" hides it). */
  setButtonBadge(value: string | number | null): void;
  /** Open the unified exclusive right-side panel slot (prevents overlapping panels). */
  openSidePanel(options: SidePanelOptions): void;
  /** Close the unified side panel if owned by this plugin. */
  closeSidePanel(): void;
  /** Get current light/dark glass theme. */
  getTheme(): GlassTheme;
  /** Subscribe to theme changes; auto-cleaned on plugin destroy. */
  onThemeChange(handler: (theme: GlassTheme) => void): () => void;
  /** Register a keyboard shortcut (auto-cleaned on destroy; ignores input/textarea). */
  registerShortcut(key: string, handler: (ev: KeyboardEvent) => void, opts?: { ctrl?: boolean; alt?: boolean; shift?: boolean }): () => void;
}

export interface ERPComponentRecord {
  uniqueId: string;
  designator: string;
  code: string;
  footprint: string;
  layer: string;
  assemblyMode: string;
  mount: boolean;
  isPlugin: boolean;
}

export interface ERPBridgeAPI {
  readonly bus: unknown;
  readonly engineReady: boolean;
  readonly isTopView: boolean;
  readonly is2DHint: boolean | null;
  readonly lastCursorMm: { x: number; y: number; mouseX?: number; mouseY?: number } | null;
  readonly captured: { webText: string | null; blobText: string | null; orderCode: string };
  getCanvas(): HTMLCanvasElement | null;
  isErpDomIn3D(): boolean;
  rpc<T = unknown>(topic: string, payload?: unknown, timeoutMs?: number): Promise<T>;
  subscribe(topic: string, handler: (payload: unknown) => void): void;
  resolveCameraId(): Promise<string>;
  get2DCameraBBox(opts?: { forceProbe?: boolean }): Promise<{ minX: number; maxX: number; minY: number; maxY: number } | null>;
  ensure2DMode(): Promise<{ switched: boolean; bbox: { minX: number; maxX: number; minY: number; maxY: number } | null }>;
  requestRender(): Promise<void>;
  /** Extract component inventory from ERP React state, captured loadData, or BOM table. */
  getComponents(): ERPComponentRecord[];
  /** Show or hide a batch of 3D/2D component models by UniqueID. */
  setModelsVisible(uniqueIds: string[], visible: boolean): Promise<number>;
}

/**
 * Runtime context injected into `mount(ctx)`.
 * All listeners registered via `ctx.on`, `ctx.ui.onThemeChange`, `ctx.ui.registerShortcut`,
 * and `ctx.onDispose` are automatically cleaned up when the plugin is disabled, uninstalled, or hot-upgraded!
 */
export interface PluginContext {
  readonly apiVersion: 1;
  readonly pluginId: string;
  readonly bridge: ERPBridgeAPI;
  readonly bus: {
    on(event: string, fn: (payload: unknown) => void): () => void;
    off(event: string, fn: (payload: unknown) => void): void;
    emit(event: string, payload?: unknown): void;
  };
  readonly ui: PluginUIAPI;
  readonly storage: PluginStorageAPI;
  readonly platform: unknown;
  /** Subscribe to a platform bus event with automatic cleanup on destroy. */
  on(event: string, handler: (payload: unknown) => void): () => void;
  /** Register any cleanup callback (DOM listener, MutationObserver, timer, etc.). */
  onDispose(cleanup: () => void): void;
}

export interface PluginLifecycleInstance {
  /** Whether the plugin's primary mode/tool is currently active. */
  isActive?: () => boolean;
  /** Turn ON / open this plugin's main action. */
  activate?: () => void | Promise<void>;
  /** Turn OFF / close this plugin's main action. */
  deactivate?: (opts?: Record<string, unknown>) => void | Promise<void>;
  /** Triggered when user clicks the dock icon, popover item, or presses the primary shortcut. */
  toggle?: () => void | Promise<void>;
  /** Optional custom runtime pedestal renderer hook. */
  renderPedestal?: (faces: PedestalFaces, ctx: PedestalRenderContext) => void;
  /** Optional manual cleanup hook (runs alongside automatic `ctx.onDispose` callbacks). */
  destroy?: () => void;
}

/**
 * Unified Plugin Specification passed to `DFMPlatform.definePlugin(spec)`.
 */
export interface DFMPluginSpec {
  /** Must be 1 for SDK v1. */
  apiVersion?: 1;
  /** Globally unique lowercase kebab-case identifier (e.g. "measure", "hide-tht", "bom-lcsc"). */
  id: string;
  /** Display name in Chinese/English (e.g. "2D 多次测量标尺"). */
  name: string;
  /** Compact 2-4 char label for dock tooltips (e.g. "测距"). */
  shortName?: string;
  /** Semantic version string (e.g. "1.0.0"). Independent from Core version! */
  version: string;
  /** Marketplace category (e.g. "测量工具", "视图过滤", "BOM 效率"). */
  category?: string;
  /** Author name or team. */
  author?: string;
  /** Concise summary shown on hover panel & detail page. */
  description: string;
  /** Bullet highlights shown on the dedicated plugin detail page. */
  highlights?: string[];
  /** Step-by-step usage hints shown on the detail page. */
  usage?: string[];
  /** Search tags shown on detail page & hover panel. */
  tags?: string[];
  /** Optional single-key shortcut (avoid ERP keys: 2, 3, 4, 5, A, Z, K, Space, =). */
  shortcut?: string;
  /** Minimum compatible Core version (e.g. "2.0.0"). */
  minCoreVersion?: string;
  /**
   * Inline SVG icon markup (24x24 viewBox, stroke="currentColor", fill="none").
   * ZERO EMOJI ALLOWED — must be a valid `<svg>...</svg>` string!
   */
  icon: string;
  /** Custom 3D Trophy Pedestal configuration for the Marketplace Showcase Wall. */
  pedestal?: PedestalConfig;
  /** Whether the plugin is enabled by default right after install (default true). */
  defaultEnabled?: boolean;
  /** Main entry point called when the plugin is mounted. */
  mount(ctx: PluginContext): PluginLifecycleInstance | void;
}

/**
 * Marketplace Registry entry schema (`src/marketplace/registry.json` & GitHub Wiki `Registry.md`).
 */
export interface MarketplaceRegistryEntry {
  id: string;
  name: string;
  shortName?: string;
  version: string;
  category: string;
  tags: string[];
  shortcut?: string;
  author: string;
  updatedAt: string;
  minCoreVersion: string;
  defaultInstalled?: boolean;
  description: string;
  highlights?: string[];
  usage?: string[];
  changelog?: string;
  /** Inline `<svg>` icon rendered directly on the 3D Trophy Showcase before install! */
  icon: string;
  /** Declarative 3D Pedestal customization rendered directly in the Marketplace! */
  pedestal?: PedestalConfig;
  entryUrl: string;
  mirrorUrls?: string[];
  wikiDocUrl?: string;
}

declare global {
  interface Window {
    DFMPlatform?: {
      readonly version: string;
      readonly SDK_VERSION: string;
      definePlugin(spec: DFMPluginSpec): boolean;
      registerModule(spec: DFMPluginSpec): void;
      openManager(tab?: "market" | "installed" | "settings"): void;
      openPluginDetail(pluginId: string): void;
    };
    __DFM_PENDING_MODULES__?: DFMPluginSpec[];
  }
}
