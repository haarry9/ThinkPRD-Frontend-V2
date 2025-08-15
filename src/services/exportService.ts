import { apiService } from './api';
import { ExportResponse, RefineResponse, APIError } from '@/types';

export interface ExportOptions {
  format: 'markdown' | 'pdf' | 'docx';
  includeMetadata?: boolean;
  includeVersions?: boolean;
  customStyling?: boolean;
}

export interface ExportProgress {
  status: 'preparing' | 'generating' | 'compressing' | 'complete' | 'error';
  progress: number;
  message: string;
  downloadUrl?: string;
}

export interface ExportState {
  isExporting: boolean;
  progress: ExportProgress | null;
  error: string | null;
  lastExport: ExportResponse | null;
}

export class ExportService {
  private sessionId: string;
  private exportCallbacks: Map<string, (progress: ExportProgress) => void> = new Map();

  constructor(sessionId: string) {
    this.sessionId = sessionId;
  }

  /**
   * Export PRD with specified options
   */
  async exportPRD(options: ExportOptions): Promise<ExportResponse> {
    try {
      const response = await apiService.exportPRD(this.sessionId);
      
      // Simulate export progress for better UX
      this.simulateExportProgress();
      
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
      
      // Notify listeners of refinement start
      this.notifyExportProgress({
        status: 'preparing',
        progress: 0,
        message: 'Starting PRD refinement...'
      });
      
      return response;
    } catch (error) {
      console.error('Failed to refine PRD:', error);
      throw error;
    }
  }

  /**
   * Download exported file
   */
  async downloadExport(exportResponse: ExportResponse): Promise<void> {
    try {
      // In a real implementation, this would handle file download
      // For now, we'll simulate the download process
      
      this.notifyExportProgress({
        status: 'compressing',
        progress: 75,
        message: 'Preparing download...'
      });

      // Simulate download delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      this.notifyExportProgress({
        status: 'complete',
        progress: 100,
        message: 'Download ready!',
        downloadUrl: exportResponse.download_url
      });

      // Trigger actual download
      if (exportResponse.download_url) {
        this.triggerDownload(exportResponse.download_url, exportResponse.filename);
      }
    } catch (error) {
      console.error('Failed to download export:', error);
      this.notifyExportProgress({
        status: 'error',
        progress: 0,
        message: 'Download failed. Please try again.'
      });
      throw error;
    }
  }

  /**
   * Trigger file download
   */
  private triggerDownload(url: string, filename: string): void {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Simulate export progress for better UX
   */
  private async simulateExportProgress(): Promise<void> {
    const steps = [
      { status: 'preparing' as const, progress: 0, message: 'Preparing export...' },
      { status: 'generating' as const, progress: 25, message: 'Generating content...' },
      { status: 'generating' as const, progress: 50, message: 'Formatting document...' },
      { status: 'compressing' as const, progress: 75, message: 'Compressing file...' },
      { status: 'complete' as const, progress: 100, message: 'Export complete!' }
    ];

    for (const step of steps) {
      this.notifyExportProgress(step);
      await new Promise(resolve => setTimeout(resolve, 800));
    }
  }

  /**
   * Get export history for the session
   */
  async getExportHistory(): Promise<ExportResponse[]> {
    try {
      // For now, we'll return an empty array since the backend doesn't have this endpoint yet
      // In the future, this would call: const response = await apiService.getExportHistory(this.sessionId);
      
      return [];
    } catch (error) {
      console.error('Failed to get export history:', error);
      throw error;
    }
  }

  /**
   * Cancel ongoing export
   */
  async cancelExport(): Promise<boolean> {
    try {
      // For now, we'll return true since the backend doesn't have this endpoint yet
      // In the future, this would call: await apiService.cancelExport(this.sessionId);
      
      this.notifyExportProgress({
        status: 'error',
        progress: 0,
        message: 'Export cancelled'
      });
      
      return true;
    } catch (error) {
      console.error('Failed to cancel export:', error);
      throw error;
    }
  }

  /**
   * Add export progress listener
   */
  addProgressListener(id: string, callback: (progress: ExportProgress) => void): void {
    this.exportCallbacks.set(id, callback);
  }

  /**
   * Remove export progress listener
   */
  removeProgressListener(id: string): void {
    this.exportCallbacks.delete(id);
  }

  /**
   * Notify all progress listeners
   */
  private notifyExportProgress(progress: ExportProgress): void {
    this.exportCallbacks.forEach(callback => {
      try {
        callback(progress);
      } catch (error) {
        console.error('Error in export progress listener:', error);
      }
    });
  }

  /**
   * Clean up listeners
   */
  cleanup(): void {
    this.exportCallbacks.clear();
  }
}

// Export a factory function to create export services
export const createExportService = (sessionId: string): ExportService => {
  return new ExportService(sessionId);
};
