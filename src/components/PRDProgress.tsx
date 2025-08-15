import { PRDProgress as PRDProgressType } from '@/services/prdService';
import { PRDSection } from '@/types';
import { cn } from '@/lib/utils';
import { CheckCircle, Clock, Circle, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface PRDProgressProps {
  progress: PRDProgressType;
  sections?: PRDSection[];
  className?: string;
}

export function PRDProgress({ progress, sections, className }: PRDProgressProps) {
  const getStatusIcon = (status: 'pending' | 'in_progress' | 'completed') => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'pending':
        return <Circle className="h-4 w-4 text-muted-foreground" />;
      default:
        return <Circle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: 'pending' | 'in_progress' | 'completed') => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'pending':
        return 'bg-gray-100 text-gray-600 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Overall Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">PRD Progress</h3>
          <Badge variant="outline" className="text-xs">
            {progress.completionPercentage}% Complete
          </Badge>
        </div>
        
        <Progress value={progress.completionPercentage} className="h-2" />
        
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-green-600">
              {progress.completedSections}
            </div>
            <div className="text-xs text-muted-foreground">Completed</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-600">
              {progress.inProgressSections}
            </div>
            <div className="text-xs text-muted-foreground">In Progress</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-600">
              {progress.pendingSections}
            </div>
            <div className="text-xs text-muted-foreground">Pending</div>
          </div>
        </div>
      </div>

      {/* Section Status */}
      {sections && sections.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Section Status</h4>
          <div className="space-y-2">
            {sections.map((section) => {
              const status = section.status || 'pending';
              return (
                <div
                  key={section.id}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(status)}
                    <div>
                      <div className="text-sm font-medium">{section.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {section.description}
                      </div>
                    </div>
                  </div>
                  
                  <Badge 
                    variant="outline" 
                    className={cn("text-xs", getStatusColor(status))}
                  >
                    {status.replace('_', ' ')}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Progress Summary */}
      <div className="p-3 rounded-lg bg-muted/50">
        <div className="text-xs text-muted-foreground text-center">
          {progress.completionPercentage === 100 ? (
            <div className="flex items-center justify-center gap-2 text-green-600">
              <CheckCircle className="h-4 w-4" />
              <span>PRD is complete and ready for review!</span>
            </div>
          ) : progress.completionPercentage > 50 ? (
            <div className="flex items-center justify-center gap-2 text-yellow-600">
              <Clock className="h-4 w-4" />
              <span>PRD is {progress.completionPercentage}% complete</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Circle className="h-4 w-4" />
              <span>PRD creation in progress...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
