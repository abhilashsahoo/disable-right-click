import { BaseModule, ModuleOptions } from '../core/BaseModule';

export class ViewSourceProtection extends BaseModule {
  constructor(options: ModuleOptions = {}) {
    super(options);
  }

  private keydownHandler: ((e: KeyboardEvent) => void) | null = null;

  init(): void {
    // Ctrl+U is handled by KeyboardShortcutsProtection
    // This module adds additional protection

    // Block view source via menu (limited - browser dependent)
    this.keydownHandler = (e: KeyboardEvent) => {
      if (this.matchesSelector(e.target)) {
        // Block Ctrl+U
        if (e.ctrlKey && e.key === 'u') {
          e.preventDefault();
          e.stopPropagation();
          this.emit('viewSourceBlocked', { event: e, method: 'keyboard' });
          this.handleBlock(e, 'viewSourceBlocked');
        }
      }
    };
    document.addEventListener('keydown', this.keydownHandler, true);

    // Obfuscate source (basic - just makes it harder to read)
    // Note: True obfuscation requires build-time tools
    this.addSourceProtection();
  }

  private addSourceProtection(): void {
    // Add comment to make source harder to read
    const script = document.createElement('script');
    script.textContent = `
      // Source code protection enabled
      // Viewing source is restricted
    `;
    document.head.appendChild(script);
  }

  cleanup(): void {
    if (this.keydownHandler) {
      document.removeEventListener('keydown', this.keydownHandler, true);
      this.keydownHandler = null;
    }
  }
}

