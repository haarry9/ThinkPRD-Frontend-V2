import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Mic, ArrowRight, Loader2 } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

export default function Home() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    setIsLoading(true);
    
    // Show loading overlay and simulate workspace setup
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Navigate to workspace with mock project ID and chat ID
    const projectId = `project_${Date.now()}`;
    const chatId = `chat_${Date.now()}`;
    navigate(`/workspace/${projectId}/${chatId}`);
    
    // Clear input and loading state
    setInput('');
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      {/* Top-left hamburger inside content to toggle sidebar */}
      <div className="absolute left-4 top-4 md:left-6 md:top-6">
        <SidebarTrigger className="h-9 w-9 rounded-lg bg-secondary/60 hover:bg-secondary text-foreground" />
      </div>
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="text-lg font-medium">Setting up your workspace…</p>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <div className="max-w-5xl mx-auto text-center space-y-8">
        {/* Headline */}
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            AI PRD Generator
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground font-medium">
            Turn Ideas into PRDs
          </p>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Transform your one-line product ideas into comprehensive Product Requirements Documents with AI-powered insights and structured thinking.
          </p>
        </div>

        {/* Central Chat Box in a card-like box */}
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="relative">
            <div className={cn(
              "glass rounded-2xl p-4 md:p-6 transition-all duration-300 group",
              "hover:shadow-glass ambient-spotlight",
              "border border-border/50"
            )}>
              <div className="flex items-center gap-3 px-2 md:px-4 py-2 md:py-3">
                {/* Left Icon */}
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 rounded-full bg-muted/50 hover:bg-muted"
                  disabled
                >
                  <Plus className="h-4 w-4" />
                </Button>

                {/* Input */}
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask anything"
                  className="flex-1 border-0 bg-transparent text-base md:text-lg placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:ring-offset-0"
                  disabled={isLoading}
                />

                {/* Right Icons */}
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 rounded-full bg-muted/50 hover:bg-muted"
                    disabled
                  >
                    <Mic className="h-4 w-4" />
                  </Button>

                  <Button
                    type="submit"
                    size="icon"
                    disabled={!input.trim() || isLoading}
                    className={cn(
                      "h-10 w-10 rounded-full bg-primary hover:bg-primary/90",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                      "transition-all duration-200 hover:scale-110 pressable"
                    )}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </form>

          {/* Subtle hint */}
          <p className="text-sm text-muted-foreground/60 mt-4 text-center">
            Describe your product idea and let AI create a comprehensive PRD
          </p>
        </div>
      </div>
    </div>
  );
}