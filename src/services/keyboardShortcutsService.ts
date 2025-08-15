export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  description: string;
  action: () => void;
  category: 'navigation' | 'editing' | 'actions' | 'system';
}

export interface ShortcutGroup {
  category: string;
  shortcuts: KeyboardShortcut[];
}

export class KeyboardShortcutsService {
  private shortcuts = new Map<string, KeyboardShortcut>();
  private isEnabled = true;
  private globalShortcuts = new Map<string, KeyboardShortcut>();

  constructor() {
    this.setupGlobalShortcuts();
    this.bindEvents();
  }

  /**
   * Register a keyboard shortcut
   */
  registerShortcut(shortcut: KeyboardShortcut): void {
    const key = this.generateShortcutKey(shortcut);
    this.shortcuts.set(key, shortcut);
  }

  /**
   * Register a global shortcut (works everywhere)
   */
  registerGlobalShortcut(shortcut: KeyboardShortcut): void {
    const key = this.generateShortcutKey(shortcut);
    this.globalShortcuts.set(key, shortcut);
  }

  /**
   * Unregister a keyboard shortcut
   */
  unregisterShortcut(shortcut: KeyboardShortcut): void {
    const key = this.generateShortcutKey(shortcut);
    this.shortcuts.delete(key);
  }

  /**
   * Unregister a global shortcut
   */
  unregisterGlobalShortcut(shortcut: KeyboardShortcut): void {
    const key = this.generateShortcutKey(shortcut);
    this.globalShortcuts.delete(key);
  }

  /**
   * Generate unique key for shortcut
   */
  private generateShortcutKey(shortcut: KeyboardShortcut): string {
    const modifiers = [];
    if (shortcut.ctrl) modifiers.push('Ctrl');
    if (shortcut.shift) modifiers.push('Shift');
    if (shortcut.alt) modifiers.push('Alt');
    if (shortcut.meta) modifiers.push('Meta');
    
    return `${modifiers.join('+')}+${shortcut.key}`.toLowerCase();
  }

  /**
   * Setup default global shortcuts
   */
  private setupGlobalShortcuts(): void {
    // Help shortcut
    this.registerGlobalShortcut({
      key: '?',
      description: 'Show keyboard shortcuts help',
      category: 'system',
      action: () => this.showHelp()
    });

    // Escape to close modals/dialogs
    this.registerGlobalShortcut({
      key: 'Escape',
      description: 'Close modal or dialog',
      category: 'system',
      action: () => this.handleEscape()
    });
  }

  /**
   * Bind keyboard events
   */
  private bindEvents(): void {
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
  }

  /**
   * Handle keydown events
   */
  private handleKeyDown(event: KeyboardEvent): void {
    if (!this.isEnabled) return;

    // Don't trigger shortcuts when typing in input fields
    if (this.isInputElement(event.target as HTMLElement)) return;

    const shortcut = this.findMatchingShortcut(event);
    if (shortcut) {
      event.preventDefault();
      event.stopPropagation();
      
      try {
        shortcut.action();
      } catch (error) {
        console.error('Error executing shortcut:', error);
      }
    }
  }

  /**
   * Check if target is an input element
   */
  private isInputElement(element: HTMLElement): boolean {
    if (!element) return false;
    
    const inputTags = ['INPUT', 'TEXTAREA', 'SELECT'];
    const contentEditable = element.getAttribute('contenteditable') === 'true';
    
    return inputTags.includes(element.tagName) || contentEditable;
  }

  /**
   * Find matching shortcut for key event
   */
  private findMatchingShortcut(event: KeyboardEvent): KeyboardShortcut | null {
    const key = event.key.toLowerCase();
    const ctrl = event.ctrlKey;
    const shift = event.shiftKey;
    const alt = event.altKey;
    const meta = event.metaKey;

    // Check global shortcuts first
    for (const shortcut of this.globalShortcuts.values()) {
      if (this.matchesShortcut(shortcut, { key, ctrl, shift, alt, meta })) {
        return shortcut;
      }
    }

    // Check regular shortcuts
    for (const shortcut of this.shortcuts.values()) {
      if (this.matchesShortcut(shortcut, { key, ctrl, shift, alt, meta })) {
        return shortcut;
      }
    }

    return null;
  }

  /**
   * Check if event matches shortcut
   */
  private matchesShortcut(
    shortcut: KeyboardShortcut, 
    event: { key: string; ctrl: boolean; shift: boolean; alt: boolean; meta: boolean }
  ): boolean {
    return (
      shortcut.key.toLowerCase() === event.key &&
      !!shortcut.ctrl === event.ctrl &&
      !!shortcut.shift === event.shift &&
      !!shortcut.alt === event.alt &&
      !!shortcut.meta === event.meta
    );
  }

