import { apiService } from './api';
import { Version, VersionResponse, SingleVersionResponse, APIError } from '@/types';

export interface VersionComparison {
  version1: Version;
  version2: Version;
  differences: VersionDifference[];
  summary: string;
}

export interface VersionDifference {
  type: 'added' | 'removed' | 'modified';
  section: string;
  oldValue?: string;
  newValue?: string;
  description: string;
}

export interface VersionState {
  versions: Version[];
  currentVersion: Version | null;
  isLoading: boolean;
  error: string | null;
  isComparing: boolean;
}

export class VersionService {
  private sessionId: string;
  private versionCallbacks: Map<string, (versions: Version[]) => void> = new Map();

  constructor(sessionId: string) {
    this.sessionId = sessionId;
  }

  /**
   * List all versions for the session
   */
  async listVersions(): Promise<Version[]> {
    try {
      const response = await apiService.listVersions(this.sessionId);
      
      // Notify listeners of versions update
      this.notifyVersionsUpdate(response.versions);
      
      return response.versions;
    } catch (error) {
      console.error('Failed to list versions:', error);
      throw error;
    }
  }

  /**
   * Get specific version details
   */
  async getVersion(versionId: string): Promise<SingleVersionResponse> {
    try {
      const response = await apiService.getVersion(this.sessionId, versionId);
      return response;
    } catch (error) {
      console.error('Failed to get version:', error);
      throw error;
    }
  }

  /**
   * Compare two versions
   */
  async compareVersions(version1Id: string, version2Id: string): Promise<VersionComparison> {
    try {
      const [version1, version2] = await Promise.all([
        this.getVersion(version1Id),
        this.getVersion(version2Id)
      ]);

      // For now, we'll create a mock comparison since the backend doesn't have this endpoint yet
      // In the future, this would call: const response = await apiService.compareVersions(this.sessionId, version1Id, version2Id);
      
      const differences: VersionDifference[] = [
        {
          type: 'modified',
          section: 'Overview',
          oldValue: 'Initial overview content',
          newValue: 'Updated overview with new features',
          description: 'Overview section was updated with new feature descriptions'
        },
        {
          type: 'added',
          section: 'Technical Requirements',
          oldValue: undefined,
          newValue: 'New technical requirements section',
          description: 'Technical requirements section was added'
        }
      ];

      return {
        version1: version1.version,
        version2: version2.version,
        differences,
        summary: `Found ${differences.length} changes between versions`
      };
    } catch (error) {
      console.error('Failed to compare versions:', error);
      throw error;
    }
  }

  /**
   * Rollback to specific version
   */
  async rollbackToVersion(versionId: string): Promise<boolean> {
    try {
      // For now, we'll return true since the backend doesn't have this endpoint yet
      // In the future, this would call: await apiService.rollbackToVersion(this.sessionId, versionId);
      
      console.log(`Rolling back to version ${versionId}`);
      
      // Notify listeners of rollback
      this.notifyVersionsUpdate([]);
      
      return true;
    } catch (error) {
      console.error('Failed to rollback to version:', error);
      throw error;
    }
  }

  /**
   * Create a new version from current state
   */
  async createVersion(description: string): Promise<Version> {
    try {
      // For now, we'll create a mock version since the backend doesn't have this endpoint yet
      // In the future, this would call: const response = await apiService.createVersion(this.sessionId, description);
      
      const newVersion: Version = {
        version: `v${Date.now()}`,
        timestamp: new Date().toISOString(),
        changes: description
      };

      // Add to versions list
      const currentVersions = await this.listVersions();
      const updatedVersions = [newVersion, ...currentVersions];
      this.notifyVersionsUpdate(updatedVersions);

      return newVersion;
    } catch (error) {
      console.error('Failed to create version:', error);
      throw error;
    }
  }

  /**
   * Get version statistics
   */
  getVersionStats(versions: Version[]): {
    totalVersions: number;
    latestVersion: Version | null;
    oldestVersion: Version | null;
    averageTimeBetweenVersions: number;
  } {
    if (versions.length === 0) {
      return {
        totalVersions: 0,
        latestVersion: null,
        oldestVersion: null,
        averageTimeBetweenVersions: 0
      };
    }

    const sortedVersions = [...versions].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const latestVersion = sortedVersions[0];
    const oldestVersion = sortedVersions[sortedVersions.length - 1];

    let totalTime = 0;
    for (let i = 1; i < sortedVersions.length; i++) {
      const timeDiff = new Date(sortedVersions[i - 1].timestamp).getTime() - 
                      new Date(sortedVersions[i].timestamp).getTime();
      totalTime += timeDiff;
    }

    const averageTimeBetweenVersions = versions.length > 1 ? totalTime / (versions.length - 1) : 0;

    return {
      totalVersions: versions.length,
      latestVersion,
      oldestVersion,
      averageTimeBetweenVersions
    };
  }

  /**
   * Get version timeline
   */
  getVersionTimeline(versions: Version[]): Array<{
    version: Version;
    position: number;
    timeFromStart: number;
    timeFromPrevious: number;
  }> {
    if (versions.length === 0) return [];

    const sortedVersions = [...versions].sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    const startTime = new Date(sortedVersions[0].timestamp).getTime();

    return sortedVersions.map((version, index) => {
      const currentTime = new Date(version.timestamp).getTime();
      const timeFromStart = currentTime - startTime;
      const timeFromPrevious = index > 0 
        ? currentTime - new Date(sortedVersions[index - 1].timestamp).getTime()
        : 0;

      return {
        version,
        position: index + 1,
        timeFromStart,
        timeFromPrevious
      };
    });
  }

  /**
   * Add versions update listener
   */
  addVersionsUpdateListener(id: string, callback: (versions: Version[]) => void): void {
    this.versionCallbacks.set(id, callback);
  }

  /**
   * Remove versions update listener
   */
  removeVersionsUpdateListener(id: string): void {
    this.versionCallbacks.delete(id);
  }

  /**
   * Notify all versions update listeners
   */
  private notifyVersionsUpdate(versions: Version[]): void {
    this.versionCallbacks.forEach(callback => {
      try {
        callback(versions);
      } catch (error) {
        console.error('Error in versions update listener:', error);
      }
    });
  }

  /**
   * Clean up listeners
   */
  cleanup(): void {
    this.versionCallbacks.clear();
  }
}

// Export a factory function to create version services
export const createVersionService = (sessionId: string): VersionService => {
  return new VersionService(sessionId);
};
