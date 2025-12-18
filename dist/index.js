"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ClipboardProtection: () => ClipboardProtection,
  DeveloperToolsProtection: () => DeveloperToolsProtection,
  DownloadProtection: () => DownloadProtection,
  DragDropProtection: () => DragDropProtection,
  FrameBustingProtection: () => FrameBustingProtection,
  ImageProtection: () => ImageProtection,
  KeyboardShortcutsProtection: () => KeyboardShortcutsProtection,
  PrintProtection: () => PrintProtection,
  RightClickProtection: () => RightClickProtection,
  ScreenshotProtection: () => ScreenshotProtection,
  TextSelectionProtection: () => TextSelectionProtection,
  ViewSourceProtection: () => ViewSourceProtection,
  default: () => index_default
});
module.exports = __toCommonJS(index_exports);

// src/core/EventEmitter.ts
var EventEmitter = class {
  constructor() {
    this.events = /* @__PURE__ */ new Map();
  }
  /**
   * Subscribe to an event
   */
  on(event, callback) {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event).push(callback);
  }
  /**
   * Unsubscribe from an event
   */
  off(event, callback) {
    const callbacks = this.events.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }
  /**
   * Emit an event
   */
  emit(event, data) {
    const callbacks = this.events.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event handler for ${event}:`, error);
        }
      });
    }
  }
  /**
   * Remove all listeners for an event
   */
  removeAllListeners(event) {
    if (event) {
      this.events.delete(event);
    } else {
      this.events.clear();
    }
  }
};

// src/core/BaseModule.ts
var BaseModule = class extends EventEmitter {
  constructor(options = {}) {
    super();
    this.enabled = false;
    this.handlers = /* @__PURE__ */ new Map();
    this.intervals = /* @__PURE__ */ new Set();
    this.options = {
      enabled: false,
      ...options
    };
  }
  /**
   * Enable the module
   */
  enable() {
    if (this.enabled) return;
    this.enabled = true;
    this.init();
    this.emit("enabled");
  }
  /**
   * Disable the module
   */
  disable() {
    if (!this.enabled) return;
    this.enabled = false;
    this.cleanup();
    this.emit("disabled");
  }
  /**
   * Validate CSS selector for security
   */
  validateSelector(selector) {
    if (!selector || typeof selector !== "string") return false;
    const dangerous = /[<>'"`]/;
    return !dangerous.test(selector);
  }
  /**
   * Check if target matches selector
   */
  matchesSelector(target) {
    if (!this.options.selector || !target) return true;
    if (!this.validateSelector(this.options.selector)) {
      console.warn("Invalid selector:", this.options.selector);
      return false;
    }
    const element = target;
    if (!element.closest) return false;
    try {
      return !!element.closest(this.options.selector);
    } catch (e) {
      console.warn("Selector error:", e);
      return false;
    }
  }
  /**
   * Handle blocked event
   */
  handleBlock(event, eventName) {
    event.preventDefault();
    event.stopPropagation();
    this.emit(eventName, { event, target: event.target });
    if (this.options.onBlock) {
      this.options.onBlock(event);
    }
  }
  /**
   * Add event listener with tracking
   */
  addEventListener(element, event, handler, options) {
    element.addEventListener(event, handler, options);
    const key = `${event}-${Date.now()}-${Math.random()}`;
    this.handlers.set(key, { element, event, handler, options });
    return key;
  }
  /**
   * Add interval with tracking
   */
  addInterval(callback, delay) {
    const id = window.setInterval(callback, delay);
    this.intervals.add(id);
    return id;
  }
  /**
   * Remove all event listeners
   */
  cleanup() {
    this.handlers.forEach(({ element, event, handler, options }) => {
      try {
        element.removeEventListener(event, handler, options);
      } catch (e) {
        console.warn("Error removing event listener:", e);
      }
    });
    this.handlers.clear();
    this.intervals.forEach((id) => {
      try {
        clearInterval(id);
      } catch (e) {
        console.warn("Error clearing interval:", e);
      }
    });
    this.intervals.clear();
  }
  /**
   * Destroy the module
   */
  destroy() {
    this.disable();
    this.removeAllListeners();
    this.handlers.clear();
  }
  /**
   * Check if module is enabled
   */
  isEnabled() {
    return this.enabled;
  }
};

