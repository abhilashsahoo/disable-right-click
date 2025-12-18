/**
 * Simple event emitter for module communication
 */
type EventCallback = (data?: any) => void;
declare class EventEmitter {
    private events;
    /**
     * Subscribe to an event
     */
    on(event: string, callback: EventCallback): void;
    /**
     * Unsubscribe from an event
     */
    off(event: string, callback: EventCallback): void;
    /**
     * Emit an event
     */
    emit(event: string, data?: any): void;
    /**
     * Remove all listeners for an event
     */
    removeAllListeners(event?: string): void;
}

interface ModuleOptions {
    enabled?: boolean;
    selector?: string;
    onBlock?: (event: Event) => void;
    [key: string]: any;
}
interface HandlerInfo {
    element: Document | Window | HTMLElement;
    event: string;
    handler: (e: Event) => void;
    options?: boolean | AddEventListenerOptions;
}
declare abstract class BaseModule extends EventEmitter {
    protected enabled: boolean;
    protected options: ModuleOptions;
    protected handlers: Map<string, HandlerInfo>;
    protected intervals: Set<number>;
    constructor(options?: ModuleOptions);
    /**
     * Initialize the module
     */
    abstract init(): void;
    /**
     * Enable the module
     */
    enable(): void;
    /**
     * Disable the module
     */
    disable(): void;
    /**
     * Validate CSS selector for security
     */
    protected validateSelector(selector: string): boolean;
    /**
     * Check if target matches selector
     */
    protected matchesSelector(target: EventTarget | null): boolean;
    /**
     * Handle blocked event
     */
    protected handleBlock(event: Event, eventName: string): void;
    /**
     * Add event listener with tracking
     */
    protected addEventListener(element: Document | Window | HTMLElement, event: string, handler: (e: Event) => void, options?: boolean | AddEventListenerOptions): string;
    /**
     * Add interval with tracking
     */
    protected addInterval(callback: () => void, delay: number): number;
    /**
     * Remove all event listeners
     */
    protected cleanup(): void;
    /**
     * Destroy the module
     */
    destroy(): void;
    /**
     * Check if module is enabled
     */
    isEnabled(): boolean;
}

interface GlobalOptions {
    onEvent?: (event: string, data?: any) => void;
    modules?: {
        [moduleName: string]: ModuleOptions;
    };
}
interface RightClickOptions extends ModuleOptions {
    customMenu?: boolean;
    customMenuItems?: Array<{
        label: string;
        action: () => void;
    }>;
}
interface KeyboardShortcutsOptions extends ModuleOptions {
    shortcuts?: string[];
    whitelist?: boolean;
    allowList?: string[];
}
interface TextSelectionOptions extends ModuleOptions {
    useCSS?: boolean;
}
interface ImageProtectionOptions extends ModuleOptions {
    watermark?: boolean;
    watermarkText?: string | (() => string);
}
interface DeveloperToolsOptions extends ModuleOptions {
    redirect?: string;
    warn?: boolean;
    autoClose?: boolean;
}
interface ClipboardOptions extends ModuleOptions {
    clearOnCopy?: boolean;
}
interface ScreenshotOptions extends ModuleOptions {
    showWarning?: boolean;
    watermark?: boolean;
}
interface FrameBustingOptions extends ModuleOptions {
    redirect?: string;
    allowSameOrigin?: boolean;
}
type ModuleName = 'rightClick' | 'keyboardShortcuts' | 'textSelection' | 'dragDrop' | 'developerTools' | 'print' | 'clipboard' | 'screenshot' | 'image' | 'frameBusting' | 'viewSource' | 'download';
type ProtectionEvent = 'blocked' | 'attempted' | 'shortcutBlocked' | 'shortcutAttempted' | 'selectionBlocked' | 'selectionAttempted' | 'dragBlocked' | 'dropBlocked' | 'devtoolsDetected' | 'devtoolsOpened' | 'printBlocked' | 'printAttempted' | 'copyBlocked' | 'pasteBlocked' | 'clipboardAccessed' | 'screenshotDetected' | 'imageRightClickBlocked' | 'imageDragBlocked' | 'iframeDetected' | 'frameBusted' | 'viewSourceBlocked' | 'downloadBlocked' | 'downloadAttempted';

