import { useState, useEffect, useCallback, useRef } from 'react';
import { PRDResponse, PRDSection } from '@/types';
import { PRDService, PRDProgress, createPRDService } from '@/services/prdService';

export interface UsePRDReturn {
  prd: PRDResponse | null;
  progress: PRDProgress;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refreshPRD: () => Promise<void>;
  exportPRD: () => Promise<void>;
  refinePRD: () => Promise<void>;
  updateSectionContent: (sectionId: string, content: string) => void;
  getSectionById: (sectionId: string) => PRDSection | undefined;
  getSectionsByStatus: (status: 'pending' | 'in_progress' | 'completed') => PRDSection[];
}

export function usePRD(sessionId: string | null): UsePRDReturn {
  const [prd, setPrd] = useState<PRDResponse | null>(null);
  const [progress, setProgress] = useState<PRDProgress>({
    totalSections: 0,
    completedSections: 0,
    inProgressSections: 0,
    pendingSections: 0,
    completionPercentage: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  const prdServiceRef = useRef<PRDService | null>(null);

  // Initialize PRD service when sessionId changes
  useEffect(() => {
    if (sessionId) {
      prdServiceRef.current = createPRDService(sessionId);
      
      // Set up listeners for PRD updates
      if (prdServiceRef.current) {
        const listenerId = 'usePRD-hook';
        
        prdServiceRef.current.addPRDUpdateListener(listenerId, (updatedPRD) => {
          setPrd(updatedPRD);
          setLastUpdated(new Date());
          setError(null);
        });
        
        prdServiceRef.current.addProgressListener(listenerId, (updatedProgress) => {
          setProgress(updatedProgress);
        });
      }
    }

    return () => {
      if (prdServiceRef.current) {
        prdServiceRef.current.cleanup();
      }
    };
  }, [sessionId]);

  // Initial PRD fetch
  useEffect(() => {
    if (sessionId && prdServiceRef.current) {
      refreshPRD();
    }
  }, [sessionId]);

  // Refresh PRD content
  const refreshPRD = useCallback(async () => {
    if (!prdServiceRef.current || !sessionId) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await prdServiceRef.current.getPRD();
      setPrd(response);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to refresh PRD:', error);
      setError('Failed to load PRD content. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  // Export PRD
  const exportPRD = useCallback(async () => {
    if (!prdServiceRef.current || !sessionId) {
      return;
    }

    try {
      const response = await prdServiceRef.current.exportPRD();
      console.log('PRD exported:', response);
      // Handle export success (e.g., download file, show success message)
    } catch (error) {
      console.error('Failed to export PRD:', error);
      setError('Failed to export PRD. Please try again.');
    }
  }, [sessionId]);

  // Refine PRD
  const refinePRD = useCallback(async () => {
    if (!prdServiceRef.current || !sessionId) {
      return;
    }

    try {
      const response = await prdServiceRef.current.refinePRD();
      console.log('PRD refinement triggered:', response);
      // Handle refinement success
    } catch (error) {
      console.error('Failed to refine PRD:', error);
      setError('Failed to refine PRD. Please try again.');
    }
  }, [sessionId]);

  // Update section content locally
  const updateSectionContent = useCallback((sectionId: string, content: string) => {
    if (!prd) return;

    setPrd(prevPRD => {
      if (!prevPRD) return prevPRD;

      const updatedSections = prevPRD.sections?.map(section =>
        section.id === sectionId
          ? { ...section, content, status: 'completed' as const }
          : section
      ) || [];

      return {
        ...prevPRD,
        sections: updatedSections
      };
    });

    // Update progress
    setProgress(prevProgress => {
      const updatedProgress = { ...prevProgress };
      // Recalculate based on updated content
      // This is a simplified calculation - in practice, you might want to recalculate from the full PRD
      return updatedProgress;
    });
  }, [prd]);

  // Get section by ID
  const getSectionById = useCallback((sectionId: string): PRDSection | undefined => {
    if (!prd || !prdServiceRef.current) return undefined;
    return prdServiceRef.current.getSectionById(prd, sectionId);
  }, [prd]);

  // Get sections by status
  const getSectionsByStatus = useCallback((status: 'pending' | 'in_progress' | 'completed'): PRDSection[] => {
    if (!prd || !prdServiceRef.current) return [];
    return prdServiceRef.current.getSectionsByStatus(prd, status);
  }, [prd]);

  // Auto-refresh PRD every 30 seconds when streaming
  useEffect(() => {
    if (!sessionId) return;

    const interval = setInterval(() => {
      // Only auto-refresh if we're not currently loading and have a session
      if (!isLoading && prdServiceRef.current) {
        refreshPRD();
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [sessionId, isLoading, refreshPRD]);

  return {
    prd,
    progress,
    isLoading,
    error,
    lastUpdated,
    refreshPRD,
    exportPRD,
    refinePRD,
    updateSectionContent,
    getSectionById,
    getSectionsByStatus,
  };
}