// src/modules/RightClickProtection.ts
var RightClickProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.customMenuElement = null;
    this.hideMenuListener = null;
    this.handler = this.handleRightClick.bind(this);
  }
  init() {
    document.addEventListener("contextmenu", this.handler, true);
  }
  handleRightClick(e) {
    if (!this.matchesSelector(e.target)) {
      return;
    }
    const options = this.options;
    if (options.customMenu) {
      e.preventDefault();
      this.showCustomMenu(e);
      this.emit("blocked", { event: e, type: "customMenu" });
    } else {
      e.preventDefault();
      e.stopPropagation();
      this.handleBlock(e, "blocked");
    }
  }
  showCustomMenu(e) {
    this.hideCustomMenu();
    const options = this.options;
    if (!options.customMenuItems || options.customMenuItems.length === 0) {
      return;
    }
    const menu = document.createElement("div");
    menu.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      background: white;
      border: 1px solid #ccc;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      z-index: 10000;
      padding: 4px 0;
      min-width: 150px;
    `;
    options.customMenuItems.forEach((item) => {
      const menuItem = document.createElement("div");
      menuItem.textContent = item.label;
      menuItem.style.cssText = `
        padding: 8px 16px;
        cursor: pointer;
        font-size: 14px;
      `;
      menuItem.addEventListener("mouseenter", () => {
        menuItem.style.background = "#f0f0f0";
      });
      menuItem.addEventListener("mouseleave", () => {
        menuItem.style.background = "white";
      });
      menuItem.addEventListener("click", () => {
        item.action();
        this.hideCustomMenu();
      });
      menu.appendChild(menuItem);
    });
    document.body.appendChild(menu);
    this.customMenuElement = menu;
    const hideMenu = (e2) => {
      if (!menu.contains(e2.target)) {
        this.hideCustomMenu();
      }
    };
    this.hideMenuListener = hideMenu;
    setTimeout(() => {
      document.addEventListener("click", hideMenu);
    }, 0);
  }
  hideCustomMenu() {
    if (this.customMenuElement) {
      this.customMenuElement.remove();
      this.customMenuElement = null;
    }
    if (this.hideMenuListener) {
      document.removeEventListener("click", this.hideMenuListener);
      this.hideMenuListener = null;
    }
  }
  cleanup() {
    document.removeEventListener("contextmenu", this.handler, true);
    this.hideCustomMenu();
  }
};

// src/modules/KeyboardShortcutsProtection.ts
var KeyboardShortcutsProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.blockedShortcuts = /* @__PURE__ */ new Set();
    this.whitelistMode = false;
    this.allowedShortcuts = /* @__PURE__ */ new Set();
    this.handler = this.handleKeyDown.bind(this);
    this.parseShortcuts(options);
  }
  parseShortcuts(options) {
    this.whitelistMode = options.whitelist || false;
    if (options.shortcuts) {
      options.shortcuts.forEach((shortcut) => {
        const parsed = this.parseShortcutString(shortcut);
        if (parsed) {
          this.blockedShortcuts.add(this.getShortcutKey(parsed));
        }
      });
    } else {
      const defaultShortcuts = [
        "Ctrl+C",
        "Ctrl+V",
        "Ctrl+X",
        "Ctrl+A",
        "Ctrl+S",
        "Ctrl+P",
        "Ctrl+Shift+S",
        "Ctrl+U",
        "Ctrl+Shift+U",
        "F12",
        "Ctrl+Shift+I",
        "Ctrl+Shift+J",
        "Ctrl+Shift+C",
        "Ctrl+N",
        "Ctrl+T",
        "Ctrl+W",
        "Ctrl+F",
        "Ctrl+H",
        "Ctrl+D",
        "F5",
        "Ctrl+R",
        "Ctrl+Shift+R",
        "Ctrl+Plus",
        "Ctrl+Minus",
        "Ctrl+0",
        "F11"
      ];
      defaultShortcuts.forEach((shortcut) => {
        const parsed = this.parseShortcutString(shortcut);
        if (parsed) {
          this.blockedShortcuts.add(this.getShortcutKey(parsed));
        }
      });
    }
    if (options.allowList) {
      options.allowList.forEach((shortcut) => {
        const parsed = this.parseShortcutString(shortcut);
        if (parsed) {
          this.allowedShortcuts.add(this.getShortcutKey(parsed));
        }
      });
    }
  }
  parseShortcutString(shortcut) {
    const parts = shortcut.split("+").map((s) => s.trim());
    const result = { key: "" };
    for (const part of parts) {
      const lower = part.toLowerCase();
      if (lower === "ctrl" || lower === "control") {
        result.ctrl = true;
      } else if (lower === "shift") {
        result.shift = true;
      } else if (lower === "alt") {
        result.alt = true;
      } else if (lower === "meta" || lower === "cmd") {
        result.meta = true;
      } else if (lower === "plus" || lower === "+") {
        result.key = "=";
        result.code = "Equal";
      } else if (lower === "minus" || lower === "-") {
        result.key = "-";
        result.code = "Minus";
      } else {
        result.key = part;
        if (part.length === 1) {
          result.code = `Key${part.toUpperCase()}`;
        } else if (part.startsWith("F")) {
          result.code = part;
        }
      }
    }
    return result.key ? result : null;
  }
  getShortcutKey(shortcut) {
    const parts = [];
    if (shortcut.ctrl) parts.push("Ctrl");
    if (shortcut.shift) parts.push("Shift");
    if (shortcut.alt) parts.push("Alt");
    if (shortcut.meta) parts.push("Meta");
    parts.push(shortcut.key || shortcut.code || "");
    return parts.join("+");
  }
  init() {
    document.addEventListener("keydown", this.handler, true);
  }
  handleKeyDown(e) {
    if (!this.matchesSelector(e.target)) {
      return;
    }
    const shortcut = {
      key: e.key,
      ctrl: e.ctrlKey,
      shift: e.shiftKey,
      alt: e.altKey,
      meta: e.metaKey,
      code: e.code
    };
    const shortcutKey = this.getShortcutKey(shortcut);
    if (this.whitelistMode) {
      if (!this.allowedShortcuts.has(shortcutKey)) {
        this.blockShortcut(e, shortcutKey);
        return;
      }
    } else {
      if (this.allowedShortcuts.has(shortcutKey)) {
        return;
      }
      if (this.blockedShortcuts.has(shortcutKey)) {
        this.blockShortcut(e, shortcutKey);
        return;
      }
    }
  }
  blockShortcut(e, shortcutKey) {
    const target = e.target;
    const isInput = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
    const dangerousShortcuts = ["F12", "Ctrl+Shift+I", "Ctrl+Shift+J", "Ctrl+U"];
    if (isInput && !dangerousShortcuts.some((s) => shortcutKey.includes(s))) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    this.emit("shortcutBlocked", { event: e, shortcut: shortcutKey });
    this.handleBlock(e, "shortcutBlocked");
  }
  cleanup() {
    document.removeEventListener("keydown", this.handler, true);
  }
};

// src/modules/TextSelectionProtection.ts
var TextSelectionProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.styleElement = null;
    this.mouseHandlers = /* @__PURE__ */ new Map();
  }
  init() {
    const options = this.options;
    if (options.useCSS !== false) {
      this.applyCSSProtection();
    }
    const selectStartHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        this.emit("selectionBlocked", { event: e, type: "selectstart" });
        this.handleBlock(e, "selectionBlocked");
      }
    };
    const mouseDownHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        const handlerId = Date.now() + Math.random();
        const mouseUpHandler = () => {
          document.removeEventListener("mouseup", mouseUpHandler);
          document.removeEventListener("mousemove", mouseMoveHandler);
          this.mouseHandlers.delete(handlerId);
        };
        const mouseMoveHandler = () => {
          var _a;
          (_a = window.getSelection()) == null ? void 0 : _a.removeAllRanges();
        };
        document.addEventListener("mouseup", mouseUpHandler);
        document.addEventListener("mousemove", mouseMoveHandler);
        this.mouseHandlers.set(handlerId, { up: mouseUpHandler, move: mouseMoveHandler });
      }
    };
    const keyDownHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        if (e.shiftKey && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Home" || e.key === "End")) {
          e.preventDefault();
          this.emit("selectionBlocked", { event: e, type: "keyboard" });
          this.handleBlock(e, "selectionBlocked");
        }
      }
    };
    const copyHandler = (e) => {
      var _a;
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        (_a = e.clipboardData) == null ? void 0 : _a.setData("text/plain", "");
        this.emit("selectionBlocked", { event: e, type: "copy" });
      }
    };
    this.addEventListener(document, "selectstart", selectStartHandler, true);
    this.addEventListener(document, "mousedown", mouseDownHandler, true);
    this.addEventListener(document, "keydown", keyDownHandler, true);
    this.addEventListener(document, "copy", copyHandler, true);
  }
  applyCSSProtection() {
    if (!this.options.selector) return;
    const selector = this.options.selector;
    const styleId = "text-selection-protection-style";
    const existing = document.getElementById(styleId);
    if (existing) {
      existing.remove();
    }
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      ${selector} {
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        -ms-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
        -webkit-tap-highlight-color: transparent !important;
      }
    `;
    document.head.appendChild(style);
    this.styleElement = style;
  }
  cleanup() {
    super.cleanup();
    this.mouseHandlers.forEach(({ up, move }) => {
      try {
        document.removeEventListener("mouseup", up);
        document.removeEventListener("mousemove", move);
      } catch (e) {
        console.warn("Error removing mouse handler:", e);
      }
    });
    this.mouseHandlers.clear();
    if (this.styleElement) {
      this.styleElement.remove();
      this.styleElement = null;
    }
  }
};

