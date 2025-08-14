export interface Project {
  id: string;
  name: string;
  initial_idea: string;
  updated_at: string;
  current_version: string;
  metadata: {
    thinking_lens_status: {
      discovery: boolean;
      user_journey: boolean;
      metrics: boolean;
      gtm: boolean;
      risks: boolean;
    };
    file_count: number;
    total_iterations: number;
  };
}

export interface Version {
  version: string;
  timestamp: string;
  changes: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface QuestionPlanItem {
  id: string;
  section: string;
  question: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  bio?: string;
  phone?: string;
}

export type AttachmentStatus = 'idle' | 'uploading' | 'indexing' | 'ready' | 'error';

export interface WorkspaceFile {
  name: string;
  type: 'prd' | 'flowchart' | 'source';
  content?: string;
}