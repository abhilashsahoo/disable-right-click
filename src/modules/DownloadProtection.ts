import { BaseModule, ModuleOptions } from '../core/BaseModule';

export class DownloadProtection extends BaseModule {
  constructor(options: ModuleOptions = {}) {
    super(options);
  }

  init(): void {
    // Block download via right-click (handled by RightClickProtection)
    // Block download via link clicks
    const clickHandler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (this.matchesSelector(target)) {
        const link = target.closest('a');
        if (link && link.hasAttribute('download')) {
          e.preventDefault();
          e.stopPropagation();
          this.emit('downloadBlocked', { event: e, type: 'link' });
          this.handleBlock(e, 'downloadBlocked');
          return false;
        }
      }
    };

    // Monitor download attempts
    const beforeUnloadHandler = (e: BeforeUnloadEvent) => {
      // This is a best-effort detection
      this.emit('downloadAttempted', { timestamp: Date.now() });
    };

    // Block image downloads via drag (handled by DragDropProtection)
    // Block via save as (limited - browser dependent)

    this.addEventListener(document, 'click', clickHandler as (e: Event) => void, true);
    this.addEventListener(window, 'beforeunload', beforeUnloadHandler as (e: Event) => void);
  }

  cleanup(): void {
    super.cleanup();
  }
}

