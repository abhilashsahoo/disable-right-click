import { BaseModule, ModuleOptions } from '../core/BaseModule';
import { FrameBustingOptions } from '../types/index';

export class FrameBustingProtection extends BaseModule {
  private originalCreateElement: typeof document.createElement | null = null;

  constructor(options: FrameBustingOptions = {}) {
    super(options);
  }

  init(): void {
    const options = this.options as FrameBustingOptions;

    // Check if we're in an iframe
    if (window.self !== window.top) {
      this.handleIframeDetected(options);
      return;
    }

    // Prevent future iframe embedding
    this.preventIframeEmbedding();

    // Monitor for iframe attempts
    this.monitorIframeAttempts();
  }

  private handleIframeDetected(options: FrameBustingOptions): void {
    this.emit('iframeDetected', { timestamp: Date.now() });

    // Check if same origin is allowed
    if (options.allowSameOrigin) {
      try {
        if (window.top?.location.hostname === window.location.hostname) {
          return; // Same origin, allow
        }
      } catch (e) {
        // Cross-origin, block
      }
    }

    this.emit('frameBusted', { timestamp: Date.now() });

    if (options.redirect) {
      window.top!.location.href = options.redirect;
    } else {
      // Break out of iframe
      window.top!.location.href = window.location.href;
    }
  }

  private preventIframeEmbedding(): void {
    // Add X-Frame-Options via meta tag (if not already set by server)
    let meta = document.querySelector('meta[http-equiv="X-Frame-Options"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('http-equiv', 'X-Frame-Options');
      meta.setAttribute('content', 'DENY');
      document.head.appendChild(meta);
    }

    // JavaScript frame busting
    if (window.top !== window.self) {
      window.top!.location.href = window.self.location.href;
    }
  }

  private monitorIframeAttempts(): void {
    // Monitor for attempts to create iframes
    this.originalCreateElement = document.createElement.bind(document);
    const self = this;
    document.createElement = function(tagName: string) {
      const element = self.originalCreateElement!(tagName);
      if (tagName.toLowerCase() === 'iframe') {
        // Log iframe creation attempt
        console.warn('Iframe creation detected');
      }
      return element;
    };
  }

  cleanup(): void {
    // Restore original createElement if modified
    if (this.originalCreateElement) {
      document.createElement = this.originalCreateElement;
      this.originalCreateElement = null;
    }
  }
}

