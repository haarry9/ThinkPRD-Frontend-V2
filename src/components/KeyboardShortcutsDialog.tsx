import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Keyboard, Search, X } from 'lucide-react';
import { keyboardShortcutsService, ShortcutGroup, CommonShortcuts } from '@/services/keyboardShortcutsService';

interface KeyboardShortcutsDialogProps {
  trigger?: React.ReactNode;
}

export function KeyboardShortcutsDialog({ trigger }: KeyboardShortcutsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const allShortcuts = keyboardShortcutsService.getAllShortcuts();
  const groupedShortcuts = keyboardShortcutsService.getGroupedShortcuts();

  // Filter shortcuts based on search query
  const filteredShortcuts = allShortcuts.filter(shortcut =>
    shortcut.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    shortcut.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    shortcut.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group filtered shortcuts by category
  const filteredGroupedShortcuts = filteredShortcuts.reduce((groups, shortcut) => {
    if (!groups.has(shortcut.category)) {
      groups.set(shortcut.category, []);
    }
    groups.get(shortcut.category)!.push(shortcut);
    return groups;
  }, new Map<string, typeof allShortcuts>());

  const formatShortcutKey = (shortcut: typeof allShortcuts[0]): string => {
    const modifiers = [];
    if (shortcut.ctrl) modifiers.push('Ctrl');
    if (shortcut.shift) modifiers.push('Shift');
    if (shortcut.alt) modifiers.push('Alt');
    if (shortcut.meta) modifiers.push('⌘');
    
    return [...modifiers, shortcut.key].join(' + ');
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'navigation':
        return '🧭';
      case 'editing':
        return '✏️';
      case 'actions':
        return '⚡';
      case 'system':
        return '⚙️';
      default:
        return '🔧';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'navigation':
        return 'bg-blue-100 text-blue-800';
      case 'editing':
        return 'bg-green-100 text-green-800';
      case 'actions':
        return 'bg-purple-100 text-purple-800';
      case 'system':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const renderShortcutsList = (shortcuts: typeof allShortcuts) => {
    if (shortcuts.length === 0) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No shortcuts found matching "{searchQuery}"</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {Array.from(filteredGroupedShortcuts.entries()).map(([category, categoryShortcuts]) => (
          <div key={category} className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">{getCategoryIcon(category)}</span>
              <h3 className="font-semibold capitalize">{category}</h3>
              <Badge variant="outline" className={getCategoryColor(category)}>
                {categoryShortcuts.length}
              </Badge>
            </div>
            
            <div className="grid gap-2">
              {categoryShortcuts.map((shortcut, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      {shortcut.ctrl && <Badge variant="secondary" className="text-xs">Ctrl</Badge>}
                      {shortcut.shift && <Badge variant="secondary" className="text-xs">Shift</Badge>}
                      {shortcut.alt && <Badge variant="secondary" className="text-xs">Alt</Badge>}
                      {shortcut.meta && <Badge variant="secondary" className="text-xs">⌘</Badge>}
                      <Badge variant="outline" className="text-xs font-mono">
                        {shortcut.key}
                      </Badge>
                    </div>
                    <span className="text-sm">{shortcut.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderTabContent = (tabValue: string) => {
    if (tabValue === 'all') {
      return renderShortcutsList(allShortcuts);
    }

    const categoryShortcuts = allShortcuts.filter(s => s.category === tabValue);
    return renderShortcutsList(categoryShortcuts);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Keyboard className="h-4 w-4 mr-2" />
            Shortcuts
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Keyboard Shortcuts
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search shortcuts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                onClick={() => setSearchQuery('')}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="navigation">Navigation</TabsTrigger>
              <TabsTrigger value="editing">Editing</TabsTrigger>
              <TabsTrigger value="actions">Actions</TabsTrigger>
              <TabsTrigger value="system">System</TabsTrigger>
            </TabsList>

            <div className="mt-4 max-h-[60vh] overflow-y-auto">
              <TabsContent value={activeTab} className="mt-0">
                {renderTabContent(activeTab)}
              </TabsContent>
            </div>
          </Tabs>

          {/* Quick Reference */}
          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Quick Reference</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs font-mono">?</Badge>
                <span>Show this help</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs font-mono">Esc</Badge>
                <span>Close dialogs</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs font-mono">Ctrl+S</Badge>
                <span>Save</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs font-mono">Ctrl+E</Badge>
                <span>Export</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
