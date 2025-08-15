import { apiService } from './api';
import { PRDResponse, PRDSection, ExportResponse, RefineResponse, APIError } from '@/types';

export interface PRDProgress {
  totalSections: number;
  completedSections: number;
  inProgressSections: number;
  pendingSections: number;
  completionPercentage: number;
}

export interface PRDState {
  content: PRDResponse | null;
  isLoading: boolean;
  error: string | null;
  progress: PRDProgress;
  lastUpdated: Date | null;
}

export class PRDService {
  private sessionId: string;
  private updateCallbacks: Map<string, (prd: PRDResponse) => void> = new Map();
  private progressCallbacks: Map<string, (progress: PRDProgress) => void> = new Map();

  constructor(sessionId: string) {
    this.sessionId = sessionId;
  }

  /**
   * Fetch current PRD content
   */
  async getPRD(): Promise<PRDResponse> {
    try {
      const response = await apiService.getPRD(this.sessionId);
      
      // Notify listeners of PRD update
      this.notifyPRDUpdate(response);
      
      // Calculate and notify progress
      const progress = this.calculateProgress(response);
      this.notifyProgressUpdate(progress);
      
      return response;
    } catch (error) {
      console.error('Failed to fetch PRD:', error);
      throw error;
    }
  }

  /**
   * Export final PRD
   */
  async exportPRD(): Promise<ExportResponse> {
    try {
      const response = await apiService.exportPRD(this.sessionId);
      return response;
    } catch (error) {
      console.error('Failed to export PRD:', error);
      throw error;
    }
  }

  /**
   * Trigger PRD refinement
   */
  async refinePRD(): Promise<RefineResponse> {
    try {
      const response = await apiService.refinePRD(this.sessionId);
      return response;
    } catch (error) {
      console.error('Failed to refine PRD:', error);
      throw error;
    }
  }

  /**
   * Calculate progress based on PRD content
   */
  private calculateProgress(prd: PRDResponse): PRDProgress {
    const sections = prd.sections || [];
    const totalSections = sections.length;
    
    let completedSections = 0;
    let inProgressSections = 0;
    let pendingSections = 0;

    sections.forEach(section => {
      if (section.status === 'completed') {
        completedSections++;
      } else if (section.status === 'in_progress') {
        inProgressSections++;
      } else {
        pendingSections++;
      }
    });

    const completionPercentage = totalSections > 0 
      ? Math.round((completedSections / totalSections) * 100)
      : 0;

    return {
      totalSections,
      completedSections,
      inProgressSections,
      pendingSections,
      completionPercentage
    };
  }

  /**
   * Get section status based on content and completion
   */
  getSectionStatus(section: PRDSection): 'pending' | 'in_progress' | 'completed' {
    if (!section.content || section.content.trim() === '') {
      return 'pending';
    }
    
    if (section.status) {
      return section.status;
    }
    
    // Default to completed if content exists but no status
    return 'completed';
  }

  /**
   * Update section content (for local editing)
   */
  updateSectionContent(sectionId: string, content: string): void {
    // This would typically update local state
    // In a real implementation, you might want to sync with backend
    console.log(`Updating section ${sectionId} with content:`, content);
  }

  /**
   * Add PRD update listener
   */
  addPRDUpdateListener(id: string, callback: (prd: PRDResponse) => void): void {
    this.updateCallbacks.set(id, callback);
  }

  /**
   * Remove PRD update listener
   */
  removePRDUpdateListener(id: string): void {
    this.updateCallbacks.delete(id);
  }

  /**
   * Add progress update listener
   */
  addProgressListener(id: string, callback: (progress: PRDProgress) => void): void {
    this.progressCallbacks.set(id, callback);
  }

  /**
   * Remove progress update listener
   */
  removeProgressListener(id: string): void {
    this.progressCallbacks.delete(id);
  }

  /**
   * Notify all PRD update listeners
   */
  private notifyPRDUpdate(prd: PRDResponse): void {
    this.updateCallbacks.forEach(callback => {
      try {
        callback(prd);
      } catch (error) {
        console.error('Error in PRD update listener:', error);
      }
    });
  }

  /**
   * Notify all progress update listeners
   */
  private notifyProgressUpdate(progress: PRDProgress): void {
    this.progressCallbacks.forEach(callback => {
      try {
        callback(progress);
      } catch (error) {
        console.error('Error in progress update listener:', error);
      }
    });
  }

  /**
   * Refresh PRD content
   */
  async refreshPRD(): Promise<PRDResponse> {
    return this.getPRD();
  }

  /**
   * Get section by ID
   */
  getSectionById(prd: PRDResponse, sectionId: string): PRDSection | undefined {
    return prd.sections?.find(section => section.id === sectionId);
  }

  /**
   * Get sections by status
   */
  getSectionsByStatus(prd: PRDResponse, status: 'pending' | 'in_progress' | 'completed'): PRDSection[] {
    return prd.sections?.filter(section => this.getSectionStatus(section) === status) || [];
  }

  /**
   * Clean up listeners
   */
  cleanup(): void {
    this.updateCallbacks.clear();
    this.progressCallbacks.clear();
  }
}

// Export a factory function to create PRD services
export const createPRDService = (sessionId: string): PRDService => {
  return new PRDService(sessionId);
};
