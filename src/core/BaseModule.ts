import { EventEmitter } from './EventEmitter';

export interface ModuleOptions {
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

export abstract class BaseModule extends EventEmitter {
  protected enabled: boolean = false;
  protected options: ModuleOptions;
  protected handlers: Map<string, HandlerInfo> = new Map();
  protected intervals: Set<number> = new Set();

  constructor(options: ModuleOptions = {}) {
    super();
    this.options = {
      enabled: false,
      ...options
    };
  }

  /**
   * Initialize the module
   */
  abstract init(): void;

  /**
   * Enable the module
   */
  enable(): void {
    if (this.enabled) return;
    this.enabled = true;
    this.init();
    this.emit('enabled');
  }

  /**
   * Disable the module
   */
  disable(): void {
    if (!this.enabled) return;
    this.enabled = false;
    this.cleanup();
    this.emit('disabled');
  }

  /**
   * Validate CSS selector for security
   */
  protected validateSelector(selector: string): boolean {
    if (!selector || typeof selector !== 'string') return false;
    // Basic validation - check for dangerous patterns
    const dangerous = /[<>'"`]/;
    return !dangerous.test(selector);
  }

  /**
   * Check if target matches selector
   */
  protected matchesSelector(target: EventTarget | null): boolean {
    if (!this.options.selector || !target) return true;
    
    if (!this.validateSelector(this.options.selector)) {
      console.warn('Invalid selector:', this.options.selector);
      return false;
    }
    
    const element = target as HTMLElement;
    if (!element.closest) return false;
    
    try {
      return !!element.closest(this.options.selector);
    } catch (e) {
      console.warn('Selector error:', e);
      return false;
    }
  }

  /**
   * Handle blocked event
   */
  protected handleBlock(event: Event, eventName: string): void {
    event.preventDefault();
    event.stopPropagation();
    
    this.emit(eventName, { event, target: event.target });
    
    if (this.options.onBlock) {
      this.options.onBlock(event);
    }
  }

  /**
   * Add event listener with tracking
   */
  protected addEventListener(
    element: Document | Window | HTMLElement,
    event: string,
    handler: (e: Event) => void,
    options?: boolean | AddEventListenerOptions
  ): string {
    element.addEventListener(event, handler, options);
    const key = `${event}-${Date.now()}-${Math.random()}`;
    this.handlers.set(key, { element, event, handler, options });
    return key;
  }

  /**
   * Add interval with tracking
   */
  protected addInterval(callback: () => void, delay: number): number {
    const id = window.setInterval(callback, delay);
    this.intervals.add(id);
    return id;
  }

  /**
   * Remove all event listeners
   */
  protected cleanup(): void {
    // Remove all event listeners
    this.handlers.forEach(({ element, event, handler, options }) => {
      try {
        element.removeEventListener(event, handler, options);
      } catch (e) {
        console.warn('Error removing event listener:', e);
      }
    });
    this.handlers.clear();

    // Clear all intervals
    this.intervals.forEach(id => {
      try {
        clearInterval(id);
      } catch (e) {
        console.warn('Error clearing interval:', e);
      }
    });
    this.intervals.clear();
  }

  /**
   * Destroy the module
   */
  destroy(): void {
    this.disable();
    this.removeAllListeners();
    this.handlers.clear();
  }

  /**
   * Check if module is enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }
}

