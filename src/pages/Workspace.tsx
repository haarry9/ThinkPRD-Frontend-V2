import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Save, History, Zap, Database, Download,
  ChevronLeft, ChevronRight, Play, Loader2,
  MessageSquare, Upload, Check, AlertCircle, RefreshCw, Keyboard
} from 'lucide-react';
import { mockFlowchartContent, mockSchemaContent, mockVersions } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { useChatStream } from '@/hooks/useChatStream';
import { usePRD } from '@/hooks/usePRD';
import { useSession } from '@/contexts/SessionContext';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ChatMessage } from '@/components/ChatMessage';
import { PRDProgress } from '@/components/PRDProgress';
import { ExportDialog } from '@/components/ExportDialog';
import { KeyboardShortcutsDialog } from '@/components/KeyboardShortcutsDialog';
import { PerformanceMonitor } from '@/components/PerformanceMonitor';
import { keyboardShortcutsService, CommonShortcuts } from '@/services/keyboardShortcutsService';
import { performanceService } from '@/services/performanceService';
import { Input } from '@/components/ui/input';

export default function Workspace() {
  const { projectId, chatId } = useParams();
  const navigate = useNavigate();
  const { state: sessionState, loadSession } = useSession();
  
  const [activeTab, setActiveTab] = useState('prd');
  const [isEditing, setIsEditing] = useState(true);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMode, setChatMode] = useState<'agent' | 'chat'>('agent');
  const [attachmentStatus, setAttachmentStatus] = useState<'idle' | 'uploading' | 'indexing' | 'ready' | 'error'>('idle');
  const [hasFlowchart, setHasFlowchart] = useState(false);
  const [hasSchema, setHasSchema] = useState(false);

  // Use the PRD hook for real PRD data FIRST
  const {
    prd,
    progress,
    isLoading: prdLoading,
    error: prdError,
    lastUpdated,
    refreshPRD,
    exportPRD,
    refinePRD,
    updateSectionContent
  } = usePRD(sessionState.currentSession?.session_id || null);

  // Create a stable callback reference for refreshPRD with error handling
  const handlePRDRefresh = useCallback(async () => {
    if (refreshPRD && typeof refreshPRD === 'function') {
      try {
        await refreshPRD();
      } catch (error) {
        console.error('Failed to refresh PRD:', error);
      }
    } else {
      console.warn('refreshPRD function not available yet');
    }
  }, [refreshPRD]);

  // Use the chat stream hook with the current session AFTER PRD hook
  const {
    messages,
    isLoading: chatLoading,
    error: chatError,
    isStreaming: chatStreaming,
    sendMessage,
    clearMessages,
    retryConnection
  } = useChatStream(
    sessionState.currentSession?.session_id || null,
    sessionState.currentSession?.message || undefined,
    handlePRDRefresh // Use stable callback reference
  );

  // Add safety checks for hook dependencies
  const isHooksReady = useCallback(() => {
    return refreshPRD && typeof refreshPRD === 'function';
  }, [refreshPRD]);

  // Update streaming state when chat streaming changes
  useEffect(() => {
    setIsStreaming(chatStreaming);
  }, [chatStreaming]);

  // Load session from URL if not already loaded
  useEffect(() => {
    if (projectId && !sessionState.currentSession) {
      console.log('Loading session from URL:', projectId);
      loadSession(projectId);
    } else if (projectId && sessionState.currentSession) {
      console.log('Session already loaded from context:', sessionState.currentSession);
    }
  }, [projectId, sessionState.currentSession, loadSession]);

  // Debug session state changes
  useEffect(() => {
    console.log('Session state in Workspace:', {
      currentSession: sessionState.currentSession,
      isLoading: sessionState.isLoading,
      error: sessionState.error,
      messagesCount: messages.length,
      initialMessage: sessionState.currentSession?.message,
      isHooksReady: isHooksReady(),
      hasRefreshPRD: !!refreshPRD,
      refreshPRDType: typeof refreshPRD
    });
  }, [sessionState.currentSession, sessionState.isLoading, sessionState.error, messages.length, isHooksReady, refreshPRD]);

  // Redirect if no session
  useEffect(() => {
    if (!sessionState.currentSession && !sessionState.isLoading) {
      navigate('/');
    }
  }, [sessionState.currentSession, sessionState.isLoading, navigate]);

  const handleSave = async () => {
    if (!hasUnsavedChanges || isSaving) return;
    
    setIsSaving(true);
    try {
      // Refresh PRD from backend to get latest content
      await refreshPRD();
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error('Failed to save PRD:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePRDChange = (value: string) => {
    // For now, we'll just mark as having unsaved changes
    // In a real implementation, you might want to sync with backend
    setHasUnsavedChanges(true);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    
    try {
      await sendMessage(chatInput.trim());
      setChatInput('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleExport = async () => {
    try {
      await exportPRD();
      // Show success message or handle download
    } catch (error) {
      console.error('Failed to export PRD:', error);
    }
  };

  const handleRefine = async () => {
    try {
      await refinePRD();
      // Show success message
    } catch (error) {
      console.error('Failed to refine PRD:', error);
    }
  };

  // Setup keyboard shortcuts
  useEffect(() => {
    const shortcuts = [
      {
        ...CommonShortcuts.EDITING.SAVE,
        action: handleSave
      },
      {
        ...CommonShortcuts.ACTIONS.EXPORT,
        action: () => {
          // Trigger export dialog
          const exportButton = document.querySelector('[data-export-trigger="true"]') as HTMLElement;
          if (exportButton) exportButton.click();
        }
      },
      {
        ...CommonShortcuts.ACTIONS.REFINE,
        action: handleRefine
      },
      {
        key: 'n',
        ctrl: true,
        description: 'New chat message',
        category: 'editing' as const,
        action: () => {
          const chatInput = document.querySelector('[data-chat-input="true"]') as HTMLElement;
          if (chatInput) chatInput.focus();
        }
      }
    ];

    // Register shortcuts
    shortcuts.forEach(shortcut => {
      keyboardShortcutsService.registerShortcut(shortcut);
    });

    // Cleanup shortcuts on unmount
    return () => {
      shortcuts.forEach(shortcut => {
        keyboardShortcutsService.unregisterShortcut(shortcut);
      });
    };
  }, [handleSave, handleRefine]);

  // Performance monitoring
  useEffect(() => {
    const measureRender = performanceService.measureRenderTime('Workspace');
    return measureRender;
  }, []);

  // If no session, show loading
  if (!sessionState.currentSession) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          <p>Loading session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-background">
      {/* Left Panel - Project Files & Versions */}
      <div className={cn(
        "transition-all duration-300 border-r border-border/20 glass",
        isLeftPanelCollapsed ? "w-0 overflow-hidden" : "w-80"
      )}>
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-border/20">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Project</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsLeftPanelCollapsed(!isLeftPanelCollapsed)}
                className="h-8 w-8"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Session Info */}
          <div className="p-4 border-b border-border/20">
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">Session</h3>
              <div className="text-sm">
                <p className="font-medium">{sessionState.currentSession.idea}</p>
                <p className="text-muted-foreground text-xs">
                  Created {formatDistanceToNow(new Date(sessionState.currentSession.created_at), { addSuffix: true })}
                </p>
              </div>
            </div>
          </div>

          {/* PRD Progress */}
          {prd && (
            <div className="p-4 border-b border-border/20">
              <PRDProgress 
                progress={progress} 
                sections={prd.sections}
                className="text-xs"
              />
            </div>
          )}

          {/* Performance Monitor */}
          <div className="p-4 border-b border-border/20">
            <PerformanceMonitor showDetails={false} />
          </div>

          {/* Files Section */}
          <div className="p-4 space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">Files</h3>
            <div className="space-y-2">
              {['PRD.md', 'Flowchart.mmd', 'Requirements.pdf'].map((file) => (
                <div key={file} className="flex items-center gap-2 text-sm p-2 rounded-md hover:bg-muted/50">
                  <div className="w-2 h-2 bg-accent rounded-full" />
                  <span className="truncate">{file}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Versions Section */}
          <div className="p-4 space-y-3 flex-1">
            <h3 className="text-sm font-medium text-muted-foreground">Versions</h3>
            <div className="space-y-2">
              {mockVersions.map((version) => (
                <Card key={version.version} className="p-3 hover:bg-muted/50 cursor-pointer">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">v{version.version}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(version.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{version.changes}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full min-h-0">
        {/* Top Bar */}
        <div className="h-16 border-b border-border/20 glass flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsLeftPanelCollapsed(!isLeftPanelCollapsed)}
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="font-semibold">PRD Builder</h1>
              <p className="text-sm text-muted-foreground">
                {sessionState.currentSession.idea}
              </p>
              {lastUpdated && (
                <p className="text-xs text-muted-foreground">
                  Last updated {formatDistanceToNow(lastUpdated, { addSuffix: true })}
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {prd && (
              <Badge variant="outline" className="text-xs">
                {progress.completionPercentage}% Complete
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleSave}
              disabled={!hasUnsavedChanges || isSaving}
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Save
            </Button>
            <ExportDialog 
              sessionId={sessionState.currentSession?.id || ''}
              onExport={handleExport}
              onRefine={handleRefine}
              trigger={
                <Button 
                  size="sm" 
                  disabled={prdLoading || !prd}
                  data-export-trigger="true"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              }
            />
            
            <KeyboardShortcutsDialog 
              trigger={
                <Button variant="outline" size="sm">
                  <Keyboard className="h-4 w-4 mr-2" />
                  Shortcuts
                </Button>
              }
            />
          </div>
        </div>

        <div className="flex-1 p-4 overflow-hidden min-h-0">
          <Tabs value={activeTab} className="h-full flex flex-col min-h-0">
            {/* Tabs Header */}
            <div className="mb-4">
              <TabsList className="glass">
                <TabsTrigger value="prd">PRD</TabsTrigger>
                <TabsTrigger value="flowchart">Flowchart</TabsTrigger>
                <TabsTrigger value="schema">Schema</TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="prd" className="h-full mt-0 flex flex-col overflow-hidden">
              {/* Edit/Preview buttons (left-aligned), matching wireframe */}
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={isEditing ? 'outline' : 'default'}
                    onClick={() => setIsEditing(false)}
                    aria-pressed={!isEditing}
                  >
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    variant={isEditing ? 'default' : 'outline'}
                    onClick={() => setIsEditing(true)}
                    aria-pressed={isEditing}
                  >
                    Edit
                  </Button>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefine}
                    disabled={prdLoading}
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    Refine
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExport}
                    disabled={prdLoading || !prd}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>

              {/* PRD Content */}
              <div className="flex-1 min-h-0 flex overflow-hidden">
                <div className="flex-1 min-h-0 overflow-hidden">
                  {prdLoading ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center space-y-4">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                        <p>Loading PRD content...</p>
                      </div>
                    </div>
                  ) : prdError ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center space-y-4">
                        <AlertCircle className="h-8 w-8 text-destructive mx-auto" />
                        <p className="text-destructive">{prdError}</p>
                        <Button onClick={handlePRDRefresh} variant="outline">
                          Retry
                        </Button>
                      </div>
                    </div>
                  ) : !prd ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center space-y-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                          <MessageSquare className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-medium">No PRD Content Yet</h3>
                          <p className="text-sm text-muted-foreground">
                            Start chatting with the AI agent to build your PRD
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Live editor/preview toggleable layout */}
                      {isEditing ? (
                        <div className="h-full">
                          <Textarea
                            value={prd.content || ''}
                            onChange={(e) => handlePRDChange(e.target.value)}
                            className="w-full h-full resize-none font-mono text-sm"
                            disabled={isStreaming}
                            placeholder="PRD content will appear here as the AI agent builds it..."
                          />
                        </div>
                      ) : (
                        <div className="h-full p-6 bg-card rounded-lg border glass overflow-y-auto">
                          <div className="prose-sleek">
                            {prd.content ? (
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {prd.content}
                              </ReactMarkdown>
                            ) : (
                              <p className="text-muted-foreground">
                                No content available yet. Start chatting with the AI agent to build your PRD.
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  
                  <div className="flex gap-2 mt-4" />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="flowchart" className="h-full mt-0 flex flex-col overflow-hidden">
              <Card className="h-full glass flex-1 min-h-0">
                <CardContent className="h-full p-6 overflow-y-auto">
                  <div className="h-full min-h-0 flex items-center justify-center bg-muted/20 rounded-lg">
                    <div className="text-center space-y-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                        <Play className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Flowchart Visualization</h3>
                        <p className="text-sm text-muted-foreground">Generate a flowchart to see your PRD structure</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="schema" className="h-full mt-0 flex flex-col overflow-hidden">
              <Card className="h-full glass flex-1 min-h-0">
                <CardContent className="h-full p-6 overflow-y-auto">
                  <div className="h-full prose prose-sm max-w-none overflow-y-auto">
                    <pre className="whitespace-pre-wrap font-mono text-sm">{mockSchemaContent}</pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Right Sidebar - Chat/Agent */}
      <div className="w-96 border-l border-border/20 glass flex flex-col h-full">
        {/* Question Plan */}
        <div className="p-4 border-b border-border/20 flex-shrink-0">
          <Card className="glass">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">PRD Sections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {prd && prd.sections && prd.sections.length > 0 ? (
                prd.sections.map((section, index) => {
                  const status = section.status || 'pending';
                  const isActive = status === 'in_progress';
                  const isCompleted = status === 'completed';
                  
                  return (
                    <div
                      key={section.id}
                      className={cn(
                        "p-2 rounded-md text-sm transition-colors cursor-pointer",
                        isActive ? "bg-primary/10 text-primary border border-primary/20" :
                        isCompleted ? "bg-green-100 text-green-800 border border-green-200" :
                        "text-muted-foreground border border-transparent hover:border-border/50"
                      )}
                      onClick={() => {
                        // Could scroll to section or highlight it
                        console.log('Section clicked:', section.title);
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{section.title}</span>
                        <Badge 
                          variant="outline" 
                          className={cn(
                            "text-xs",
                            isActive ? "border-primary/50 text-primary" :
                            isCompleted ? "border-green-200 text-green-700" :
                            "border-muted-foreground/30"
                          )}
                        >
                          {status.replace('_', ' ')}
                        </Badge>
                      </div>
                      {section.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {section.description}
                        </p>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-muted-foreground text-sm py-4">
                  <div className="w-8 h-8 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-2">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <p>No sections yet</p>
                  <p className="text-xs">Start chatting to build your PRD</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Chat */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Mode Toggle */}
          <div className="p-4 border-b border-border/20 flex-shrink-0">
            <div className="flex rounded-lg bg-muted/50 p-1">
              <button
                onClick={() => setChatMode('agent')}
                className={cn(
                  "flex-1 px-3 py-1 text-sm rounded-md transition-colors",
                  chatMode === 'agent' 
                    ? "bg-background text-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Agent
              </button>
              <button
                onClick={() => setChatMode('chat')}
                className={cn(
                  "flex-1 px-3 py-1 text-sm rounded-md transition-colors",
                  chatMode === 'chat' 
                    ? "bg-background text-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Chat
              </button>
            </div>
          </div>

          {/* Error Display */}
          {chatError && (
            <div className="p-4 flex-shrink-0">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="flex items-center justify-between">
                  <span>{chatError}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={retryConnection}
                    className="h-6 px-2"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto min-h-0">
            {!isHooksReady() ? (
              <div className="text-center text-muted-foreground text-sm py-8 break-words">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                <p>Initializing AI agent...</p>
                <p className="text-xs">Please wait while we set up your session</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm py-8 break-words">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Loading AI agent...</p>
                <p className="text-xs">The AI will ask you questions to build your PRD</p>
              </div>
            ) : (
              <>
                {/* Welcome message for first AI question */}
                {messages.length === 1 && messages[0].role === 'assistant' && (
                  <div className="text-center text-muted-foreground text-sm py-4 break-words">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <MessageSquare className="h-4 w-4 text-primary" />
                    </div>
                    <p className="font-medium">AI Agent Ready</p>
                    <p className="text-xs">Answer the question below to continue building your PRD</p>
                  </div>
                )}
                
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    isLoading={message.role === 'assistant' && message.content === '...'}
                  />
                ))}
              </>
            )}
            
            {/* Loading indicator for new messages */}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="glass border border-border/50 max-w-[80%] p-3 rounded-lg text-sm break-words">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="ml-2">Sending message...</span>
                </div>
              </div>
            )}
          </div>

          {/* Attachment Status */}
          {attachmentStatus !== 'idle' && (
            <div className="p-4 border-t border-border/20 flex-shrink-0">
              <div className="flex items-center gap-2 text-sm">
                {attachmentStatus === 'uploading' && <Loader2 className="h-4 w-4 animate-spin" />}
                {attachmentStatus === 'indexing' && <Loader2 className="h-4 w-4 animate-spin" />}
                {attachmentStatus === 'ready' && <Check className="h-4 w-4 text-accent" />}
                {attachmentStatus === 'error' && <AlertCircle className="h-4 w-4 text-destructive" />}
                <span className="capitalize">{attachmentStatus}</span>
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-border/20 flex-shrink-0">
            <form onSubmit={handleChatSubmit} className="flex gap-2">
              <Input
                placeholder={
                  !isHooksReady()
                    ? "Initializing..." 
                    : messages.length === 0 
                    ? "Waiting for AI agent..." 
                    : messages[messages.length - 1]?.role === 'assistant'
                    ? "Type your answer to continue..."
                    : "Type your message..."
                }
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleChatSubmit(e);
                  }
                }}
                disabled={!isHooksReady() || chatLoading || chatStreaming}
                data-chat-input="true"
              />
              <Button 
                type="submit" 
                size="icon" 
                disabled={!isHooksReady() || !chatInput.trim() || chatLoading || chatStreaming}
              >
                {chatLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MessageSquare className="h-4 w-4" />
                )}
              </Button>
            </form>
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-border/20 text-center flex-shrink-0">
            <p className="text-xs text-muted-foreground">
              Powered by ThinkPRD Agent
              {lastUpdated && (
                <span> • Last updated {formatDistanceToNow(lastUpdated, { addSuffix: true })}</span>
              )}
              {prd && (
                <span> • {progress.completionPercentage}% complete</span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}