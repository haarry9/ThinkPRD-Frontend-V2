import { apiService } from './api';
import { ChatMessage, MessageResponse, APIError } from '@/types';

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  isStreaming: boolean;
}

export class ChatService {
  private sessionId: string;
  private messageCallbacks: Map<string, (message: ChatMessage) => void> = new Map();

  constructor(sessionId: string) {
    this.sessionId = sessionId;
  }

  /**
   * Send a message to the AI agent
   */
  async sendMessage(content: string): Promise<MessageResponse> {
    try {
      const response = await apiService.sendMessage(this.sessionId, content);
      
      // Add user message to local state immediately
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content,
        timestamp: new Date().toISOString(),
      };

      // Notify listeners of new user message
      this.notifyMessageListeners(userMessage);

      return response;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }

  /**
   * Start listening for streaming updates
   * Note: This is not true SSE - the backend expects a message query parameter
   */
  startStreaming(onMessage: (message: ChatMessage) => void, onError?: (error: string) => void): void {
    // The backend streaming endpoint is not true SSE
    // It's a GET request that expects a message parameter
    // We'll handle this differently - streaming will happen when sending messages
    console.log('Streaming setup complete - will stream when messages are sent');
  }

  /**
   * Send a message and get streaming response
   */
  async sendMessageWithStreaming(content: string, onMessage: (message: ChatMessage) => void, onError?: (error: string) => void): Promise<MessageResponse> {
    try {
      // First send the message via POST endpoint
      const response = await apiService.sendMessage(this.sessionId, content);
      
      // Then get the streaming response via GET endpoint
      const streamResponse = await this.getStreamResponse(content);
      
      console.log('Stream response received:', streamResponse);
      
      if (streamResponse.error) {
        const errorMessage = `Streaming error: ${streamResponse.error}`;
        if (streamResponse.details) {
          errorMessage += ` (${streamResponse.details})`;
        }
        console.error(errorMessage, streamResponse);
        onError?.(errorMessage);
        return response;
      }

      // Extract AI response from stream response
      // The backend might return the response in different fields
      let aiContent = streamResponse.last_message || 
                     streamResponse.content || 
                     streamResponse.message || 
                     streamResponse.response ||
                     'AI response received';

      // If the response contains a question or instruction, extract it
      if (typeof aiContent === 'string' && (aiContent.includes('please answer:') || aiContent.includes('please provide:') || aiContent.includes('What specific'))) {
        // This is likely a question from the AI
        aiContent = aiContent.trim();
      }

      console.log('Extracted AI content:', aiContent);

      // Create AI message from stream response
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: aiContent,
        timestamp: new Date().toISOString(),
      };

      // Notify listeners
      this.notifyMessageListeners(aiMessage);
      onMessage(aiMessage);

      return response;
    } catch (error) {
      console.error('Failed to send message with streaming:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to send message');
      throw error;
    }
  }

  /**
   * Get streaming response from the backend
   * Handles both SSE format (data: {...}) and pure JSON responses
   */
  private async getStreamResponse(message: string): Promise<any> {
    try {
      console.log('Getting stream response for message:', message);
      const response = await apiService.getStreamResponse(this.sessionId, message);
      
      console.log('Raw response from API service:', {
        type: typeof response,
        length: typeof response === 'string' ? response.length : 'N/A',
        preview: typeof response === 'string' ? response.substring(0, 100) + '...' : response
      });
      
      // Check if response is a string (likely SSE format) or already parsed JSON
      if (typeof response === 'string') {
        console.log('Received SSE response string, parsing...');
        return this.parseSSEResponse(response);
      } else if (typeof response === 'object') {
        console.log('Received JSON response object:', response);
        return response;
      } else {
        console.warn('Unexpected response type:', typeof response, response);
        return { error: 'Unexpected response format' };
      }
    } catch (error) {
      console.error('Failed to get stream response:', error);
      return { error: error instanceof Error ? error.message : 'Streaming failed' };
    }
  }

  /**
   * Parse Server-Sent Events (SSE) format response
   * SSE format: data: {"status": "success", "message": "..."}
   */
  private parseSSEResponse(sseResponse: string): any {
    try {
      console.log('Parsing SSE response:', sseResponse);
      
      // Remove any leading/trailing whitespace
      const trimmed = sseResponse.trim();
      
      if (!trimmed) {
        console.warn('Empty SSE response');
        return { error: 'Empty response received' };
      }
      
      // Check if it starts with "data: " (SSE format)
      if (trimmed.startsWith('data: ')) {
        // Extract the JSON part after "data: "
        const jsonPart = trimmed.substring(6); // Remove "data: " prefix
        
        console.log('Extracted JSON part:', jsonPart);
        
        if (!jsonPart.trim()) {
          console.warn('Empty JSON part after data: prefix');
          return { error: 'Empty JSON content in SSE response' };
        }
        
        // Try to parse the JSON content
        try {
          const parsed = JSON.parse(jsonPart);
          console.log('Successfully parsed SSE response:', parsed);
          return parsed;
        } catch (jsonError) {
          console.error('Failed to parse JSON from SSE response:', jsonError);
          console.error('JSON part was:', jsonPart);
          console.error('Full SSE response was:', sseResponse);
          return { 
            error: 'Invalid JSON in SSE response',
            details: jsonError instanceof Error ? jsonError.message : 'Unknown parsing error',
            rawJson: jsonPart
          };
        }
      } else {
        // Not SSE format, try to parse as pure JSON
        console.log('Response is not SSE format, trying to parse as JSON');
        try {
          const parsed = JSON.parse(trimmed);
          console.log('Successfully parsed JSON response:', parsed);
          return parsed;
        } catch (jsonError) {
          console.error('Failed to parse response as JSON:', jsonError);
          console.error('Response was:', trimmed);
          console.error('Full response was:', sseResponse);
          return { 
            error: 'Response is not valid JSON',
            details: jsonError instanceof Error ? jsonError.message : 'Unknown parsing error',
            rawResponse: trimmed
          };
        }
      }
    } catch (error) {
      console.error('Error parsing SSE response:', error);
      console.error('Full response was:', sseResponse);
      return { 
        error: 'Failed to parse response format',
        details: error instanceof Error ? error.message : 'Unknown error',
        rawResponse: sseResponse
      };
    }
  }

  /**
   * Stop streaming updates
   */
  stopStreaming(): void {
    // No-op as EventSource is removed
  }

  /**
   * Add a message listener
   */
  addMessageListener(id: string, callback: (message: ChatMessage) => void): void {
    this.messageCallbacks.set(id, callback);
  }

  /**
   * Remove a message listener
   */
  removeMessageListener(id: string): void {
    this.messageCallbacks.delete(id);
  }

  /**
   * Notify all message listeners
   */
  private notifyMessageListeners(message: ChatMessage): void {
    this.messageCallbacks.forEach(callback => {
      try {
        callback(message);
      } catch (error) {
        console.error('Error in message listener:', error);
      }
    });
  }

  /**
   * Get chat history from the session
   */
  async getChatHistory(): Promise<ChatMessage[]> {
    try {
      // For now, we'll return an empty array since the backend doesn't have a chat history endpoint
      // In the future, this could fetch from a dedicated chat history endpoint
      return [];
    } catch (error) {
      console.error('Failed to get chat history:', error);
      return [];
    }
  }

  /**
   * Clear all message listeners
   */
  cleanup(): void {
    this.messageCallbacks.clear();
  }

  /**
   * Format the initial AI question from session message
   */
  formatInitialQuestion(sessionMessage: string): string {
    // The session message contains the AI's first question
    // Clean it up and format it properly for display
    if (!sessionMessage) return '';
    
    console.log('Formatting initial question:', sessionMessage);
    
    // Remove any "To proceed, please answer:" prefix
    let question = sessionMessage.replace(/^To proceed, please answer:\s*/i, '');
    
    // Clean up any extra whitespace and newlines
    question = question.trim();
    
    // If it's a list of questions, format them nicely
    if (question.includes('- ')) {
      // Split by lines and format each bullet point
      const lines = question.split('\n').filter(line => line.trim());
      question = lines.map(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('- ')) {
          return `• ${trimmed.substring(2)}`;
        }
        return trimmed;
      }).join('\n');
    }
    
    // If no formatting was applied, just clean up newlines
    if (question === sessionMessage.trim()) {
      question = question.replace(/\n+/g, ' ').trim();
    }
    
    const result = question || 'I have some questions to help build your PRD. Please answer them to continue.';
    console.log('Formatted question result:', result);
    
    return result;
  }
}

// Export a factory function to create chat services
export const createChatService = (sessionId: string): ChatService => {
  return new ChatService(sessionId);
};