// src/modules/DragDropProtection.ts
var DragDropProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
  }
  init() {
    const dragStartHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit("dragBlocked", { event: e, type: "dragstart" });
        this.handleBlock(e, "dragBlocked");
        return false;
      }
    };
    const dragHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };
    const dragEndHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };
    const dropHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit("dropBlocked", { event: e, type: "drop" });
        this.handleBlock(e, "dropBlocked");
        return false;
      }
    };
    const imageDragHandler = (e) => {
      const target = e.target;
      if (target.tagName === "IMG" && this.matchesSelector(target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit("dragBlocked", { event: e, type: "image" });
        return false;
      }
    };
    this.addEventListener(document, "dragstart", dragStartHandler, true);
    this.addEventListener(document, "drag", dragHandler, true);
    this.addEventListener(document, "dragend", dragEndHandler, true);
    this.addEventListener(document, "drop", dropHandler, true);
    this.addEventListener(document, "dragover", (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    this.addEventListener(document, "dragstart", imageDragHandler, true);
    if (!this.options.selector || this.options.selector === "img") {
      document.querySelectorAll("img").forEach((img) => {
        if (!this.options.selector || this.matchesSelector(img)) {
          img.draggable = false;
        }
      });
    }
  }
  cleanup() {
    super.cleanup();
  }
};

// src/modules/DeveloperToolsProtection.ts
var DeveloperToolsProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.checkInterval = null;
    this.devtoolsOpen = false;
    this.lastWidth = window.outerWidth;
    this.lastHeight = window.outerHeight;
    this.keydownHandler = null;
  }
  init() {
    const options = this.options;
    this.detectViaSize();
    this.detectViaConsole();
    if (options.autoClose) {
      this.detectViaDebugger();
    }
    this.keydownHandler = (e) => {
      if (e.key === "F12" || e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) {
        this.handleDevToolsDetected();
      }
    };
    document.addEventListener("keydown", this.keydownHandler, true);
  }
  detectViaSize() {
    const id = this.addInterval(() => {
      const width = window.outerWidth;
      const height = window.outerHeight;
      if (Math.abs(width - this.lastWidth) > 100 || Math.abs(height - this.lastHeight) > 100) {
        const threshold = 160;
        if ((width < screen.availWidth - threshold || height < screen.availHeight - threshold) && Math.abs(width - this.lastWidth) < 500 && // Not a huge resize
        Math.abs(height - this.lastHeight) < 500) {
          this.handleDevToolsDetected();
        }
      }
      this.lastWidth = width;
      this.lastHeight = height;
    }, 500);
    this.checkInterval = id;
  }
  detectViaConsole() {
    let devtools = false;
    const element = new Image();
    Object.defineProperty(element, "id", {
      get: () => {
        devtools = true;
        this.handleDevToolsDetected();
      }
    });
    this.addInterval(() => {
      devtools = false;
      try {
        console.log(element);
        console.clear();
      } catch (e) {
      }
      if (devtools) {
        this.handleDevToolsDetected();
      }
    }, 1e3);
  }
  detectViaDebugger() {
    this.addInterval(() => {
      const start = Date.now();
      debugger;
      const end = Date.now();
      if (end - start > 100) {
        this.handleDevToolsDetected();
      }
    }, 1e3);
  }
  handleDevToolsDetected() {
    if (this.devtoolsOpen) return;
    this.devtoolsOpen = true;
    const options = this.options;
    this.emit("devtoolsDetected", { timestamp: Date.now() });
    this.emit("devtoolsOpened", { timestamp: Date.now() });
    if (options.warn) {
      alert("Developer Tools detected. Please close them to continue.");
    }
    if (options.redirect) {
      window.location.href = options.redirect;
    }
    if (options.autoClose) {
      window.close();
    }
  }
  cleanup() {
    super.cleanup();
    this.checkInterval = null;
    if (this.keydownHandler) {
      document.removeEventListener("keydown", this.keydownHandler, true);
      this.keydownHandler = null;
    }
    this.devtoolsOpen = false;
  }
};

