import { EventEmitter } from './EventEmitter';
import { BaseModule, ModuleOptions } from './BaseModule';
import { GlobalOptions, ModuleName, ProtectionEvent } from '../types/index';
import { RightClickProtection } from '../modules/RightClickProtection';
import { KeyboardShortcutsProtection } from '../modules/KeyboardShortcutsProtection';
import { TextSelectionProtection } from '../modules/TextSelectionProtection';
import { DragDropProtection } from '../modules/DragDropProtection';
import { DeveloperToolsProtection } from '../modules/DeveloperToolsProtection';
import { PrintProtection } from '../modules/PrintProtection';
import { ClipboardProtection } from '../modules/ClipboardProtection';
import { ScreenshotProtection } from '../modules/ScreenshotProtection';
import { ImageProtection } from '../modules/ImageProtection';
import { FrameBustingProtection } from '../modules/FrameBustingProtection';
import { ViewSourceProtection } from '../modules/ViewSourceProtection';
import { DownloadProtection } from '../modules/DownloadProtection';

type ModuleConstructor = new (options: ModuleOptions) => BaseModule;

export class ContentProtection extends EventEmitter {
  private modules: Map<ModuleName, BaseModule> = new Map();
  private globalOptions: GlobalOptions;

  constructor(options: GlobalOptions = {}) {
    super();
    this.globalOptions = options;

    // Register all available modules
    this.registerModules();

    // Set up global event forwarding
    this.setupGlobalEvents();

    // Initialize enabled modules
    this.initializeModules();
  }

  private registerModules(): void {
    const moduleMap: Record<ModuleName, ModuleConstructor> = {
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
      download: DownloadProtection,
    };

    Object.entries(moduleMap).forEach(([name, ModuleClass]) => {
      const moduleOptions = this.globalOptions.modules?.[name] || {};
      const module = new ModuleClass(moduleOptions);
      this.modules.set(name as ModuleName, module);
    });
  }

  private setupGlobalEvents(): void {
    // Forward all module events
    this.modules.forEach((module, name) => {
      // Override emit to forward events
      const originalEmit = module.emit.bind(module);
      (module as any).emit = (event: string, data?: any) => {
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

  private initializeModules(): void {
    this.modules.forEach((module, name) => {
      const moduleOptions = this.globalOptions.modules?.[name];
      if (moduleOptions?.enabled) {
        module.enable();
      }
    });
  }

  /**
   * Enable a specific module
   */
  enableModule(name: ModuleName): void {
    const module = this.modules.get(name);
    if (module) {
      module.enable();
    }
  }

  /**
   * Disable a specific module
   */
  disableModule(name: ModuleName): void {
    const module = this.modules.get(name);
    if (module) {
      module.disable();
    }
  }

  /**
   * Get a module instance
   */
  getModule(name: ModuleName): BaseModule | undefined {
    return this.modules.get(name);
  }

  /**
   * Check if a module is enabled
   */
  isModuleEnabled(name: ModuleName): boolean {
    const module = this.modules.get(name);
    return module ? module.isEnabled() : false;
  }

  /**
   * Update module options
   */
  updateModule(name: ModuleName, options: Partial<ModuleOptions>): void {
    const module = this.modules.get(name);
    if (module) {
      const wasEnabled = module.isEnabled();
      module.disable();
      
      // Update options
      Object.assign(module['options'], options);
      
      if (wasEnabled || options.enabled) {
        module.enable();
      }
    }
  }

  /**
   * Enable all modules
   */
  enableAll(): void {
    this.modules.forEach(module => module.enable());
  }

  /**
   * Disable all modules
   */
  disableAll(): void {
    this.modules.forEach(module => module.disable());
  }

  /**
   * Destroy all modules and cleanup
   */
  destroy(): void {
    this.modules.forEach(module => module.destroy());
    this.modules.clear();
    this.removeAllListeners();
  }

  /**
   * Listen to protection events
   */
  on(event: ProtectionEvent | string, callback: (data?: any) => void): void {
    super.on(event, callback);
  }
}

