import { useSession } from '@/contexts/SessionContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function SessionDebug() {
  const { state } = useSession();

  // Only show in development
  if (import.meta.env.PROD) {
    return null;
  }

  return (
    <Card className="fixed bottom-4 right-4 w-80 z-50 bg-background/95 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Session Debug</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span>Session:</span>
          <Badge variant={state.currentSession ? "default" : "secondary"}>
            {state.currentSession ? "Active" : "None"}
          </Badge>
        </div>
        
        {state.currentSession && (
          <>
            <div className="flex items-center justify-between">
              <span>ID:</span>
              <span className="font-mono text-xs truncate max-w-32">
                {state.currentSession.session_id.slice(0, 8)}...
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Stage:</span>
              <Badge variant="outline">{state.currentSession.stage}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Needs Input:</span>
              <Badge variant={state.currentSession.needs_input ? "destructive" : "secondary"}>
                {state.currentSession.needs_input ? "Yes" : "No"}
              </Badge>
            </div>
          </>
        )}
        
        <div className="flex items-center justify-between">
          <span>Loading:</span>
          <Badge variant={state.isLoading ? "default" : "secondary"}>
            {state.isLoading ? "Yes" : "No"}
          </Badge>
        </div>
        
        <div className="flex items-center justify-between">
          <span>Creating:</span>
          <Badge variant={state.isCreating ? "default" : "secondary"}>
            {state.isCreating ? "Yes" : "No"}
          </Badge>
        </div>
        
        {state.error && (
          <div className="pt-2 border-t border-border/50">
            <span className="text-destructive font-medium">Error:</span>
            <p className="text-destructive/80 truncate">{state.error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