// src/modules/PrintProtection.ts
var PrintProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.styleElement = null;
    this.originalPrint = null;
  }
  init() {
    const beforePrintHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        this.emit("printBlocked", { event: e, type: "beforeprint" });
        this.handleBlock(e, "printBlocked");
        return false;
      }
    };
    const afterPrintHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        this.emit("printAttempted", { event: e, type: "afterprint" });
      }
    };
    this.originalPrint = window.print;
    window.print = () => {
      this.emit("printBlocked", { type: "window.print" });
      this.emit("printAttempted", { type: "window.print" });
    };
    this.disablePrintStyles();
    this.addEventListener(window, "beforeprint", beforePrintHandler);
    this.addEventListener(window, "afterprint", afterPrintHandler);
  }
  disablePrintStyles() {
    const style = document.createElement("style");
    style.id = "print-protection-style";
    style.media = "print";
    style.textContent = `
      * {
        display: none !important;
        visibility: hidden !important;
      }
    `;
    document.head.appendChild(style);
    this.styleElement = style;
  }
  cleanup() {
    super.cleanup();
    if (this.styleElement) {
      this.styleElement.remove();
      this.styleElement = null;
    }
    if (this.originalPrint) {
      window.print = this.originalPrint;
      this.originalPrint = null;
    }
  }
};

