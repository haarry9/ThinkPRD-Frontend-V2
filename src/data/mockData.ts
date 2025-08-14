import { Project, Version, ChatMessage, QuestionPlanItem } from '@/types';

export const mockProjects: Project[] = [
  {
    id: '1',
    name: 'AI-Powered Task Manager',
    initial_idea: 'Create a smart task management app that uses AI to prioritize and categorize tasks automatically',
    updated_at: '2024-01-15T10:30:00Z',
    current_version: 'v1.2',
    metadata: {
      thinking_lens_status: {
        discovery: true,
        user_journey: true,
        metrics: true,
        gtm: false,
        risks: true
      },
      file_count: 8,
      total_iterations: 12
    }
  },
  {
    id: '2',
    name: 'Social Learning Platform',
    initial_idea: 'Build a platform where students can collaborate on learning projects with video calls and shared whiteboards',
    updated_at: '2024-01-14T16:45:00Z',
    current_version: 'v2.0',
    metadata: {
      thinking_lens_status: {
        discovery: true,
        user_journey: true,
        metrics: false,
        gtm: true,
        risks: false
      },
      file_count: 15,
      total_iterations: 8
    }
  },
  {
    id: '3',
    name: 'Smart Home Dashboard',
    initial_idea: 'Central dashboard for controlling all smart home devices with voice commands and automation rules',
    updated_at: '2024-01-13T09:15:00Z',
    current_version: 'v1.0',
    metadata: {
      thinking_lens_status: {
        discovery: true,
        user_journey: false,
        metrics: false,
        gtm: false,
        risks: true
      },
      file_count: 5,
      total_iterations: 3
    }
  }
];

export const mockVersions: Version[] = [
  {
    version: 'v1.2',
    timestamp: '2024-01-15T10:30:00Z',
    changes: 'Added advanced AI prioritization algorithms and user preference learning'
  },
  {
    version: 'v1.1',
    timestamp: '2024-01-12T14:20:00Z',
    changes: 'Improved task categorization and added calendar integration'
  },
  {
    version: 'v1.0',
    timestamp: '2024-01-10T08:45:00Z',
    changes: 'Initial PRD with core features and user personas'
  }
];

export const mockChatMessages: ChatMessage[] = [
  {
    id: '1',
    role: 'assistant',
    content: 'I\'ve generated your initial PRD based on your idea. The document includes user personas, core features, and technical requirements. What would you like to refine first?',
    timestamp: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    role: 'user',
    content: 'Can you add more details about the AI prioritization algorithm?',
    timestamp: '2024-01-15T10:32:00Z'
  },
  {
    id: '3',
    role: 'assistant',
    content: 'I\'ll enhance the AI prioritization section with technical details about machine learning models, training data requirements, and performance metrics. Let me update the PRD...',
    timestamp: '2024-01-15T10:33:00Z'
  }
];

export const mockQuestionPlan: QuestionPlanItem[] = [
  {
    id: '1',
    section: 'User Discovery',
    question: 'Who are the primary users and what are their main pain points with current task management solutions?'
  },
  {
    id: '2',
    section: 'Core Features',
    question: 'What are the must-have features versus nice-to-have features for the MVP?'
  },
  {
    id: '3',
    section: 'Technical Architecture',
    question: 'What AI/ML technologies will be used for task prioritization and categorization?'
  },
  {
    id: '4',
    section: 'Success Metrics',
    question: 'How will you measure user engagement and task completion efficiency?'
  }
];

export const mockPRDContent = `# AI-Powered Task Manager PRD

## Overview
An intelligent task management application that leverages AI to automatically prioritize, categorize, and organize tasks based on user behavior patterns and preferences.

## User Personas

### Primary User: Busy Professional
- **Demographics**: 25-45 years old, knowledge worker
- **Pain Points**: Overwhelmed by task volume, difficulty prioritizing
- **Goals**: Increase productivity, reduce decision fatigue

### Secondary User: Project Manager
- **Demographics**: 30-50 years old, manages teams
- **Pain Points**: Coordinating multiple projects, tracking progress
- **Goals**: Better team coordination, clear project visibility

## Core Features

### 1. AI-Powered Prioritization
- Smart algorithm analyzes task urgency, importance, and user patterns
- Machine learning model trained on user completion history
- Real-time priority adjustments based on deadlines and dependencies

### 2. Intelligent Categorization
- Automatic task categorization using NLP
- Custom category learning from user behavior
- Smart tagging and project association

### 3. Personalized Dashboard
- Adaptive interface based on user preferences
- Contextual task recommendations
- Progress tracking and analytics

## Technical Requirements

### Backend
- Node.js with Express framework
- PostgreSQL for data persistence
- Redis for caching and session management
- Python microservices for AI/ML processing

### AI/ML Stack
- TensorFlow for priority prediction models
- spaCy for natural language processing
- scikit-learn for user behavior analysis

### Frontend
- React with TypeScript
- Real-time updates via WebSocket
- Progressive Web App capabilities

## Success Metrics

### User Engagement
- Daily active users
- Task completion rates
- Time spent in application

### AI Performance
- Prediction accuracy for task priorities
- User satisfaction with recommendations
- Model training efficiency

## Timeline
- **Phase 1** (Months 1-2): Core task management
- **Phase 2** (Months 3-4): AI prioritization
- **Phase 3** (Months 5-6): Advanced analytics

## Risks & Mitigation
- **Risk**: AI model accuracy
- **Mitigation**: Extensive user testing and feedback loops
`;

export const mockFlowchartContent = `graph TD
    A[User Opens App] --> B{First Time User?}
    B -->|Yes| C[Onboarding Flow]
    B -->|No| D[Dashboard]
    
    C --> E[Setup Preferences]
    E --> F[Connect Calendars]
    F --> D
    
    D --> G[View Tasks]
    G --> H{Action?}
    
    H -->|Add Task| I[Task Creation]
    H -->|Edit Task| J[Task Editor]
    H -->|Complete Task| K[Mark Complete]
    H -->|AI Suggest| L[AI Recommendations]
    
    I --> M[AI Categorization]
    M --> N[AI Prioritization]
    N --> D
    
    J --> O[Update Task]
    O --> N
    
    K --> P[Update Analytics]
    P --> D
    
    L --> Q[Apply Suggestion]
    Q --> D`;

export const mockSchemaContent = `# Database Schema

## Users Table
\`\`\`sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
\`\`\`

## Tasks Table
\`\`\`sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  priority_score DECIMAL(3,2),
  category VARCHAR(100),
  due_date TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
\`\`\`

## AI Models Table
\`\`\`sql
CREATE TABLE ai_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  model_type VARCHAR(50) NOT NULL,
  model_data JSONB,
  accuracy_score DECIMAL(5,4),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
\`\`\`

## User Preferences Table
\`\`\`sql
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  preference_key VARCHAR(100) NOT NULL,
  preference_value JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
\`\`\``;