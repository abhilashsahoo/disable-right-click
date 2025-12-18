import { BaseModule, ModuleOptions } from '../core/BaseModule';

export class DragDropProtection extends BaseModule {
  constructor(options: ModuleOptions = {}) {
    super(options);
  }

  init(): void {
    const dragStartHandler = (e: DragEvent) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit('dragBlocked', { event: e, type: 'dragstart' });
        this.handleBlock(e, 'dragBlocked');
        return false;
      }
    };

    const dragHandler = (e: DragEvent) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    const dragEndHandler = (e: DragEvent) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    const dropHandler = (e: DragEvent) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit('dropBlocked', { event: e, type: 'drop' });
        this.handleBlock(e, 'dropBlocked');
        return false;
      }
    };

    // Also prevent drag on images
    const imageDragHandler = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG' && this.matchesSelector(target)) {
        e.preventDefault();
        e.stopPropagation();
        this.emit('dragBlocked', { event: e, type: 'image' });
        return false;
      }
    };

    this.addEventListener(document, 'dragstart', dragStartHandler as (e: Event) => void, true);
    this.addEventListener(document, 'drag', dragHandler as (e: Event) => void, true);
    this.addEventListener(document, 'dragend', dragEndHandler as (e: Event) => void, true);
    this.addEventListener(document, 'drop', dropHandler as (e: Event) => void, true);
    this.addEventListener(document, 'dragover', (e) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    // Special handling for images
    this.addEventListener(document, 'dragstart', imageDragHandler as (e: Event) => void, true);

    // Apply draggable="false" to images if selector matches
    if (!this.options.selector || this.options.selector === 'img') {
      document.querySelectorAll('img').forEach(img => {
        if (!this.options.selector || this.matchesSelector(img)) {
          (img as HTMLImageElement).draggable = false;
        }
      });
    }
  }

  cleanup(): void {
    super.cleanup();
  }
}

