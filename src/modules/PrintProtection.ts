import { BaseModule, ModuleOptions } from '../core/BaseModule';

export class PrintProtection extends BaseModule {
  private styleElement: HTMLStyleElement | null = null;
  private originalPrint: typeof window.print | null = null;

  constructor(options: ModuleOptions = {}) {
    super(options);
  }

  init(): void {
    // Block print dialog (Ctrl+P handled by KeyboardShortcutsProtection)
    const beforePrintHandler = (e: Event) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        this.emit('printBlocked', { event: e, type: 'beforeprint' });
        this.handleBlock(e, 'printBlocked');
        return false;
      }
    };

    const afterPrintHandler = (e: Event) => {
      if (this.matchesSelector(e.target)) {
        this.emit('printAttempted', { event: e, type: 'afterprint' });
      }
    };

    // Block print via window.print()
    this.originalPrint = window.print;
    window.print = () => {
      this.emit('printBlocked', { type: 'window.print' });
      this.emit('printAttempted', { type: 'window.print' });
      // Don't call original print
    };

    // Disable print stylesheet
    this.disablePrintStyles();

    this.addEventListener(window, 'beforeprint', beforePrintHandler);
    this.addEventListener(window, 'afterprint', afterPrintHandler);
  }

  private disablePrintStyles(): void {
    const style = document.createElement('style');
    style.id = 'print-protection-style';
    style.media = 'print';
    style.textContent = `
      * {
        display: none !important;
        visibility: hidden !important;
      }
    `;
    document.head.appendChild(style);
    this.styleElement = style;
  }

  cleanup(): void {
    super.cleanup();

    if (this.styleElement) {
      this.styleElement.remove();
      this.styleElement = null;
    }

    // Restore original print if stored
    if (this.originalPrint) {
      window.print = this.originalPrint;
      this.originalPrint = null;
    }
  }
}

