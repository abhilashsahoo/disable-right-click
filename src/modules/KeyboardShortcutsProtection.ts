import { BaseModule, ModuleOptions } from '../core/BaseModule';
import { KeyboardShortcutsOptions } from '../types/index';

interface Shortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  code?: string;
}

export class KeyboardShortcutsProtection extends BaseModule {
  private handler: (e: KeyboardEvent) => void;
  private blockedShortcuts: Set<string> = new Set();
  private whitelistMode: boolean = false;
  private allowedShortcuts: Set<string> = new Set();

  constructor(options: KeyboardShortcutsOptions = {}) {
    super(options);
    this.handler = this.handleKeyDown.bind(this);
    this.parseShortcuts(options);
  }

  private parseShortcuts(options: KeyboardShortcutsOptions): void {
    this.whitelistMode = options.whitelist || false;

    if (options.shortcuts) {
      options.shortcuts.forEach((shortcut: string) => {
        const parsed = this.parseShortcutString(shortcut);
        if (parsed) {
          this.blockedShortcuts.add(this.getShortcutKey(parsed));
        }
      });
    } else {
      // Default shortcuts to block
      const defaultShortcuts = [
        'Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+A',
        'Ctrl+S', 'Ctrl+P', 'Ctrl+Shift+S',
        'Ctrl+U', 'Ctrl+Shift+U',
        'F12', 'Ctrl+Shift+I', 'Ctrl+Shift+J', 'Ctrl+Shift+C',
        'Ctrl+N', 'Ctrl+T', 'Ctrl+W',
        'Ctrl+F', 'Ctrl+H',
        'Ctrl+D',
        'F5', 'Ctrl+R', 'Ctrl+Shift+R',
        'Ctrl+Plus', 'Ctrl+Minus', 'Ctrl+0',
        'F11'
      ];
      defaultShortcuts.forEach(shortcut => {
        const parsed = this.parseShortcutString(shortcut);
        if (parsed) {
          this.blockedShortcuts.add(this.getShortcutKey(parsed));
        }
      });
    }

    if (options.allowList) {
      options.allowList.forEach((shortcut: string) => {
        const parsed = this.parseShortcutString(shortcut);
        if (parsed) {
          this.allowedShortcuts.add(this.getShortcutKey(parsed));
        }
      });
    }
  }

  private parseShortcutString(shortcut: string): Shortcut | null {
    const parts = shortcut.split('+').map(s => s.trim());
    const result: Shortcut = { key: '' };

    for (const part of parts) {
      const lower = part.toLowerCase();
      if (lower === 'ctrl' || lower === 'control') {
        result.ctrl = true;
      } else if (lower === 'shift') {
        result.shift = true;
      } else if (lower === 'alt') {
        result.alt = true;
      } else if (lower === 'meta' || lower === 'cmd') {
        result.meta = true;
      } else if (lower === 'plus' || lower === '+') {
        result.key = '=';
        result.code = 'Equal';
      } else if (lower === 'minus' || lower === '-') {
        result.key = '-';
        result.code = 'Minus';
      } else {
        result.key = part;
        if (part.length === 1) {
          result.code = `Key${part.toUpperCase()}`;
        } else if (part.startsWith('F')) {
          result.code = part;
        }
      }
    }

    return result.key ? result : null;
  }

  private getShortcutKey(shortcut: Shortcut): string {
    const parts: string[] = [];
    if (shortcut.ctrl) parts.push('Ctrl');
    if (shortcut.shift) parts.push('Shift');
    if (shortcut.alt) parts.push('Alt');
    if (shortcut.meta) parts.push('Meta');
    parts.push(shortcut.key || shortcut.code || '');
    return parts.join('+');
  }

  init(): void {
    document.addEventListener('keydown', this.handler, true);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (!this.matchesSelector(e.target)) {
      return;
    }

    const shortcut: Shortcut = {
      key: e.key,
      ctrl: e.ctrlKey,
      shift: e.shiftKey,
      alt: e.altKey,
      meta: e.metaKey,
      code: e.code
    };

    const shortcutKey = this.getShortcutKey(shortcut);

    // Check if in whitelist mode
    if (this.whitelistMode) {
      if (!this.allowedShortcuts.has(shortcutKey)) {
        this.blockShortcut(e, shortcutKey);
        return;
      }
    } else {
      // Check if explicitly allowed
      if (this.allowedShortcuts.has(shortcutKey)) {
        return;
      }

      // Check if should be blocked
      if (this.blockedShortcuts.has(shortcutKey)) {
        this.blockShortcut(e, shortcutKey);
        return;
      }
    }
  }

  private blockShortcut(e: KeyboardEvent, shortcutKey: string): void {
    // Don't block if user is typing in input fields (unless it's a dangerous shortcut)
    const target = e.target as HTMLElement;
    const isInput = target.tagName === 'INPUT' || 
                    target.tagName === 'TEXTAREA' || 
                    target.isContentEditable;
    
    const dangerousShortcuts = ['F12', 'Ctrl+Shift+I', 'Ctrl+Shift+J', 'Ctrl+U'];
    if (isInput && !dangerousShortcuts.some(s => shortcutKey.includes(s))) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    this.emit('shortcutBlocked', { event: e, shortcut: shortcutKey });
    this.handleBlock(e, 'shortcutBlocked');
  }

  cleanup(): void {
    document.removeEventListener('keydown', this.handler, true);
  }
}

