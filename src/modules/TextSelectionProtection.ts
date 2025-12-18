import { BaseModule, ModuleOptions } from '../core/BaseModule';
import { TextSelectionOptions } from '../types/index';

export class TextSelectionProtection extends BaseModule {
  private styleElement: HTMLStyleElement | null = null;
  private mouseHandlers: Map<number, { up: () => void, move: () => void }> = new Map();

  constructor(options: TextSelectionOptions = {}) {
    super(options);
  }

  init(): void {
    const options = this.options as TextSelectionOptions;
    
    if (options.useCSS !== false) {
      this.applyCSSProtection();
    }

    // Prevent selection via mouse
    const selectStartHandler = (e: Event) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        this.emit('selectionBlocked', { event: e, type: 'selectstart' });
        this.handleBlock(e, 'selectionBlocked');
      }
    };

    // Prevent selection via mouse drag
    const mouseDownHandler = (e: MouseEvent) => {
      if (this.matchesSelector(e.target)) {
        const handlerId = Date.now() + Math.random();
        const mouseUpHandler = () => {
          document.removeEventListener('mouseup', mouseUpHandler);
          document.removeEventListener('mousemove', mouseMoveHandler);
          this.mouseHandlers.delete(handlerId);
        };
        const mouseMoveHandler = () => {
          // Clear any selection that might have occurred
          window.getSelection()?.removeAllRanges();
        };
        document.addEventListener('mouseup', mouseUpHandler);
        document.addEventListener('mousemove', mouseMoveHandler);
        this.mouseHandlers.set(handlerId, { up: mouseUpHandler, move: mouseMoveHandler });
      }
    };

    // Prevent selection via keyboard
    const keyDownHandler = (e: KeyboardEvent) => {
      if (this.matchesSelector(e.target)) {
        // Block Shift+Arrow keys for text selection
        if (e.shiftKey && (
          e.key === 'ArrowLeft' || 
          e.key === 'ArrowRight' || 
          e.key === 'ArrowUp' || 
          e.key === 'ArrowDown' ||
          e.key === 'Home' ||
          e.key === 'End'
        )) {
          e.preventDefault();
          this.emit('selectionBlocked', { event: e, type: 'keyboard' });
          this.handleBlock(e, 'selectionBlocked');
        }
      }
    };

    // Prevent copy via context menu or shortcuts
    const copyHandler = (e: ClipboardEvent) => {
      if (this.matchesSelector(e.target)) {
        e.preventDefault();
        e.clipboardData?.setData('text/plain', '');
        this.emit('selectionBlocked', { event: e, type: 'copy' });
      }
    };

    this.addEventListener(document, 'selectstart', selectStartHandler as (e: Event) => void, true);
    this.addEventListener(document, 'mousedown', mouseDownHandler as (e: Event) => void, true);
    this.addEventListener(document, 'keydown', keyDownHandler as (e: Event) => void, true);
    this.addEventListener(document, 'copy', copyHandler as (e: Event) => void, true);
  }

  private applyCSSProtection(): void {
    // Only apply CSS if selector is explicitly provided
    if (!this.options.selector) return;
    const selector = this.options.selector;
    const styleId = 'text-selection-protection-style';

    // Remove existing style if any
    const existing = document.getElementById(styleId);
    if (existing) {
      existing.remove();
    }

    const style = document.createElement('style');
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

  cleanup(): void {
    // Call base cleanup first
    super.cleanup();

    // Clean up mouse handlers
    this.mouseHandlers.forEach(({ up, move }) => {
      try {
        document.removeEventListener('mouseup', up);
        document.removeEventListener('mousemove', move);
      } catch (e) {
        console.warn('Error removing mouse handler:', e);
      }
    });
    this.mouseHandlers.clear();

    if (this.styleElement) {
      this.styleElement.remove();
      this.styleElement = null;
    }
  }
}

