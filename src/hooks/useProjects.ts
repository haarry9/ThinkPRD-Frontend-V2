import { useState, useEffect, useCallback, useRef } from 'react';
import { Session } from '@/types';
import { 
  ProjectsService, 
  ProjectFilters, 
  ProjectSort, 
  projectsService 
} from '@/services/projectsService';

export interface UseProjectsReturn {
  projects: Session[];
  isLoading: boolean;
  error: string | null;
  filters: ProjectFilters;
  sort: ProjectSort;
  totalCount: number;
  searchQuery: string;
  refreshProjects: () => Promise<void>;
  searchProjects: (query: string) => Promise<void>;
  applyFilters: (filters: Partial<ProjectFilters>) => void;
  applySort: (sort: Partial<ProjectSort>) => void;
  clearFilters: () => void;
  deleteProject: (projectId: string) => Promise<void>;
  duplicateProject: (projectId: string) => Promise<void>;
}

export function useProjects(): UseProjectsReturn {
  const [projects, setProjects] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<ProjectFilters>({});
  const [sort, setSort] = useState<ProjectSort>({
    field: 'updated_at',
    direction: 'desc'
  });
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const projectsServiceRef = useRef<ProjectsService>(projectsService);

  // Initialize projects service listeners
  useEffect(() => {
    const listenerId = 'useProjects-hook';
    
    projectsServiceRef.current.addProjectsUpdateListener(listenerId, (updatedProjects) => {
      setProjects(updatedProjects);
      setTotalCount(updatedProjects.length);
      setError(null);
    });

    return () => {
      projectsServiceRef.current.removeProjectsUpdateListener(listenerId);
    };
  }, []);

  // Initial projects fetch
  useEffect(() => {
    refreshProjects();
  }, [filters, sort]);

  // Refresh projects
  const refreshProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await projectsServiceRef.current.listProjects(filters, sort);
      setProjects(response);
      setTotalCount(response.length);
    } catch (error) {
      console.error('Failed to refresh projects:', error);
      setError('Failed to load projects. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [filters, sort]);

  // Search projects
  const searchProjects = useCallback(async (query: string) => {
    setSearchQuery(query);
    
    if (!query.trim()) {
      // If search is empty, refresh with current filters
      await refreshProjects();
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await projectsServiceRef.current.searchProjects(query);
      setProjects(response);
      setTotalCount(response.length);
    } catch (error) {
      console.error('Failed to search projects:', error);
      setError('Failed to search projects. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [refreshProjects]);

  // Apply filters
  const applyFilters = useCallback((newFilters: Partial<ProjectFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Apply sorting
  const applySort = useCallback((newSort: Partial<ProjectSort>) => {
    setSort(prev => ({ ...prev, ...newSort }));
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters({});
    setSearchQuery('');
    setSort({ field: 'updated_at', direction: 'desc' });
  }, []);

  // Delete project
  const deleteProject = useCallback(async (projectId: string) => {
    try {
      await projectsServiceRef.current.deleteProject(projectId);
      // Refresh projects after deletion
      await refreshProjects();
    } catch (error) {
      console.error('Failed to delete project:', error);
      setError('Failed to delete project. Please try again.');
    }
  }, [refreshProjects]);

  // Duplicate project
  const duplicateProject = useCallback(async (projectId: string) => {
    try {
      const duplicatedProject = await projectsServiceRef.current.duplicateProject(projectId);
      if (duplicatedProject) {
        // Refresh projects after duplication
        await refreshProjects();
      }
    } catch (error) {
      console.error('Failed to duplicate project:', error);
      setError('Failed to duplicate project. Please try again.');
    }
  }, [refreshProjects]);

  return {
    projects,
    isLoading,
    error,
    filters,
    sort,
    totalCount,
    searchQuery,
    refreshProjects,
    searchProjects,
    applyFilters,
    applySort,
    clearFilters,
    deleteProject,
    duplicateProject,
  };
}
