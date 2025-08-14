import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Save, History, Zap, Database, FileDown, 
  ChevronLeft, ChevronRight, Play, Loader2,
  MessageSquare, Upload, Check, AlertCircle
} from 'lucide-react';
import { mockPRDContent, mockFlowchartContent, mockSchemaContent, mockChatMessages, mockVersions } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export default function Workspace() {
  const { projectId, chatId } = useParams();
  const [activeTab, setActiveTab] = useState('prd');
  const [prdContent, setPrdContent] = useState(mockPRDContent);
  const [isEditing, setIsEditing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMode, setChatMode] = useState<'agent' | 'chat'>('agent');
  const [attachmentStatus, setAttachmentStatus] = useState<'idle' | 'uploading' | 'indexing' | 'ready' | 'error'>('idle');

  const handleSave = async () => {
    if (!hasUnsavedChanges || isSaving) return;
    
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setHasUnsavedChanges(false);
    setIsSaving(false);
  };

  const handlePRDChange = (value: string) => {
    setPrdContent(value);
    setHasUnsavedChanges(true);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    // Simulate response
    console.log('Chat message:', chatInput);
    setChatInput('');
  };

  return (
    <div className="h-screen flex bg-background overflow-hidden">
      {/* Left Panel - Project Files & Versions */}
      <div className={cn(
        "transition-all duration-300 border-r border-border/20 glass flex-shrink-0",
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
                      <Badge variant="outline" className="text-xs">{version.version}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(version.timestamp))} ago
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {version.changes}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Collapse Button (when collapsed) */}
      {isLeftPanelCollapsed && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsLeftPanelCollapsed(false)}
          className="absolute left-2 top-20 z-10 h-8 w-8 glass"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      )}

      {/* Center Area - Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Banners */}
        {isStreaming && (
          <div className="bg-primary/10 border-b border-primary/20 p-3 text-center">
            <div className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Building your workspace… streaming PRD. Editing is temporarily disabled.</span>
            </div>
          </div>
        )}

        {/* Tabs Header */}
        <div className="border-b border-border/20 p-4">
          <div className="flex items-center justify-between">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="glass">
                <TabsTrigger value="prd">PRD</TabsTrigger>
                <TabsTrigger value="flowchart">Flowchart</TabsTrigger>
                <TabsTrigger value="schema">Schema</TabsTrigger>
              </TabsList>
            </Tabs>

            <Button
              onClick={handleSave}
              disabled={!hasUnsavedChanges || isSaving}
              className="bg-primary hover:bg-primary/90"
            >
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save
            </Button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-4">
            <Button variant="outline" size="sm">
              <History className="mr-2 h-4 w-4" />
              History
            </Button>
            <Button variant="outline" size="sm">
              <Zap className="mr-2 h-4 w-4" />
              Generate/Update Flowchart
            </Button>
            <Button variant="outline" size="sm">
              <Database className="mr-2 h-4 w-4" />
              Generate/Update Schema
            </Button>
            <Button variant="outline" size="sm">
              <FileDown className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 p-4">
          <Tabs value={activeTab} className="h-full">
            <TabsContent value="prd" className="h-full mt-0">
              <div className="h-full flex">
                <div className="flex-1">
                  {isEditing ? (
                    <Textarea
                      value={prdContent}
                      onChange={(e) => handlePRDChange(e.target.value)}
                      className="h-full resize-none font-mono text-sm"
                      disabled={isStreaming}
                    />
                  ) : (
                    <div className="h-full p-4 bg-card rounded-lg border glass prose prose-sm max-w-none overflow-auto">
                      <pre className="whitespace-pre-wrap font-mono text-sm">{prdContent}</pre>
                    </div>
                  )}
                  
                  <div className="flex gap-2 mt-4">
                    <Button
                      variant={isEditing ? "default" : "outline"}
                      onClick={() => setIsEditing(!isEditing)}
                      disabled={isStreaming}
                    >
                      {isEditing ? 'Preview' : 'Edit'}
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="flowchart" className="h-full mt-0">
              <Card className="h-full glass">
                <CardContent className="h-full p-6">
                  <div className="h-full flex items-center justify-center bg-muted/20 rounded-lg">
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

            <TabsContent value="schema" className="h-full mt-0">
              <Card className="h-full glass">
                <CardContent className="h-full p-6">
                  <div className="h-full prose prose-sm max-w-none overflow-auto">
                    <pre className="whitespace-pre-wrap font-mono text-sm">{mockSchemaContent}</pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Right Sidebar - Chat/Agent */}
      <div className="w-96 border-l border-border/20 glass flex flex-col flex-shrink-0 max-w-[24rem]">
        {/* Question Plan */}
        <div className="p-4 border-b border-border/20">
          <Card className="glass">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Question Plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {['User Discovery', 'Core Features', 'Technical Architecture'].map((section, index) => (
                <div
                  key={section}
                  className={cn(
                    "p-2 rounded-md text-sm transition-colors",
                    index === 0 ? "bg-primary/10 text-primary" : "text-muted-foreground"
                  )}
                >
                  {section}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Chat */}
        <div className="flex-1 flex flex-col">
          {/* Mode Toggle */}
          <div className="p-4 border-b border-border/20">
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

          {/* Messages */}
          <div className="flex-1 p-4 space-y-4 overflow-auto">
            {mockChatMessages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3",
                  message.role === 'user' ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] p-3 rounded-lg text-sm",
                    message.role === 'user'
                      ? "bg-primary text-primary-foreground"
                      : "glass border border-border/50"
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}
          </div>

          {/* Attachment Status */}
          {attachmentStatus !== 'idle' && (
            <div className="p-4 border-t border-border/20">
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
          <div className="p-4 border-t border-border/20">
            <form onSubmit={handleChatSubmit} className="flex gap-2">
              <Textarea
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={chatMode === 'agent' ? "Tell me how to improve the PRD..." : "Ask a question..."}
                className="flex-1 min-h-[40px] max-h-[120px]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleChatSubmit(e);
                  }
                }}
              />
              <Button type="submit" size="icon" disabled={!chatInput.trim()}>
                <MessageSquare className="h-4 w-4" />
              </Button>
            </form>
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-border/20 text-center">
            <p className="text-xs text-muted-foreground">
              Powered by ThinkPRD Agent • Last updated 2 min ago
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}