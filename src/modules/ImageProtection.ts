import { BaseModule, ModuleOptions } from '../core/BaseModule';
import { ImageProtectionOptions } from '../types/index';

export class ImageProtection extends BaseModule {
  private overlayElements: Map<HTMLImageElement, HTMLElement> = new Map();
  private watermarkStyle: HTMLStyleElement | null = null;

  constructor(options: ImageProtectionOptions = {}) {
    super(options);
  }

  init(): void {
    const options = this.options as ImageProtectionOptions;

    // Disable right-click on images (works with RightClickProtection)
    // Disable drag on images (works with DragDropProtection)
    
    // Add overlay protection
    this.addOverlayProtection();

    // Add watermark if enabled
    if (options.watermark) {
      this.addWatermark();
    }

    // Monitor for new images
    this.observeNewImages();
  }

  private addOverlayProtection(): void {
    const images = document.querySelectorAll<HTMLImageElement>(
      this.options.selector || 'img'
    );

    images.forEach(img => {
      if (this.matchesSelector(img)) {
        this.addOverlayToImage(img);
      }
    });
  }

  private addOverlayToImage(img: HTMLImageElement): void {
    // Make image non-draggable
    img.draggable = false;

    // Add transparent overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: transparent;
      pointer-events: none;
      z-index: 1;
    `;

    // Wrap image in container
    const wrapper = document.createElement('div');
    wrapper.style.cssText = `
      position: relative;
      display: inline-block;
    `;

    const parent = img.parentNode;
    if (parent) {
      parent.insertBefore(wrapper, img);
      wrapper.appendChild(img);
      wrapper.appendChild(overlay);
      this.overlayElements.set(img, overlay);
    }
  }

  /**
   * Sanitize CSS content to prevent XSS
   */
  private sanitizeCSS(str: string): string {
    return str
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\A ')
      .replace(/\r/g, '')
      .replace(/\0/g, '');
  }

  private addWatermark(): void {
    const options = this.options as ImageProtectionOptions;
    const watermarkText = typeof options.watermarkText === 'function' 
      ? options.watermarkText() 
      : (options.watermarkText || `${window.location.hostname} - ${new Date().toISOString()}`);

    // Sanitize watermark text to prevent XSS
    const sanitized = this.sanitizeCSS(String(watermarkText));

    const style = document.createElement('style');
    style.id = 'image-watermark-style';
    style.textContent = `
      ${this.options.selector || 'img'}::after {
        content: '${sanitized}';
        position: absolute;
        bottom: 10px;
        right: 10px;
        background: rgba(0, 0, 0, 0.7);
        color: white;
        padding: 4px 8px;
        font-size: 12px;
        border-radius: 4px;
        pointer-events: none;
        z-index: 2;
      }
    `;
    document.head.appendChild(style);
    this.watermarkStyle = style;
  }

  private observeNewImages(): void {
    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === 1) {
            const element = node as HTMLElement;
            if (element.tagName === 'IMG') {
              const img = element as HTMLImageElement;
              if (this.matchesSelector(img)) {
                this.addOverlayToImage(img);
              }
            }
            // Also check for images within added nodes
            const images = element.querySelectorAll<HTMLImageElement>('img');
            images.forEach(img => {
              if (this.matchesSelector(img) && !this.overlayElements.has(img)) {
                this.addOverlayToImage(img);
              }
            });
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    (this as any).observer = observer;
  }

  cleanup(): void {
    this.overlayElements.forEach((overlay, img) => {
      overlay.remove();
      img.draggable = true;
    });
    this.overlayElements.clear();

    if (this.watermarkStyle) {
      this.watermarkStyle.remove();
      this.watermarkStyle = null;
    }

    if ((this as any).observer) {
      (this as any).observer.disconnect();
    }
  }
}