  /**
   * Show keyboard shortcuts help
   */
  private showHelp(): void {
    // This would typically show a modal with all available shortcuts
    console.log('Keyboard shortcuts help:');
    
    const groupedShortcuts = this.getGroupedShortcuts();
    for (const group of groupedShortcuts) {
      console.log(`\n${group.category.toUpperCase()}:`);
      for (const shortcut of group.shortcuts) {
        const key = this.generateShortcutKey(shortcut);
        console.log(`  ${key}: ${shortcut.description}`);
      }
    }
  }

  /**
   * Handle escape key
   */
  private handleEscape(): void {
    // Close any open modals or dialogs
    const modals = document.querySelectorAll('[data-modal="true"]');
    if (modals.length > 0) {
      // Find the topmost modal and close it
      const topModal = modals[modals.length - 1] as HTMLElement;
      const closeButton = topModal.querySelector('[data-close="true"]') as HTMLElement;
      if (closeButton) {
        closeButton.click();
      }
    }
  }

  /**
   * Get shortcuts grouped by category
   */
  getGroupedShortcuts(): ShortcutGroup[] {
    const groups = new Map<string, KeyboardShortcut[]>();
    
    // Group regular shortcuts
    for (const shortcut of this.shortcuts.values()) {
      if (!groups.has(shortcut.category)) {
        groups.set(shortcut.category, []);
      }
      groups.get(shortcut.category)!.push(shortcut);
    }

    // Group global shortcuts
    for (const shortcut of this.globalShortcuts.values()) {
      if (!groups.has(shortcut.category)) {
        groups.set(shortcut.category, []);
      }
      groups.get(shortcut.category)!.push(shortcut);
    }

    return Array.from(groups.entries()).map(([category, shortcuts]) => ({
      category,
      shortcuts
    }));
  }

  /**
   * Enable/disable shortcuts
   */
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Check if shortcuts are enabled
   */
  isShortcutsEnabled(): boolean {
    return this.isEnabled;
  }

  /**
   * Get all registered shortcuts
   */
  getAllShortcuts(): KeyboardShortcut[] {
    return [...this.shortcuts.values(), ...this.globalShortcuts.values()];
  }

  /**
   * Clear all shortcuts
   */
  clearShortcuts(): void {
    this.shortcuts.clear();
    this.globalShortcuts.clear();
    this.setupGlobalShortcuts(); // Restore default global shortcuts
  }

  /**
   * Cleanup service
   */
  cleanup(): void {
    document.removeEventListener('keydown', this.handleKeyDown.bind(this));
    this.shortcuts.clear();
    this.globalShortcuts.clear();
  }
}

// Export singleton instance
export const keyboardShortcutsService = new KeyboardShortcutsService();

// Predefined shortcut sets for common actions
export const CommonShortcuts = {
  // Navigation shortcuts
  NAVIGATION: {
    HOME: { key: 'h', ctrl: true, description: 'Go to home', category: 'navigation' as const },
    PROJECTS: { key: 'p', ctrl: true, description: 'Go to projects', category: 'navigation' as const },
    WORKSPACE: { key: 'w', ctrl: true, description: 'Go to workspace', category: 'navigation' as const },
    BACK: { key: 'ArrowLeft', alt: true, description: 'Go back', category: 'navigation' as const },
    FORWARD: { key: 'ArrowRight', alt: true, description: 'Go forward', category: 'navigation' as const }
  },

  // Editing shortcuts
  EDITING: {
    SAVE: { key: 's', ctrl: true, description: 'Save changes', category: 'editing' as const },
    UNDO: { key: 'z', ctrl: true, description: 'Undo', category: 'editing' as const },
    REDO: { key: 'y', ctrl: true, description: 'Redo', category: 'editing' as const },
    FIND: { key: 'f', ctrl: true, description: 'Find in document', category: 'editing' as const },
    REPLACE: { key: 'h', ctrl: true, description: 'Find and replace', category: 'editing' as const }
  },

  // Action shortcuts
  ACTIONS: {
    EXPORT: { key: 'e', ctrl: true, description: 'Export PRD', category: 'actions' as const },
    REFINE: { key: 'r', ctrl: true, description: 'Refine PRD', category: 'actions' as const },
    NEW_SESSION: { key: 'n', ctrl: true, description: 'New session', category: 'actions' as const },
    SEARCH: { key: 'k', ctrl: true, description: 'Search projects', category: 'actions' as const }
  }
};
