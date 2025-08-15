import { debounce, throttle } from 'lodash';

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export interface PerformanceMetrics {
  pageLoadTime: number;
  apiResponseTime: number;
  renderTime: number;
  memoryUsage: number;
  cacheHitRate: number;
}

export interface DebounceOptions {
  wait: number;
  leading?: boolean;
  trailing?: boolean;
}

export interface ThrottleOptions {
  wait: number;
  leading?: boolean;
  trailing?: boolean;
}

export class PerformanceService {
  private cache = new Map<string, CacheEntry<any>>();
  private metrics: PerformanceMetrics[] = [];
  private maxCacheSize = 100;
  private defaultTTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Cache data with TTL
   */
  setCache<T>(key: string, data: T, ttl: number = this.defaultTTL): void {
    // Clean up old entries if cache is full
    if (this.cache.size >= this.maxCacheSize) {
      this.cleanupCache();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  /**
   * Get cached data if not expired
   */
  getCache<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    // Check if entry is expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  /**
   * Clear expired cache entries
   */
  private cleanupCache(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clear all cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; hitRate: number } {
    return {
      size: this.cache.size,
      hitRate: this.calculateCacheHitRate()
    };
  }

  /**
   * Calculate cache hit rate
   */
  private calculateCacheHitRate(): number {
    // This is a simplified calculation
    // In a real implementation, you'd track actual hits vs misses
    return this.cache.size > 0 ? 0.8 : 0; // Mock 80% hit rate
  }

  /**
   * Create debounced function
   */
  createDebounced<T extends (...args: any[]) => any>(
    func: T,
    options: DebounceOptions
  ): T {
    return debounce(func, options.wait, {
      leading: options.leading,
      trailing: options.trailing
    }) as T;
  }

  /**
   * Create throttled function
   */
  createThrottled<T extends (...args: any[]) => any>(
    func: T,
    options: ThrottleOptions
  ): T {
    return throttle(func, options.wait, {
      leading: options.leading,
      trailing: options.trailing
    }) as T;
  }

  /**
   * Measure function execution time
   */
  async measureExecutionTime<T>(
    name: string,
    func: () => Promise<T>
  ): Promise<T> {
    const start = performance.now();
    
    try {
      const result = await func();
      const end = performance.now();
      const duration = end - start;
      
      this.recordMetric('apiResponseTime', duration);
      console.log(`⏱️ ${name} took ${duration.toFixed(2)}ms`);
      
      return result;
    } catch (error) {
      const end = performance.now();
      const duration = end - start;
      
      this.recordMetric('apiResponseTime', duration);
      console.error(`⏱️ ${name} failed after ${duration.toFixed(2)}ms:`, error);
      
      throw error;
    }
  }

  /**
   * Measure render time
   */
  measureRenderTime(componentName: string): () => void {
    const start = performance.now();
    
    return () => {
      const end = performance.now();
      const duration = end - start;
      
      this.recordMetric('renderTime', duration);
      console.log(`🎨 ${componentName} rendered in ${duration.toFixed(2)}ms`);
    };
  }

  /**
   * Record performance metric
   */
  private recordMetric(type: keyof PerformanceMetrics, value: number): void {
    this.metrics.push({
      pageLoadTime: type === 'pageLoadTime' ? value : 0,
      apiResponseTime: type === 'apiResponseTime' ? value : 0,
      renderTime: type === 'renderTime' ? value : 0,
      memoryUsage: type === 'memoryUsage' ? value : 0,
      cacheHitRate: type === 'cacheHitRate' ? value : 0
    });

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }
  }

  /**
   * Get performance metrics
   */
  getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  /**
   * Get average metrics
   */
  getAverageMetrics(): Partial<PerformanceMetrics> {
    if (this.metrics.length === 0) {
      return {};
    }

    const sums = this.metrics.reduce((acc, metric) => {
      Object.keys(metric).forEach(key => {
        const k = key as keyof PerformanceMetrics;
        acc[k] = (acc[k] || 0) + metric[k];
      });
      return acc;
    }, {} as Partial<PerformanceMetrics>);

    const averages: Partial<PerformanceMetrics> = {};
    Object.keys(sums).forEach(key => {
      const k = key as keyof PerformanceMetrics;
      averages[k] = sums[k]! / this.metrics.length;
    });

    return averages;
  }

  /**
   * Monitor memory usage
   */
  monitorMemoryUsage(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.recordMetric('memoryUsage', memory.usedJSHeapSize);
    }
  }

  /**
   * Start performance monitoring
   */
  startMonitoring(): void {
    // Monitor memory usage every 30 seconds
    setInterval(() => {
      this.monitorMemoryUsage();
    }, 30000);

    // Clean up cache every minute
    setInterval(() => {
      this.cleanupCache();
    }, 60000);
  }

  /**
   * Stop performance monitoring
   */
  stopMonitoring(): void {
    // Clear intervals if needed
    this.clearCache();
  }
}

// Export singleton instance
export const performanceService = new PerformanceService();

// Start monitoring automatically
performanceService.startMonitoring();
