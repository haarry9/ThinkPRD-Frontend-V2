import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Mic, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useSession } from '@/contexts/SessionContext';
import { cn } from '@/lib/utils';

export default function Home() {
  const navigate = useNavigate();
  const { createSession, state } = useSession();
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Navigate to workspace when session is created
  useEffect(() => {
    console.log('Session state changed:', { 
      currentSession: state.currentSession, 
      isCreating: state.isCreating,
      error: state.error 
    });
    
    if (state.currentSession && !state.isCreating) {
      console.log('Navigating to workspace with session:', state.currentSession);
      const projectId = state.currentSession.session_id;
      navigate(`/workspace/${projectId}`);
    }
  }, [state.currentSession, state.isCreating, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || state.isCreating) return;

    try {
      await createSession(input.trim());
      // Navigation will be handled by useEffect when session is created
    } catch (error) {
      // Error is already handled in the context
      console.error('Failed to create session:', error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 relative">
      {/* Top-left hamburger inside content to toggle sidebar */}
      <div className="absolute left-4 top-4 md:left-6 md:top-6 z-20">
        <SidebarTrigger className="h-10 w-10 rounded-lg bg-secondary/70 hover:bg-secondary text-foreground shadow-lg hover:shadow-xl transition-all" />
      </div>

      {/* Error Display */}
      {state.error && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-destructive/90 text-destructive-foreground px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg">
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm font-medium">{state.error}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.reload()}
              className="h-6 w-6 p-0 hover:bg-destructive/20"
            >
              ×
            </Button>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {state.isCreating && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <p className="text-lg font-medium">Creating your PRD session…</p>
            <p className="text-sm text-muted-foreground">This may take a few moments</p>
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
            {/* Ambient drop-shadow to lift the card from the background */}
            <div className="pointer-events-none absolute -inset-x-8 -inset-y-4 -z-10 rounded-3xl bg-[radial-gradient(70%_60%_at_50%_100%,hsl(0_0%_0%/.55)_0%,transparent_70%)] blur-2xl opacity-70" />

            <div
              className={cn(
                "group relative glass rounded-2xl p-4 md:p-6",
                // Frosted surface + thin inner highlight
                "backdrop-blur-xl border border-border/60 ring-1 ring-white/5",
                // Elevated shadows for 3D effect
                "shadow-[0_22px_60px_-14px_hsl(0_0%_0%/.55),_0_8px_20px_-10px_hsl(var(--primary)/.35)]",
                // Hover micro-elevation
                "transition-transform duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_34px_90px_-16px_hsl(0_0%_0%/.62),_0_12px_28px_-10px_hsl(var(--primary)/.45)]"
              )}
            >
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
                  placeholder="Describe your product idea..."
                  className="flex-1 border-0 bg-transparent text-base md:text-lg placeholder:text-muted-foreground/60 focus-visible:ring-0 focus-visible:ring-offset-0"
                  disabled={state.isCreating}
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
                    disabled={!input.trim() || state.isCreating}
                    className={cn(
                      "h-10 w-10 rounded-full bg-primary hover:bg-primary/90",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                      "transition-all duration-200 hover:scale-110 pressable shadow-[0_8px_20px_hsl(var(--primary)/.35)]"
                    )}
                  >
                    {state.isCreating ? (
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