// src/modules/ClipboardProtection.ts
var ClipboardProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.clipboardOverrides = {};
  }
  init() {
    const options = this.options;
    const copyHandler = (e) => {
      var _a, _b;
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        if (options.clearOnCopy) {
          (_a = e.clipboardData) == null ? void 0 : _a.setData("text/plain", "");
          (_b = e.clipboardData) == null ? void 0 : _b.setData("text/html", "");
        }
        this.emit("copyBlocked", { event: e });
        this.handleBlock(e, "copyBlocked");
        return false;
      }
    };
    const cutHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit("copyBlocked", { event: e, type: "cut" });
        this.handleBlock(e, "copyBlocked");
        return false;
      }
    };
    const pasteHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit("pasteBlocked", { event: e });
        this.handleBlock(e, "pasteBlocked");
        return false;
      }
    };
    const clipboardReadHandler = async () => {
      this.emit("clipboardAccessed", { type: "read", timestamp: Date.now() });
    };
    this.addEventListener(document, "copy", copyHandler, true);
    this.addEventListener(document, "cut", cutHandler, true);
    this.addEventListener(document, "paste", pasteHandler, true);
    if (navigator.clipboard && navigator.clipboard.readText) {
      const originalReadText = navigator.clipboard.readText.bind(navigator.clipboard);
      const wrappedReadText = async () => {
        clipboardReadHandler();
        return originalReadText();
      };
      navigator.clipboard.readText = wrappedReadText;
      this.clipboardOverrides.readText = originalReadText;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      const originalWriteText = navigator.clipboard.writeText.bind(navigator.clipboard);
      this.clipboardOverrides.writeText = originalWriteText;
    }
  }
  cleanup() {
    super.cleanup();
    if (navigator.clipboard) {
      if (this.clipboardOverrides.readText) {
        navigator.clipboard.readText = this.clipboardOverrides.readText;
      }
      if (this.clipboardOverrides.writeText) {
        navigator.clipboard.writeText = this.clipboardOverrides.writeText;
      }
    }
    this.clipboardOverrides = {};
  }
};

