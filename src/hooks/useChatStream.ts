import { useState, useEffect, useCallback, useRef } from 'react';
import { ChatMessage, MessageResponse } from '@/types';
import { ChatService, createChatService } from '@/services/chatService';

export interface UseChatStreamReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  isStreaming: boolean;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
  retryConnection: () => void;
}

export function useChatStream(
  sessionId: string | null, 
  initialAIMessage?: string,
  onAIMessageReceived?: () => void
): UseChatStreamReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  
  const chatServiceRef = useRef<ChatService | null>(null);
  const messageIdRef = useRef<string>('');

  // Initialize chat service when sessionId changes
  useEffect(() => {
    if (sessionId) {
      chatServiceRef.current = createChatService(sessionId);
      
      // Don't start streaming automatically - wait for user interaction
      // Streaming will start when sendMessage is called
    }

    return () => {
      if (chatServiceRef.current) {
        chatServiceRef.current.cleanup();
      }
    };
  }, [sessionId]);

  // Initialize with AI's first question if provided
  useEffect(() => {
    console.log('useChatStream: Checking initial AI message:', {
      initialAIMessage,
      messagesLength: messages.length,
      hasChatService: !!chatServiceRef.current,
      sessionId
    });
    
    if (initialAIMessage && initialAIMessage.trim() && messages.length === 0) {
      try {
        // Format the initial question properly
        const formattedQuestion = chatServiceRef.current?.formatInitialQuestion(initialAIMessage) || initialAIMessage.trim();
        
        console.log('useChatStream: Creating initial AI message:', {
          original: initialAIMessage,
          formatted: formattedQuestion
        });
        
        const aiMessage: ChatMessage = {
          id: `ai-initial-${Date.now()}`,
          role: 'assistant',
          content: formattedQuestion,
          timestamp: new Date().toISOString(),
        };
        setMessages([aiMessage]);
        
        console.log('useChatStream: Initial AI message set successfully');
      } catch (error) {
        console.error('useChatStream: Error setting initial AI message:', error);
        // Fallback to raw message if formatting fails
        const aiMessage: ChatMessage = {
          id: `ai-initial-${Date.now()}`,
          role: 'assistant',
          content: initialAIMessage.trim(),
          timestamp: new Date().toISOString(),
        };
        setMessages([aiMessage]);
      }
    }
  }, [initialAIMessage, messages.length, sessionId]);

  // Send message function
  const sendMessage = useCallback(async (content: string) => {
    if (!chatServiceRef.current || !sessionId) {
      setError('No active session');
      return;
    }

    if (!content.trim()) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setIsStreaming(true);

    try {
      // Add user message immediately
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: content.trim(),
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, userMessage]);

      // Send message with streaming using the new method
      await chatServiceRef.current.sendMessageWithStreaming(
        content.trim(),
        (message) => {
          console.log('AI message received in useChatStream:', message);
          setMessages(prev => {
            // Check if this message already exists
            const exists = prev.some(m => m.id === message.id);
            if (exists) {
              // Update existing message (for streaming content)
              return prev.map(m => 
                m.id === message.id 
                  ? { ...m, content: message.content }
                  : m
              );
            } else {
              // Add new message
              return [...prev, message];
            }
          });
          
          // Set streaming to false when we receive a complete message
          setIsStreaming(false);
          
          // Notify parent component that AI message was received
          if (message.role === 'assistant') {
            console.log('Notifying parent of AI message received');
            onAIMessageReceived?.();
          }
        },
        (errorMessage) => {
          console.error('Error in useChatStream:', errorMessage);
          setError(errorMessage);
          setIsStreaming(false);
        }
      );
      
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to send message:', error);
      setError(error instanceof Error ? error.message : 'Failed to send message');
      setIsLoading(false);
      setIsStreaming(false);
    }
  }, [sessionId]);

  // Clear all messages
  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  // Retry connection function
  const retryConnection = useCallback(() => {
    if (!chatServiceRef.current || !sessionId) {
      setError('No active session');
      return;
    }

    setError(null);
    setIsStreaming(true);

    // Start streaming again
    chatServiceRef.current.startStreaming(
      (message) => {
        setMessages(prev => {
          const exists = prev.some(m => m.id === message.id);
          if (exists) {
            return prev.map(m => 
              m.id === message.id 
                ? { ...m, content: message.content }
                : m
            );
          } else {
            return [...prev, message];
          }
        });
        
        if (message.content && !message.content.includes('...')) {
          setIsStreaming(false);
        }
      },
      (errorMessage) => {
        setError(errorMessage);
        setIsStreaming(false);
      }
    );
  }, [sessionId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (chatServiceRef.current) {
        chatServiceRef.current.cleanup();
      }
    };
  }, []);

  return {
    messages,
    isLoading,
    error,
    isStreaming,
    sendMessage,
    clearMessages,
    retryConnection,
  };
}
