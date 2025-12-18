import { BaseModule, ModuleOptions } from '../core/BaseModule';
import { ClipboardOptions } from '../types/index';

export class ClipboardProtection extends BaseModule {
  private clipboardOverrides: {
    readText?: () => Promise<string>;
    writeText?: (text: string) => Promise<void>;
  } = {};

  constructor(options: ClipboardOptions = {}) {
    super(options);
  }

  init(): void {
    const options = this.options as ClipboardOptions;

    const copyHandler = (e: ClipboardEvent) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        
        if (options.clearOnCopy) {
          e.clipboardData?.setData('text/plain', '');
          e.clipboardData?.setData('text/html', '');
        }

        this.emit('copyBlocked', { event: e });
        this.handleBlock(e, 'copyBlocked');
        return false;
      }
    };

    const cutHandler = (e: ClipboardEvent) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit('copyBlocked', { event: e, type: 'cut' });
        this.handleBlock(e, 'copyBlocked');
        return false;
      }
    };

    const pasteHandler = (e: ClipboardEvent) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit('pasteBlocked', { event: e });
        this.handleBlock(e, 'pasteBlocked');
        return false;
      }
    };

    // Monitor clipboard access
    const clipboardReadHandler = async () => {
      this.emit('clipboardAccessed', { type: 'read', timestamp: Date.now() });
    };

    this.addEventListener(document, 'copy', copyHandler as (e: Event) => void, true);
    this.addEventListener(document, 'cut', cutHandler as (e: Event) => void, true);
    this.addEventListener(document, 'paste', pasteHandler as (e: Event) => void, true);

    // Monitor clipboard API usage (if available)
    if (navigator.clipboard && navigator.clipboard.readText) {
      const originalReadText = navigator.clipboard.readText.bind(navigator.clipboard);
      const wrappedReadText = async () => {
        clipboardReadHandler();
        return originalReadText();
      };
      (navigator.clipboard as any).readText = wrappedReadText;
      this.clipboardOverrides.readText = originalReadText;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      const originalWriteText = navigator.clipboard.writeText.bind(navigator.clipboard);
      this.clipboardOverrides.writeText = originalWriteText;
    }

  }

  cleanup(): void {
    super.cleanup();

    // Restore clipboard API if modified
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
}

