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

// New types for API integration
export interface Session {
  session_id: string;
  user_id: string;
  status: 'success' | 'error';
  message: string;
  stage: 'init' | 'plan' | 'build' | 'assemble' | 'review' | 'export';
  needs_input: boolean;
  current_section?: string;
  created_at: string;
  updated_at: string;
}

export interface SessionConfig {
  session_id: string;
  user_id: string;
  created_at: string;
  current_section?: string;
  turn_counter: number;
}

export interface PRDSection {
  key: string;
  title: string;
  content: string;
  status: 'pending' | 'in_progress' | 'completed' | 'stale';
  completion_score: number;
  last_updated?: string;
  dependencies: string[];
  checklist_items: string[];
}

export interface PRDResponse {
  session_id: string;
  status: 'success' | 'error';
  normalized_idea: string;
  current_stage: string;
  current_section?: string;
  sections_completed: Record<string, PRDSection>;
  sections_in_progress: Record<string, PRDSection>;
  prd_snapshot: string;
  issues: string[];
  progress: string;
}

export interface MessageResponse {
  session_id: string;
  status: 'success' | 'error';
  message: string;
  stage: string;
  needs_input: boolean;
  current_section?: string;
}

export interface CreateSessionRequest {
  user_id: string;
  idea: string;
}

export interface CreateSessionResponse {
  session_id: string;
  status: 'success' | 'error';
  message: string;
  stage: string;
  needs_input: boolean;
}

export interface StreamResponse {
  session_id: string;
  status: 'success' | 'error';
  message?: string;
  stage?: string;
  current_section?: string;
  needs_input?: boolean;
  last_message?: string;
  error?: string;
  content?: string;
}

export interface ExportResponse {
  session_id: string;
  status: 'success' | 'error';
  format: string;
  content: string;
  filename: string;
  created_at: string;
}

export interface RefineResponse {
  session_id: string;
  status: 'success' | 'error';
  message: string;
  stage: string;
  needs_input: boolean;
}

export interface VersionResponse {
  status: 'success' | 'error';
  session_id: string;
  versions: Version[];
}

export interface SingleVersionResponse {
  status: 'success' | 'error';
  session_id: string;
  version: Version;
}

// API Error types
export interface APIError {
  detail: string;
  status_code: number;
}

// Update existing Project interface to match backend session structure
export interface SessionProject {
  id: string;
  name: string;
  initial_idea: string;
  updated_at: string;
  current_version: string;
  stage: string;
  current_section?: string;
  progress: string;
  sections_completed: Record<string, PRDSection>;
  sections_in_progress: Record<string, PRDSection>;
}