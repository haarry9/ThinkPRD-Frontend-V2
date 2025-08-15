import { apiService } from './api';
import { Session, Version, APIError } from '@/types';

export interface ProjectFilters {
  search?: string;
  status?: 'all' | 'active' | 'completed' | 'draft';
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface ProjectSort {
  field: 'created_at' | 'updated_at' | 'name' | 'progress';
  direction: 'asc' | 'desc';
}

export interface ProjectsState {
  projects: Session[];
  isLoading: boolean;
  error: string | null;
  filters: ProjectFilters;
  sort: ProjectSort;
  totalCount: number;
}

export class ProjectsService {
  private updateCallbacks: Map<string, (projects: Session[]) => void> = new Map();

  constructor() {}

  /**
   * List all user sessions/projects
   */
  async listProjects(filters?: ProjectFilters, sort?: ProjectSort): Promise<Session[]> {
    try {
      // For now, we'll return an empty array since the backend doesn't have a list sessions endpoint yet
      // In the future, this would call: const response = await apiService.listSessions(filters, sort);
      
      // Mock implementation for now - in real implementation, this would fetch from backend
      const mockProjects: Session[] = [
        {
          id: 'session-1',
          user_id: 'user-1',
          idea: 'AI-powered task management app',
          status: 'active',
          created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          updated_at: new Date().toISOString(),
          metadata: {
            thinking_lens_status: {
              discovery: true,
              user_journey: true,
              metrics: false,
              gtm: false,
              risks: false,
            },
            file_count: 3,
            total_iterations: 2,
          }
        },
        {
          id: 'session-2',
          user_id: 'user-1',
          idea: 'Smart home automation system',
          status: 'completed',
          created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
          updated_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          metadata: {
            thinking_lens_status: {
              discovery: true,
              user_journey: true,
              metrics: true,
              gtm: true,
              risks: true,
            },
            file_count: 5,
            total_iterations: 4,
          }
        }
      ];

      // Apply filters if provided
      let filteredProjects = mockProjects;
      if (filters) {
        filteredProjects = this.applyFilters(mockProjects, filters);
      }

      // Apply sorting if provided
      if (sort) {
        filteredProjects = this.applySorting(filteredProjects, sort);
      }

      // Notify listeners of projects update
      this.notifyProjectsUpdate(filteredProjects);

      return filteredProjects;
    } catch (error) {
      console.error('Failed to list projects:', error);
      throw error;
    }
  }

  /**
   * Get a specific project/session by ID
   */
  async getProject(projectId: string): Promise<Session | null> {
    try {
      // For now, we'll return null since the backend doesn't have a get session endpoint yet
      // In the future, this would call: const response = await apiService.getSession(projectId);
      
      // Mock implementation
      const mockProjects = await this.listProjects();
      return mockProjects.find(p => p.id === projectId) || null;
    } catch (error) {
      console.error('Failed to get project:', error);
      throw error;
    }
  }

  /**
   * Search projects by query
   */
  async searchProjects(query: string): Promise<Session[]> {
    try {
      const allProjects = await this.listProjects();
      return this.applyFilters(allProjects, { search: query });
    } catch (error) {
      console.error('Failed to search projects:', error);
      throw error;
    }
  }

  /**
   * Get project versions
   */
  async getProjectVersions(projectId: string): Promise<Version[]> {
    try {
      // For now, we'll return mock versions since the backend doesn't have this endpoint yet
      // In the future, this would call: const response = await apiService.listVersions(projectId);
      
      const mockVersions: Version[] = [
        {
          version: '1.0.0',
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          changes: 'Initial PRD creation'
        },
        {
          version: '1.1.0',
          timestamp: new Date(Date.now() - 43200000).toISOString(),
          changes: 'Added technical requirements section'
        }
      ];

      return mockVersions;
    } catch (error) {
      console.error('Failed to get project versions:', error);
      throw error;
    }
  }

  /**
   * Delete a project/session
   */
  async deleteProject(projectId: string): Promise<boolean> {
    try {
      // For now, we'll return true since the backend doesn't have a delete endpoint yet
      // In the future, this would call: await apiService.deleteSession(projectId);
      
      console.log(`Project ${projectId} deleted`);
      return true;
    } catch (error) {
      console.error('Failed to delete project:', error);
      throw error;
    }
  }

  /**
   * Duplicate a project/session
   */
  async duplicateProject(projectId: string): Promise<Session | null> {
    try {
      const originalProject = await this.getProject(projectId);
      if (!originalProject) return null;

      // Create a duplicate with new ID and timestamp
      const duplicatedProject: Session = {
        ...originalProject,
        id: `session-${Date.now()}`,
        idea: `${originalProject.idea} (Copy)`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        metadata: {
          ...originalProject.metadata,
          total_iterations: 0,
        }
      };

      return duplicatedProject;
    } catch (error) {
      console.error('Failed to duplicate project:', error);
      throw error;
    }
  }

  /**
   * Apply filters to projects
   */
  private applyFilters(projects: Session[], filters: ProjectFilters): Session[] {
    let filtered = projects;

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(project =>
        project.idea.toLowerCase().includes(searchLower) ||
        project.status.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter(project => project.status === filters.status);
    }

    // Date range filter
    if (filters.dateRange) {
      filtered = filtered.filter(project => {
        const projectDate = new Date(project.created_at);
        return projectDate >= filters.dateRange!.start && projectDate <= filters.dateRange!.end;
      });
    }

    return filtered;
  }

  /**
   * Apply sorting to projects
   */
  private applySorting(projects: Session[], sort: ProjectSort): Session[] {
    const sorted = [...projects];

    sorted.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sort.field) {
        case 'created_at':
        case 'updated_at':
          aValue = new Date(a[sort.field]);
          bValue = new Date(b[sort.field]);
          break;
        case 'name':
          aValue = a.idea.toLowerCase();
          bValue = b.idea.toLowerCase();
          break;
        case 'progress':
          aValue = this.calculateProgress(a);
          bValue = this.calculateProgress(b);
          break;
        default:
          return 0;
      }

      if (sort.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return sorted;
  }

  /**
   * Calculate project progress based on thinking lens status
   */
  private calculateProgress(project: Session): number {
    const statuses = Object.values(project.metadata.thinking_lens_status);
    const completed = statuses.filter(status => status).length;
    return Math.round((completed / statuses.length) * 100);
  }

  /**
   * Add projects update listener
   */
  addProjectsUpdateListener(id: string, callback: (projects: Session[]) => void): void {
    this.updateCallbacks.set(id, callback);
  }

  /**
   * Remove projects update listener
   */
  removeProjectsUpdateListener(id: string): void {
    this.updateCallbacks.delete(id);
  }

  /**
   * Notify all projects update listeners
   */
  private notifyProjectsUpdate(projects: Session[]): void {
    this.updateCallbacks.forEach(callback => {
      try {
        callback(projects);
      } catch (error) {
        console.error('Error in projects update listener:', error);
      }
    });
  }

  /**
   * Clean up listeners
   */
  cleanup(): void {
    this.updateCallbacks.clear();
  }
}

// Export a singleton instance
export const projectsService = new ProjectsService();
