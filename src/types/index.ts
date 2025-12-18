import { BaseModule, ModuleOptions } from '../core/BaseModule';

export interface GlobalOptions {
  onEvent?: (event: string, data?: any) => void;
  modules?: {
    [moduleName: string]: ModuleOptions;
  };
}

export interface RightClickOptions extends ModuleOptions {
  customMenu?: boolean;
  customMenuItems?: Array<{ label: string; action: () => void }>;
}

export interface KeyboardShortcutsOptions extends ModuleOptions {
  shortcuts?: string[];
  whitelist?: boolean;
  allowList?: string[];
}

export interface TextSelectionOptions extends ModuleOptions {
  useCSS?: boolean;
}

export interface ImageProtectionOptions extends ModuleOptions {
  watermark?: boolean;
  watermarkText?: string | (() => string);
}

export interface DeveloperToolsOptions extends ModuleOptions {
  redirect?: string;
  warn?: boolean;
  autoClose?: boolean;
}

export interface ClipboardOptions extends ModuleOptions {
  clearOnCopy?: boolean;
}

export interface ScreenshotOptions extends ModuleOptions {
  showWarning?: boolean;
  watermark?: boolean;
}

export interface FrameBustingOptions extends ModuleOptions {
  redirect?: string;
  allowSameOrigin?: boolean;
}

export type ModuleName = 
  | 'rightClick'
  | 'keyboardShortcuts'
  | 'textSelection'
  | 'dragDrop'
  | 'developerTools'
  | 'print'
  | 'clipboard'
  | 'screenshot'
  | 'image'
  | 'frameBusting'
  | 'viewSource'
  | 'download';

export type ProtectionEvent = 
  | 'blocked'
  | 'attempted'
  | 'shortcutBlocked'
  | 'shortcutAttempted'
  | 'selectionBlocked'
  | 'selectionAttempted'
  | 'dragBlocked'
  | 'dropBlocked'
  | 'devtoolsDetected'
  | 'devtoolsOpened'
  | 'printBlocked'
  | 'printAttempted'
  | 'copyBlocked'
  | 'pasteBlocked'
  | 'clipboardAccessed'
  | 'screenshotDetected'
  | 'imageRightClickBlocked'
  | 'imageDragBlocked'
  | 'iframeDetected'
  | 'frameBusted'
  | 'viewSourceBlocked'
  | 'downloadBlocked'
  | 'downloadAttempted';