// src/modules/ScreenshotProtection.ts
var ScreenshotProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.warningOverlay = null;
    this.focusListeners = null;
  }
  init() {
    const options = this.options;
    this.detectViaFocus();
    if (options.showWarning) {
      this.showWarningPeriodically();
    }
    if (options.watermark) {
      this.applyWatermark();
    }
  }
  detectViaFocus() {
    let lastFocusTime = Date.now();
    const blurHandler = () => {
      lastFocusTime = Date.now();
    };
    const focusHandler = () => {
      const timeDiff = Date.now() - lastFocusTime;
      if (timeDiff > 0 && timeDiff < 50) {
        this.handleScreenshotDetected();
      }
    };
    window.addEventListener("blur", blurHandler);
    window.addEventListener("focus", focusHandler);
    this.focusListeners = { blur: blurHandler, focus: focusHandler };
  }
  showWarningPeriodically() {
    this.addInterval(() => {
      if (Math.random() < 0.1) {
        this.showWarning();
        setTimeout(() => this.hideWarning(), 2e3);
      }
    }, 5e3);
  }
  showWarning() {
    if (this.warningOverlay) return;
    const overlay = document.createElement("div");
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
      font-size: 24px;
      font-weight: bold;
    `;
    overlay.textContent = "Screenshot detected!";
    document.body.appendChild(overlay);
    this.warningOverlay = overlay;
  }
  hideWarning() {
    if (this.warningOverlay) {
      this.warningOverlay.remove();
      this.warningOverlay = null;
    }
  }
  applyWatermark() {
    const style = document.createElement("style");
    style.id = "screenshot-watermark";
    style.textContent = `
      body::before {
        content: 'Protected Content';
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-45deg);
        font-size: 48px;
        color: rgba(255, 0, 0, 0.3);
        pointer-events: none;
        z-index: 99998;
        white-space: nowrap;
      }
    `;
    document.head.appendChild(style);
  }
  handleScreenshotDetected() {
    this.emit("screenshotDetected", {
      timestamp: Date.now(),
      warning: "Screenshot detection has limited effectiveness in browsers"
    });
    const options = this.options;
    if (options.showWarning) {
      this.showWarning();
      setTimeout(() => this.hideWarning(), 3e3);
    }
  }
  cleanup() {
    super.cleanup();
    if (this.focusListeners) {
      window.removeEventListener("blur", this.focusListeners.blur);
      window.removeEventListener("focus", this.focusListeners.focus);
      this.focusListeners = null;
    }
    this.hideWarning();
    const style = document.getElementById("screenshot-watermark");
    if (style) {
      style.remove();
    }
  }
};

// src/modules/ImageProtection.ts
var ImageProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.overlayElements = /* @__PURE__ */ new Map();
    this.watermarkStyle = null;
  }
  init() {
    const options = this.options;
    this.addOverlayProtection();
    if (options.watermark) {
      this.addWatermark();
    }
    this.observeNewImages();
  }
  addOverlayProtection() {
    const images = document.querySelectorAll(
      this.options.selector || "img"
    );
    images.forEach((img) => {
      if (this.matchesSelector(img)) {
        this.addOverlayToImage(img);
      }
    });
  }
  addOverlayToImage(img) {
    img.draggable = false;
    const overlay = document.createElement("div");
    overlay.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: transparent;
      pointer-events: none;
      z-index: 1;
    `;
    const wrapper = document.createElement("div");
    wrapper.style.cssText = `
      position: relative;
      display: inline-block;
    `;
    const parent = img.parentNode;
    if (parent) {
      parent.insertBefore(wrapper, img);
      wrapper.appendChild(img);
      wrapper.appendChild(overlay);
      this.overlayElements.set(img, overlay);
    }
  }
  /**
   * Sanitize CSS content to prevent XSS
   */
  sanitizeCSS(str) {
    return str.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, "\\A ").replace(/\r/g, "").replace(/\0/g, "");
  }
  addWatermark() {
    const options = this.options;
    const watermarkText = typeof options.watermarkText === "function" ? options.watermarkText() : options.watermarkText || `${window.location.hostname} - ${(/* @__PURE__ */ new Date()).toISOString()}`;
    const sanitized = this.sanitizeCSS(String(watermarkText));
    const style = document.createElement("style");
    style.id = "image-watermark-style";
    style.textContent = `
      ${this.options.selector || "img"}::after {
        content: '${sanitized}';
        position: absolute;
        bottom: 10px;
        right: 10px;
        background: rgba(0, 0, 0, 0.7);
        color: white;
        padding: 4px 8px;
        font-size: 12px;
        border-radius: 4px;
        pointer-events: none;
        z-index: 2;
      }
    `;
    document.head.appendChild(style);
    this.watermarkStyle = style;
  }
  observeNewImages() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            const element = node;
            if (element.tagName === "IMG") {
              const img = element;
              if (this.matchesSelector(img)) {
                this.addOverlayToImage(img);
              }
            }
            const images = element.querySelectorAll("img");
            images.forEach((img) => {
              if (this.matchesSelector(img) && !this.overlayElements.has(img)) {
                this.addOverlayToImage(img);
              }
            });
          }
        });
      });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    this.observer = observer;
  }
  cleanup() {
    this.overlayElements.forEach((overlay, img) => {
      overlay.remove();
      img.draggable = true;
    });
    this.overlayElements.clear();
    if (this.watermarkStyle) {
      this.watermarkStyle.remove();
      this.watermarkStyle = null;
    }
    if (this.observer) {
      this.observer.disconnect();
    }
  }
};

