import { Session } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  MoreHorizontal, 
  Edit, 
  Copy, 
  Trash2, 
  ExternalLink,
  Calendar,
  FileText,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ProjectCardProps {
  project: Session;
  onEdit?: (projectId: string) => void;
  onDuplicate?: (projectId: string) => void;
  onDelete?: (projectId: string) => void;
  onView?: (projectId: string) => void;
  className?: string;
}

export function ProjectCard({ 
  project, 
  onEdit, 
  onDuplicate, 
  onDelete, 
  onView,
  className 
}: ProjectCardProps) {
  const calculateProgress = (project: Session): number => {
    const statuses = Object.values(project.metadata.thinking_lens_status);
    const completed = statuses.filter(status => status).length;
    return Math.round((completed / statuses.length) * 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'active':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'draft':
        return 'bg-gray-100 text-gray-600 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return '✅';
      case 'active':
        return '🔄';
      case 'draft':
        return '📝';
      default:
        return '📝';
    }
  };

  const progress = calculateProgress(project);

  return (
    <Card className={cn("hover:shadow-md transition-all duration-200 cursor-pointer", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold line-clamp-2 mb-2">
              {project.idea}
            </CardTitle>
            
            <div className="flex items-center gap-2 mb-3">
              <Badge 
                variant="outline" 
                className={cn("text-xs", getStatusColor(project.status))}
              >
                {getStatusIcon(project.status)} {project.status}
              </Badge>
              
              <Badge variant="outline" className="text-xs">
                {progress}% Complete
              </Badge>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView?.(project.id)}>
                <ExternalLink className="h-4 w-4 mr-2" />
                Open
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit?.(project.id)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDuplicate?.(project.id)}>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete?.(project.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Thinking Lens Status */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">Thinking Lens</h4>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(project.metadata.thinking_lens_status).map(([key, completed]) => (
              <div key={key} className="flex items-center gap-2 text-xs">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  completed ? "bg-green-500" : "bg-gray-300"
                )} />
                <span className="capitalize">{key}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Project Stats */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            <span>{project.metadata.file_count} files</span>
          </div>
          <div className="flex items-center gap-1">
            <RefreshCw className="h-3 w-3" />
            <span>{project.metadata.total_iterations} iterations</span>
          </div>
        </div>

        {/* Timestamps */}
        <div className="space-y-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>Created {formatDistanceToNow(new Date(project.created_at), { addSuffix: true })}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>Updated {formatDistanceToNow(new Date(project.updated_at), { addSuffix: true })}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button 
            onClick={() => onView?.(project.id)}
            className="flex-1"
            size="sm"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Open Project
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