declare class ContentProtection extends EventEmitter {
    private modules;
    private globalOptions;
    constructor(options?: GlobalOptions);
    private registerModules;
    private setupGlobalEvents;
    private initializeModules;
    /**
     * Enable a specific module
     */
    enableModule(name: ModuleName): void;
    /**
     * Disable a specific module
     */
    disableModule(name: ModuleName): void;
    /**
     * Get a module instance
     */
    getModule(name: ModuleName): BaseModule | undefined;
    /**
     * Check if a module is enabled
     */
    isModuleEnabled(name: ModuleName): boolean;
    /**
     * Update module options
     */
    updateModule(name: ModuleName, options: Partial<ModuleOptions>): void;
    /**
     * Enable all modules
     */
    enableAll(): void;
    /**
     * Disable all modules
     */
    disableAll(): void;
    /**
     * Destroy all modules and cleanup
     */
    destroy(): void;
    /**
     * Listen to protection events
     */
    on(event: ProtectionEvent | string, callback: (data?: any) => void): void;
}

declare class RightClickProtection extends BaseModule {
    private handler;
    private customMenuElement;
    private hideMenuListener;
    constructor(options?: RightClickOptions);
    init(): void;
    private handleRightClick;
    private showCustomMenu;
    private hideCustomMenu;
    cleanup(): void;
}

declare class KeyboardShortcutsProtection extends BaseModule {
    private handler;
    private blockedShortcuts;
    private whitelistMode;
    private allowedShortcuts;
    constructor(options?: KeyboardShortcutsOptions);
    private parseShortcuts;
    private parseShortcutString;
    private getShortcutKey;
    init(): void;
    private handleKeyDown;
    private blockShortcut;
    cleanup(): void;
}

declare class TextSelectionProtection extends BaseModule {
    private styleElement;
    private mouseHandlers;
    constructor(options?: TextSelectionOptions);
    init(): void;
    private applyCSSProtection;
    cleanup(): void;
}

declare class DragDropProtection extends BaseModule {
    constructor(options?: ModuleOptions);
    init(): void;
    cleanup(): void;
}

declare class DeveloperToolsProtection extends BaseModule {
    private checkInterval;
    private devtoolsOpen;
    private lastWidth;
    private lastHeight;
    private keydownHandler;
    constructor(options?: DeveloperToolsOptions);
    init(): void;
    private detectViaSize;
    private detectViaConsole;
    private detectViaDebugger;
    private handleDevToolsDetected;
    cleanup(): void;
}

declare class PrintProtection extends BaseModule {
    private styleElement;
    private originalPrint;
    constructor(options?: ModuleOptions);
    init(): void;
    private disablePrintStyles;
    cleanup(): void;
}

declare class ClipboardProtection extends BaseModule {
    private clipboardOverrides;
    constructor(options?: ClipboardOptions);
    init(): void;
    cleanup(): void;
}

declare class ScreenshotProtection extends BaseModule {
    private warningOverlay;
    private focusListeners;
    constructor(options?: ScreenshotOptions);
    init(): void;
    private detectViaFocus;
    private showWarningPeriodically;
    private showWarning;
    private hideWarning;
    private applyWatermark;
    private handleScreenshotDetected;
    cleanup(): void;
}

declare class ImageProtection extends BaseModule {
    private overlayElements;
    private watermarkStyle;
    constructor(options?: ImageProtectionOptions);
    init(): void;
    private addOverlayProtection;
    private addOverlayToImage;
    /**
     * Sanitize CSS content to prevent XSS
     */
    private sanitizeCSS;
    private addWatermark;
    private observeNewImages;
    cleanup(): void;
}

declare class FrameBustingProtection extends BaseModule {
    private originalCreateElement;
    constructor(options?: FrameBustingOptions);
    init(): void;
    private handleIframeDetected;
    private preventIframeEmbedding;
    private monitorIframeAttempts;
    cleanup(): void;
}

declare class ViewSourceProtection extends BaseModule {
    constructor(options?: ModuleOptions);
    private keydownHandler;
    init(): void;
    private addSourceProtection;
    cleanup(): void;
}

declare class DownloadProtection extends BaseModule {
    constructor(options?: ModuleOptions);
    init(): void;
    cleanup(): void;
}

export { type ClipboardOptions, ClipboardProtection, type DeveloperToolsOptions, DeveloperToolsProtection, DownloadProtection, DragDropProtection, type FrameBustingOptions, FrameBustingProtection, type GlobalOptions, ImageProtection, type ImageProtectionOptions, type KeyboardShortcutsOptions, KeyboardShortcutsProtection, type ModuleName, PrintProtection, type ProtectionEvent, type RightClickOptions, RightClickProtection, type ScreenshotOptions, ScreenshotProtection, type TextSelectionOptions, TextSelectionProtection, ViewSourceProtection, ContentProtection as default };
