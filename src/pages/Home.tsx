import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Mic, ArrowRight, Loader2 } from 'lucide-react';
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
    <div className="flex-1 relative">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="text-lg font-medium">Setting up your workspace…</p>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <div className="h-full flex flex-col">
        {/* Hero Section */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-4xl mx-auto">
            {/* Headline */}
            <div className="text-center space-y-6 mb-12">
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
                What can I help you build?
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Transform your product ideas into comprehensive PRDs with AI-powered insights
              </p>
            </div>

            {/* Central Chat Container */}
            <div className="max-w-4xl mx-auto">
              <div className="glass rounded-2xl border border-border/20 p-8 backdrop-blur-sm">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Chat Input */}
                  <div className={cn(
                    "glass rounded-xl p-1 transition-all duration-300 group",
                    "hover:shadow-glass hover:scale-[1.01] ambient-spotlight",
                    "border border-border/50 hover:border-primary/30"
                  )}>
                    <div className="flex items-center gap-3 px-4 py-4">
                      {/* Left Icon */}
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-lg bg-muted/50 hover:bg-muted shrink-0"
                        disabled
                      >
                        <Plus className="h-4 w-4" />
                      </Button>

                      {/* Input */}
                      <Input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask v0 to build..."
                        className="flex-1 border-0 bg-transparent text-lg placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:ring-offset-0"
                        disabled={isLoading}
                      />

                      {/* Right Icons */}
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 rounded-lg bg-muted/50 hover:bg-muted"
                          disabled
                        >
                          <Mic className="h-4 w-4" />
                        </Button>

                        <Button
                          type="submit"
                          size="icon"
                          disabled={!input.trim() || isLoading}
                          className={cn(
                            "h-10 w-10 rounded-lg bg-primary hover:bg-primary/90",
                            "disabled:opacity-50 disabled:cursor-not-allowed",
                            "transition-all duration-200 hover:scale-105 pressable"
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

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3 justify-center">
                    <Button variant="outline" size="sm" disabled className="rounded-lg">
                      <Plus className="h-4 w-4 mr-2" />
                      Clone a Screenshot
                    </Button>
                    <Button variant="outline" size="sm" disabled className="rounded-lg">
                      <Plus className="h-4 w-4 mr-2" />
                      Import from Figma
                    </Button>
                    <Button variant="outline" size="sm" disabled className="rounded-lg">
                      <Plus className="h-4 w-4 mr-2" />
                      Upload a Project
                    </Button>
                    <Button variant="outline" size="sm" disabled className="rounded-lg">
                      <Plus className="h-4 w-4 mr-2" />
                      Landing Page
                    </Button>
                  </div>
                </form>
              </div>

              {/* Subtle hint */}
              <p className="text-sm text-muted-foreground/60 mt-6 text-center">
                Describe your product idea and let AI create a comprehensive PRD
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}