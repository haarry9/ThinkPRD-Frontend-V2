import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Search, Plus, FileText, Users, TrendingUp, Shield, Target } from 'lucide-react';
import { mockProjects } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export default function Projects() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading] = useState(false);

  const filteredProjects = mockProjects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.initial_idea.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleProjectClick = (projectId: string) => {
    // Mock instant chat creation
    const chatId = `chat_${Date.now()}`;
    navigate(`/workspace/${projectId}/${chatId}`);
  };

  const getLensProgress = (lenses: any) => {
    const completed = Object.values(lenses).filter(Boolean).length;
    const total = Object.keys(lenses).length;
    return { completed, total, percentage: (completed / total) * 100 };
  };

  const getLensIcon = (lens: string) => {
    const icons = {
      discovery: Users,
      user_journey: Target,
      metrics: TrendingUp,
      gtm: FileText,
      risks: Shield
    };
    return icons[lens as keyof typeof icons] || FileText;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">
            Manage your PRD projects and track their progress
          </p>
        </div>

        <Button 
          onClick={() => navigate('/')}
          className="bg-primary hover:bg-primary/90 shadow-primary"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search for a project…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 glass border-border/50"
        />
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-2">
            <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
            <p className="text-muted-foreground">Loading your projects…</p>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-12 space-y-4">
          <div className="mx-auto w-12 h-12 bg-muted/50 rounded-lg flex items-center justify-center">
            <FileText className="h-6 w-6 text-muted-foreground" />
          </div>
          {searchQuery ? (
            <>
              <h3 className="text-lg font-medium">No projects match your search</h3>
              <p className="text-muted-foreground">Try adjusting your search terms</p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-medium">No projects yet</h3>
              <p className="text-muted-foreground">Start by creating your first PRD project</p>
              <Button onClick={() => navigate('/')} className="mt-4">
                <Plus className="mr-2 h-4 w-4" />
                New Chat
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const lensProgress = getLensProgress(project.metadata.thinking_lens_status);
            
            return (
              <Card
                key={project.id}
                className={cn(
                  "glass border-border/50 hover:border-primary/30 transition-all duration-300",
                  "hover:shadow-glass hover:scale-[1.02] cursor-pointer pressable ambient-spotlight"
                )}
                onClick={() => handleProjectClick(project.id)}
              >
                <CardHeader className="space-y-3">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg leading-tight line-clamp-1">
                      {project.name}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                      {project.initial_idea}
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Thinking Lenses Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Thinking Lenses</span>
                      <span className="font-medium">
                        {lensProgress.completed}/{lensProgress.total}
                      </span>
                    </div>
                    <Progress value={lensProgress.percentage} className="h-2" />
                    
                    {/* Lens Icons */}
                    <div className="flex gap-1 mt-2">
                      {Object.entries(project.metadata.thinking_lens_status).map(([lens, completed]) => {
                        const Icon = getLensIcon(lens);
                        return (
                          <div
                            key={lens}
                            className={cn(
                              "w-6 h-6 rounded-full flex items-center justify-center text-xs",
                              completed 
                                ? "bg-accent text-accent-foreground" 
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            <Icon className="h-3 w-3" />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span>{project.metadata.file_count} files</span>
                    <span>{project.metadata.total_iterations} iterations</span>
                  </div>
                </CardContent>

                <CardFooter className="flex items-center justify-between pt-4">
                  <span className="text-xs text-muted-foreground">
                    Updated {formatDistanceToNow(new Date(project.updated_at))} ago
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {project.current_version}
                  </Badge>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Load More (if needed) */}
      {filteredProjects.length > 0 && !searchQuery && (
        <div className="text-center pt-6">
          <Button variant="outline" className="border-border/50 hover:bg-muted/50">
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}