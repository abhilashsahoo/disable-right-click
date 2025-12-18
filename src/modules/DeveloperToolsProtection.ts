import { BaseModule, ModuleOptions } from '../core/BaseModule';
import { DeveloperToolsOptions } from '../types/index';

export class DeveloperToolsProtection extends BaseModule {
  private checkInterval: number | null = null;
  private devtoolsOpen: boolean = false;
  private lastWidth: number = window.outerWidth;
  private lastHeight: number = window.outerHeight;
  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor(options: DeveloperToolsOptions = {}) {
    super(options);
  }

  init(): void {
    const options = this.options as DeveloperToolsOptions;

    // Method 1: Detect via window size change
    this.detectViaSize();

    // Method 2: Detect via console
    this.detectViaConsole();

    // Method 3: Detect via debugger
    if (options.autoClose) {
      this.detectViaDebugger();
    }

    // Method 4: Detect F12 and Ctrl+Shift+I (handled by KeyboardShortcutsProtection)
    // But we can also listen here
    this.keydownHandler = (e: KeyboardEvent) => {
      if (e.key === 'F12' || 
          (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C'))) {
        this.handleDevToolsDetected();
      }
    };
    document.addEventListener('keydown', this.keydownHandler, true);
  }

  private detectViaSize(): void {
    const id = this.addInterval(() => {
      const width = window.outerWidth;
      const height = window.outerHeight;

      // If window size changed significantly, might be DevTools
      // Improved logic to reduce false positives
      if (Math.abs(width - this.lastWidth) > 100 || 
          Math.abs(height - this.lastHeight) > 100) {
        // Check if DevTools might be open
        const threshold = 160;
        // Only trigger if window is significantly smaller AND not just a normal resize
        if ((width < screen.availWidth - threshold || 
            height < screen.availHeight - threshold) &&
            Math.abs(width - this.lastWidth) < 500 && // Not a huge resize
            Math.abs(height - this.lastHeight) < 500) {
          this.handleDevToolsDetected();
        }
      }

      this.lastWidth = width;
      this.lastHeight = height;
    }, 500);
    this.checkInterval = id;
  }

  private detectViaConsole(): void {
    let devtools = false;
    const element = new Image();
    Object.defineProperty(element, 'id', {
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
        // Console might be disabled
      }
      if (devtools) {
        this.handleDevToolsDetected();
      }
    }, 1000);
  }

  private detectViaDebugger(): void {
    this.addInterval(() => {
      const start = Date.now();
      // eslint-disable-next-line no-debugger
      debugger;
      const end = Date.now();
      if (end - start > 100) {
        this.handleDevToolsDetected();
      }
    }, 1000);
  }

  private handleDevToolsDetected(): void {
    if (this.devtoolsOpen) return;
    
    this.devtoolsOpen = true;
    const options = this.options as DeveloperToolsOptions;

    this.emit('devtoolsDetected', { timestamp: Date.now() });
    this.emit('devtoolsOpened', { timestamp: Date.now() });

    if (options.warn) {
      alert('Developer Tools detected. Please close them to continue.');
    }

    if (options.redirect) {
      window.location.href = options.redirect;
    }

    if (options.autoClose) {
      // Try to close (limited effectiveness)
      window.close();
    }
  }

  cleanup(): void {
    // Clear all intervals (using base class method)
    super.cleanup();
    this.checkInterval = null;

    // Remove keydown listener
    if (this.keydownHandler) {
      document.removeEventListener('keydown', this.keydownHandler, true);
      this.keydownHandler = null;
    }

    this.devtoolsOpen = false;
  }
}

