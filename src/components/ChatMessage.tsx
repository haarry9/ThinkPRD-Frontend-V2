import { ChatMessage as ChatMessageType } from '@/types';
import { cn } from '@/lib/utils';
import { Loader2, User, Bot } from 'lucide-react';

interface ChatMessageProps {
  message: ChatMessageType;
  isStreaming?: boolean;
}

export function ChatMessage({ message, isStreaming = false }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const isAI = message.role === 'assistant';
  const isStreamingContent = isStreaming && message.content === '...';

  return (
    <div
      className={cn(
        "flex gap-3",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {/* Avatar */}
      <div className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium",
        isUser 
          ? "bg-primary text-primary-foreground" 
          : "bg-muted text-muted-foreground"
      )}>
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Content */}
      <div
        className={cn(
          "max-w-[80%] p-3 rounded-lg text-sm chat-message-container",
          isUser
            ? "bg-primary text-primary-foreground"
            : "glass border border-border/50"
        )}
      >
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <div className="whitespace-pre-wrap chat-message-content">
              {message.content}
              {isStreamingContent && (
                <Loader2 className="h-3 w-3 animate-spin ml-2 inline" />
              )}
            </div>
          </div>
        </div>
        
        {/* Timestamp */}
        <div className={cn(
          "text-xs mt-1",
          isUser ? "text-primary-foreground/70" : "text-muted-foreground"
        )}>
          {new Date(message.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </div>
      </div>
    </div>
  );
}
