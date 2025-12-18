import { BaseModule, ModuleOptions } from '../core/BaseModule';
import { ScreenshotOptions } from '../types/index';

export class ScreenshotProtection extends BaseModule {
  private warningOverlay: HTMLElement | null = null;
  private focusListeners: { blur: () => void, focus: () => void } | null = null;

  constructor(options: ScreenshotOptions = {}) {
    super(options);
  }

  init(): void {
    const options = this.options as ScreenshotOptions;

    // Note: Screenshot detection has limited effectiveness in browsers
    // This is a best-effort implementation

    // Method 1: Detect common screenshot tools via window focus
    this.detectViaFocus();

    // Method 2: Show warning overlay periodically (if enabled)
    if (options.showWarning) {
      this.showWarningPeriodically();
    }

    // Method 3: Watermark content (if enabled)
    if (options.watermark) {
      this.applyWatermark();
    }
  }

  private detectViaFocus(): void {
    let lastFocusTime = Date.now();

    const blurHandler = () => {
      lastFocusTime = Date.now();
    };

    const focusHandler = () => {
      const timeDiff = Date.now() - lastFocusTime;
      // If window was blurred for a very short time, might be screenshot tool
      // Improved threshold to reduce false positives
      if (timeDiff > 0 && timeDiff < 50) {
        this.handleScreenshotDetected();
      }
    };

    window.addEventListener('blur', blurHandler);
    window.addEventListener('focus', focusHandler);
    this.focusListeners = { blur: blurHandler, focus: focusHandler };
  }

  private showWarningPeriodically(): void {
    this.addInterval(() => {
      // Randomly show warning to deter screenshots
      if (Math.random() < 0.1) { // 10% chance
        this.showWarning();
        setTimeout(() => this.hideWarning(), 2000);
      }
    }, 5000);
  }

  private showWarning(): void {
    if (this.warningOverlay) return;

    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
      font-size: 24px;
      font-weight: bold;
    `;
    overlay.textContent = 'Screenshot detected!';
    document.body.appendChild(overlay);
    this.warningOverlay = overlay;
  }

  private hideWarning(): void {
    if (this.warningOverlay) {
      this.warningOverlay.remove();
      this.warningOverlay = null;
    }
  }

  private applyWatermark(): void {
    const style = document.createElement('style');
    style.id = 'screenshot-watermark';
    style.textContent = `
      body::before {
        content: 'Protected Content';
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-45deg);
        font-size: 48px;
        color: rgba(255, 0, 0, 0.3);
        pointer-events: none;
        z-index: 99998;
        white-space: nowrap;
      }
    `;
    document.head.appendChild(style);
  }

  private handleScreenshotDetected(): void {
    this.emit('screenshotDetected', { 
      timestamp: Date.now(),
      warning: 'Screenshot detection has limited effectiveness in browsers'
    });

    const options = this.options as ScreenshotOptions;
    if (options.showWarning) {
      this.showWarning();
      setTimeout(() => this.hideWarning(), 3000);
    }
  }

  cleanup(): void {
    // Clear all intervals (using base class method)
    super.cleanup();

    // Remove focus listeners
    if (this.focusListeners) {
      window.removeEventListener('blur', this.focusListeners.blur);
      window.removeEventListener('focus', this.focusListeners.focus);
      this.focusListeners = null;
    }

    this.hideWarning();
    const style = document.getElementById('screenshot-watermark');
    if (style) {
      style.remove();
    }
  }
}

