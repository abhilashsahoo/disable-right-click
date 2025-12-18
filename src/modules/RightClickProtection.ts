import { BaseModule, ModuleOptions } from '../core/BaseModule';
import { RightClickOptions } from '../types/index';

export class RightClickProtection extends BaseModule {
  private handler: (e: MouseEvent) => void;
  private customMenuElement: HTMLElement | null = null;
  private hideMenuListener: ((e: MouseEvent) => void) | null = null;

  constructor(options: RightClickOptions = {}) {
    super(options);
    this.handler = this.handleRightClick.bind(this);
  }

  init(): void {
    document.addEventListener('contextmenu', this.handler, true);
  }

  private handleRightClick(e: MouseEvent): void {
    if (!this.matchesSelector(e.target)) {
      return;
    }

    const options = this.options as RightClickOptions;

    if (options.customMenu) {
      e.preventDefault();
      this.showCustomMenu(e);
      this.emit('blocked', { event: e, type: 'customMenu' });
    } else {
      e.preventDefault();
      e.stopPropagation();
      this.handleBlock(e, 'blocked');
    }
  }

  private showCustomMenu(e: MouseEvent): void {
    // Remove existing custom menu if any
    this.hideCustomMenu();

    const options = this.options as RightClickOptions;
    if (!options.customMenuItems || options.customMenuItems.length === 0) {
      return;
    }

    // Create custom menu
    const menu = document.createElement('div');
    menu.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      background: white;
      border: 1px solid #ccc;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      z-index: 10000;
      padding: 4px 0;
      min-width: 150px;
    `;

    options.customMenuItems.forEach(item => {
      const menuItem = document.createElement('div');
      menuItem.textContent = item.label;
      menuItem.style.cssText = `
        padding: 8px 16px;
        cursor: pointer;
        font-size: 14px;
      `;
      menuItem.addEventListener('mouseenter', () => {
        menuItem.style.background = '#f0f0f0';
      });
      menuItem.addEventListener('mouseleave', () => {
        menuItem.style.background = 'white';
      });
      menuItem.addEventListener('click', () => {
        item.action();
        this.hideCustomMenu();
      });
      menu.appendChild(menuItem);
    });

    document.body.appendChild(menu);
    this.customMenuElement = menu;

    // Hide menu on click outside
    const hideMenu = (e: MouseEvent) => {
      if (!menu.contains(e.target as Node)) {
        this.hideCustomMenu();
      }
    };
    this.hideMenuListener = hideMenu;
    setTimeout(() => {
      document.addEventListener('click', hideMenu);
    }, 0);
  }

  private hideCustomMenu(): void {
    if (this.customMenuElement) {
      this.customMenuElement.remove();
      this.customMenuElement = null;
    }
    if (this.hideMenuListener) {
      document.removeEventListener('click', this.hideMenuListener);
      this.hideMenuListener = null;
    }
  }

  cleanup(): void {
    document.removeEventListener('contextmenu', this.handler, true);
    this.hideCustomMenu();
  }
}