// src/modules/FrameBustingProtection.ts
var FrameBustingProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.originalCreateElement = null;
  }
  init() {
    const options = this.options;
    if (window.self !== window.top) {
      this.handleIframeDetected(options);
      return;
    }
    this.preventIframeEmbedding();
    this.monitorIframeAttempts();
  }
  handleIframeDetected(options) {
    var _a;
    this.emit("iframeDetected", { timestamp: Date.now() });
    if (options.allowSameOrigin) {
      try {
        if (((_a = window.top) == null ? void 0 : _a.location.hostname) === window.location.hostname) {
          return;
        }
      } catch (e) {
      }
    }
    this.emit("frameBusted", { timestamp: Date.now() });
    if (options.redirect) {
      window.top.location.href = options.redirect;
    } else {
      window.top.location.href = window.location.href;
    }
  }
  preventIframeEmbedding() {
    let meta = document.querySelector('meta[http-equiv="X-Frame-Options"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("http-equiv", "X-Frame-Options");
      meta.setAttribute("content", "DENY");
      document.head.appendChild(meta);
    }
    if (window.top !== window.self) {
      window.top.location.href = window.self.location.href;
    }
  }
  monitorIframeAttempts() {
    this.originalCreateElement = document.createElement.bind(document);
    const self = this;
    document.createElement = function(tagName) {
      const element = self.originalCreateElement(tagName);
      if (tagName.toLowerCase() === "iframe") {
        console.warn("Iframe creation detected");
      }
      return element;
    };
  }
  cleanup() {
    if (this.originalCreateElement) {
      document.createElement = this.originalCreateElement;
      this.originalCreateElement = null;
    }
  }
};

// src/modules/ViewSourceProtection.ts
var ViewSourceProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
    this.keydownHandler = null;
  }
  init() {
    this.keydownHandler = (e) => {
      if (this.matchesSelector(e.target)) {
        if (e.ctrlKey && e.key === "u") {
          e.preventDefault();
          e.stopPropagation();
          this.emit("viewSourceBlocked", { event: e, method: "keyboard" });
          this.handleBlock(e, "viewSourceBlocked");
        }
      }
    };
    document.addEventListener("keydown", this.keydownHandler, true);
    this.addSourceProtection();
  }
  addSourceProtection() {
    const script = document.createElement("script");
    script.textContent = `
      // Source code protection enabled
      // Viewing source is restricted
    `;
    document.head.appendChild(script);
  }
  cleanup() {
    if (this.keydownHandler) {
      document.removeEventListener("keydown", this.keydownHandler, true);
      this.keydownHandler = null;
    }
  }
};

