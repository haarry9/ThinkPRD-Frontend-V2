import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  Database, 
  Clock, 
  RefreshCw, 
  Trash2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { performanceService, PerformanceMetrics } from '@/services/performanceService';

interface PerformanceMonitorProps {
  showDetails?: boolean;
  className?: string;
}

export function PerformanceMonitor({ showDetails = false, className = '' }: PerformanceMonitorProps) {
  const [metrics, setMetrics] = useState<PerformanceMetrics[]>([]);
  const [cacheStats, setCacheStats] = useState({ size: 0, hitRate: 0 });
  const [isExpanded, setIsExpanded] = useState(showDetails);

  useEffect(() => {
    const updateMetrics = () => {
      setMetrics(performanceService.getMetrics());
      setCacheStats(performanceService.getCacheStats());
    };

    // Update metrics every 5 seconds
    const interval = setInterval(updateMetrics, 5000);
    updateMetrics(); // Initial update

    return () => clearInterval(interval);
  }, []);

  const averageMetrics = performanceService.getAverageMetrics();

  const formatTime = (ms: number): string => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}m`;
  };

  const formatMemory = (bytes: number): string => {
    if (bytes < 1024) return `${bytes.toFixed(0)}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)}GB`;
  };

  const getPerformanceColor = (value: number, threshold: number): string => {
    if (value <= threshold) return 'text-green-600';
    if (value <= threshold * 1.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceIcon = (value: number, threshold: number) => {
    if (value <= threshold) return <ChevronUp className="h-4 w-4 text-green-600" />;
    if (value <= threshold * 1.5) return <ChevronDown className="h-4 w-4 text-yellow-600" />;
    return <ChevronDown className="h-4 w-4 text-red-600" />;
  };

  const handleClearCache = () => {
    performanceService.clearCache();
    setCacheStats(performanceService.getCacheStats());
  };

  const handleRefreshMetrics = () => {
    setMetrics(performanceService.getMetrics());
    setCacheStats(performanceService.getCacheStats());
  };

  if (!isExpanded) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Performance
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(true)}
              className="h-6 w-6 p-0"
            >
              <RefreshCw className="h-3 w-3" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-between text-sm">
            <span>Cache: {cacheStats.size} items</span>
            <Badge variant="outline" className="text-xs">
              {cacheStats.hitRate.toFixed(1)}% hit
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Performance Monitor
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshMetrics}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExpanded(false)}
              className="h-8 w-8 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Cache Statistics */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <Database className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Cache</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Size:</span>
                  <span className="font-mono">{cacheStats.size}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Hit Rate:</span>
                  <span className="font-mono">{cacheStats.hitRate.toFixed(1)}%</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearCache}
                  className="w-full h-7 text-xs"
                >
                  Clear Cache
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <Database className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">Memory</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Usage:</span>
                  <span className="font-mono">
                    {averageMetrics.memoryUsage ? formatMemory(averageMetrics.memoryUsage) : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Status:</span>
                  <Badge variant="outline" className="text-xs">
                    {averageMetrics.memoryUsage && averageMetrics.memoryUsage > 100 * 1024 * 1024 ? 'High' : 'Normal'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Performance Metrics</h4>
          
          {/* API Response Time */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-green-600" />
                API Response Time
              </span>
              <span className={`font-mono ${getPerformanceColor(averageMetrics.apiResponseTime || 0, 1000)}`}>
                {averageMetrics.apiResponseTime ? formatTime(averageMetrics.apiResponseTime) : 'N/A'}
              </span>
            </div>
            {averageMetrics.apiResponseTime && (
              <Progress 
                value={Math.min((averageMetrics.apiResponseTime / 2000) * 100, 100)} 
                className="h-2"
              />
            )}
          </div>

          {/* Render Time */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-600" />
                Render Time
              </span>
              <span className={`font-mono ${getPerformanceColor(averageMetrics.renderTime || 0, 16)}`}>
                {averageMetrics.renderTime ? formatTime(averageMetrics.renderTime) : 'N/A'}
              </span>
            </div>
            {averageMetrics.renderTime && (
              <Progress 
                value={Math.min((averageMetrics.renderTime / 50) * 100, 100)} 
                className="h-2"
              />
            )}
          </div>
        </div>

        {/* Recent Metrics */}
        {metrics.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Recent Activity</h4>
            <div className="max-h-32 overflow-y-auto space-y-2">
              {metrics.slice(-5).reverse().map((metric, index) => (
                <div key={index} className="flex items-center justify-between text-xs bg-muted/50 p-2 rounded">
                  <span className="flex items-center gap-2">
                    {getPerformanceIcon(metric.apiResponseTime, 1000)}
                    API: {formatTime(metric.apiResponseTime)}
                  </span>
                  <span className="flex items-center gap-2">
                    {getPerformanceIcon(metric.renderTime, 16)}
                    Render: {formatTime(metric.renderTime)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Performance Status */}
        <div className="border-t pt-3">
          <div className="flex items-center justify-between text-sm">
            <span>Overall Status:</span>
            <Badge 
              variant={
                (averageMetrics.apiResponseTime || 0) <= 1000 && (averageMetrics.renderTime || 0) <= 16
                  ? 'default'
                  : 'secondary'
              }
            >
              {(averageMetrics.apiResponseTime || 0) <= 1000 && (averageMetrics.renderTime || 0) <= 16
                ? 'Good'
                : 'Needs Attention'
              }
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
