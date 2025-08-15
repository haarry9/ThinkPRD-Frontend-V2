import {
  CreateSessionRequest,
  CreateSessionResponse,
  MessageResponse,
  PRDResponse,
  ExportResponse,
  RefineResponse,
  VersionResponse,
  SingleVersionResponse,
  APIError,
  Session,
  StreamResponse
} from '@/types';

export class APIService {
  private baseURL: string;
  private maxRetries: number;
  private retryDelay: number;

  constructor() {
    // In development, use localhost:8000, in production use environment variable
    this.baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
    this.maxRetries = 3;
    this.retryDelay = 1000; // 1 second
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    retryCount = 0
  ): Promise<T> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      
      const defaultOptions: RequestInit = {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      };

      const response = await fetch(url, defaultOptions);

      if (!response.ok) {
        const errorData: APIError = await response.json().catch(() => ({
          detail: `HTTP ${response.status}: ${response.statusText}`,
          status_code: response.status
        }));

        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (retryCount < this.maxRetries && this.isRetryableError(error)) {
        await this.delay(this.retryDelay * Math.pow(2, retryCount)); // Exponential backoff
        return this.makeRequest<T>(endpoint, options, retryCount + 1);
      }
      
      throw error;
    }
  }

  private isRetryableError(error: any): boolean {
    // Retry on network errors, 5xx server errors, and rate limiting
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      return true; // Network error
    }
    
    if (error.message && error.message.includes('HTTP')) {
      const statusCode = parseInt(error.message.match(/HTTP (\d+)/)?.[1] || '0');
      return statusCode >= 500 || statusCode === 429; // Server error or rate limit
    }
    
    return false;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get the base URL for API calls
   */
  getBaseURL(): string {
    return this.baseURL;
  }

  /**
   * Create a new PRD session
   */
  async createSession(userId: string, idea: string): Promise<CreateSessionResponse> {
    const payload: CreateSessionRequest = { user_id: userId, idea };
    console.log('Creating session with payload:', payload);
    
    const response = await this.makeRequest<CreateSessionResponse>('/sessions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    
    console.log('Raw API response:', response);
    return response;
  }

  async sendMessage(sessionId: string, message: string): Promise<MessageResponse> {
    return this.makeRequest<MessageResponse>(`/sessions/${sessionId}/message`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  /**
   * Get streaming response for a message
   * This is a GET request with message as query parameter
   * Returns raw response text for SSE parsing
   */
  async getStreamResponse(sessionId: string, message: string): Promise<string> {
    const encodedMessage = encodeURIComponent(message);
    const url = `${this.baseURL}/sessions/${sessionId}/stream?message=${encodedMessage}`;
    
    try {
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Streaming failed: ${response.status} ${response.statusText}`);
      }
      
      // Return raw response text for SSE parsing
      const responseText = await response.text();
      console.log('Raw stream response:', responseText);
      return responseText;
    } catch (error) {
      console.error('Failed to get stream response:', error);
      throw error;
    }
  }

  async getPRD(sessionId: string): Promise<PRDResponse> {
    return this.makeRequest<PRDResponse>(`/sessions/${sessionId}/prd`);
  }

  // Project Management
  async getSession(sessionId: string): Promise<Session> {
    // Since there's no direct GET /sessions/{id} endpoint, we'll use the PRD endpoint
    // to get session information
    const prdResponse = await this.getPRD(sessionId);
    return {
      session_id: sessionId,
      user_id: 'current_user', // This would come from auth context
      status: prdResponse.status,
      message: 'Session retrieved successfully',
      stage: prdResponse.current_stage as any,
      needs_input: false, // This would be determined by the current state
      current_section: prdResponse.current_section,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  // Export & Versions
  async exportPRD(sessionId: string): Promise<ExportResponse> {
    return this.makeRequest<ExportResponse>(`/sessions/${sessionId}/export`, {
      method: 'POST',
    });
  }

  async refinePRD(sessionId: string): Promise<RefineResponse> {
    return this.makeRequest<RefineResponse>(`/sessions/${sessionId}/refine`, {
      method: 'POST',
    });
  }

  async listVersions(sessionId: string): Promise<VersionResponse> {
    return this.makeRequest<VersionResponse>(`/sessions/${sessionId}/versions`);
  }

  async getVersion(sessionId: string, versionId: string): Promise<SingleVersionResponse> {
    return this.makeRequest<SingleVersionResponse>(`/sessions/${sessionId}/versions/${versionId}`);
  }

  // Utility method to check if API is available
  async healthCheck(): Promise<boolean> {
    try {
      await this.makeRequest('/sessions', { method: 'OPTIONS' });
      return true;
    } catch {
      return false;
    }
  }
}

// Create and export a singleton instance
export const apiService = new APIService();

// Export the class for testing purposes
export default APIService;