// src/modules/DownloadProtection.ts
var DownloadProtection = class extends BaseModule {
  constructor(options = {}) {
    super(options);
  }
  init() {
    const clickHandler = (e) => {
      const target = e.target;
      if (this.matchesSelector(target)) {
        const link = target.closest("a");
        if (link && link.hasAttribute("download")) {
          e.preventDefault();
          e.stopPropagation();
          this.emit("downloadBlocked", { event: e, type: "link" });
          this.handleBlock(e, "downloadBlocked");
          return false;
        }
      }
    };
    const beforeUnloadHandler = (e) => {
      this.emit("downloadAttempted", { timestamp: Date.now() });
    };
    this.addEventListener(document, "click", clickHandler, true);
    this.addEventListener(window, "beforeunload", beforeUnloadHandler);
  }
  cleanup() {
    super.cleanup();
  }
};

// src/core/ContentProtection.ts
var ContentProtection = class extends EventEmitter {
  constructor(options = {}) {
    super();
    this.modules = /* @__PURE__ */ new Map();
    this.globalOptions = options;
    this.registerModules();
    this.setupGlobalEvents();
    this.initializeModules();
  }
  registerModules() {
    const moduleMap = {
      rightClick: RightClickProtection,
      keyboardShortcuts: KeyboardShortcutsProtection,
      textSelection: TextSelectionProtection,
      dragDrop: DragDropProtection,
      developerTools: DeveloperToolsProtection,
      print: PrintProtection,
      clipboard: ClipboardProtection,
      screenshot: ScreenshotProtection,
      image: ImageProtection,
      frameBusting: FrameBustingProtection,
      viewSource: ViewSourceProtection,
      download: DownloadProtection
    };
    Object.entries(moduleMap).forEach(([name, ModuleClass]) => {
      var _a;
      const moduleOptions = ((_a = this.globalOptions.modules) == null ? void 0 : _a[name]) || {};
      const module2 = new ModuleClass(moduleOptions);
      this.modules.set(name, module2);
    });
  }
  setupGlobalEvents() {
    this.modules.forEach((module2, name) => {
      const originalEmit = module2.emit.bind(module2);
      module2.emit = (event, data) => {
        try {
          originalEmit(event, data);
          this.emit(event, { module: name, ...data });
          if (this.globalOptions.onEvent) {
            this.globalOptions.onEvent(event, { module: name, ...data });
          }
        } catch (error) {
          console.error(`Error forwarding event ${event} from module ${name}:`, error);
        }
      };
    });
  }
  initializeModules() {
    this.modules.forEach((module2, name) => {
      var _a;
      const moduleOptions = (_a = this.globalOptions.modules) == null ? void 0 : _a[name];
      if (moduleOptions == null ? void 0 : moduleOptions.enabled) {
        module2.enable();
      }
    });
  }
  /**
   * Enable a specific module
   */
  enableModule(name) {
    const module2 = this.modules.get(name);
    if (module2) {
      module2.enable();
    }
  }
  /**
   * Disable a specific module
   */
  disableModule(name) {
    const module2 = this.modules.get(name);
    if (module2) {
      module2.disable();
    }
  }
  /**
   * Get a module instance
   */
  getModule(name) {
    return this.modules.get(name);
  }
  /**
   * Check if a module is enabled
   */
  isModuleEnabled(name) {
    const module2 = this.modules.get(name);
    return module2 ? module2.isEnabled() : false;
  }
  /**
   * Update module options
   */
  updateModule(name, options) {
    const module2 = this.modules.get(name);
    if (module2) {
      const wasEnabled = module2.isEnabled();
      module2.disable();
      Object.assign(module2["options"], options);
      if (wasEnabled || options.enabled) {
        module2.enable();
      }
    }
  }
  /**
   * Enable all modules
   */
  enableAll() {
    this.modules.forEach((module2) => module2.enable());
  }
  /**
   * Disable all modules
   */
  disableAll() {
    this.modules.forEach((module2) => module2.disable());
  }
  /**
   * Destroy all modules and cleanup
   */
  destroy() {
    this.modules.forEach((module2) => module2.destroy());
    this.modules.clear();
    this.removeAllListeners();
  }
  /**
   * Listen to protection events
   */
  on(event, callback) {
    super.on(event, callback);
  }
};

// src/index.ts
var index_default = ContentProtection;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ClipboardProtection,
  DeveloperToolsProtection,
  DownloadProtection,
  DragDropProtection,
  FrameBustingProtection,
  ImageProtection,
  KeyboardShortcutsProtection,
  PrintProtection,
  RightClickProtection,
  ScreenshotProtection,
  TextSelectionProtection,
  ViewSourceProtection
});
