import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Plus, 
  FileText, 
  Filter, 
  SortAsc, 
  SortDesc,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useProjects } from '@/hooks/useProjects';
import { ProjectCard } from '@/components/ProjectCard';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Projects() {
  const navigate = useNavigate();
  const {
    projects,
    isLoading,
    error,
    totalCount,
    searchQuery,
    refreshProjects,
    searchProjects,
    applyFilters,
    applySort,
    clearFilters,
    deleteProject,
    duplicateProject
  } = useProjects();

  const [searchInput, setSearchInput] = useState('');

  const handleProjectClick = (projectId: string) => {
    // Navigate to workspace with the project ID
    navigate(`/workspace/${projectId}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchProjects(searchInput);
  };

  const handleStatusFilter = (status: string) => {
    if (status === 'all') {
      applyFilters({ status: undefined });
    } else {
      applyFilters({ status: status as 'active' | 'completed' | 'draft' });
    }
  };

  const handleSort = (field: string, direction: 'asc' | 'desc') => {
    applySort({ field: field as any, direction });
  };

  const handleDelete = async (projectId: string) => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      await deleteProject(projectId);
    }
  };

  const handleDuplicate = async (projectId: string) => {
    await duplicateProject(projectId);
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
          {totalCount > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              {totalCount} project{totalCount !== 1 ? 's' : ''} total
            </p>
          )}
        </div>

        <Button 
          onClick={() => navigate('/')}
          className="bg-primary hover:bg-primary/90 shadow-primary"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search for a project…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-10 glass border-border/50"
          />
          <Button 
            type="submit" 
            size="sm" 
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8"
          >
            Search
          </Button>
        </form>

        {/* Filters and Sort */}
        <div className="flex flex-wrap items-center gap-4">
          {/* Status Filter */}
          <Select onValueChange={handleStatusFilter} defaultValue="all">
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort Options */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <SortAsc className="h-4 w-4" />
                Sort
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleSort('updated_at', 'desc')}>
                <SortDesc className="h-4 w-4 mr-2" />
                Newest First
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('updated_at', 'asc')}>
                <SortAsc className="h-4 w-4 mr-2" />
                Oldest First
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('name', 'asc')}>
                <SortAsc className="h-4 w-4 mr-2" />
                Name A-Z
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleSort('progress', 'desc')}>
                <SortDesc className="h-4 w-4 mr-2" />
                Progress High-Low
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Clear Filters */}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={refreshProjects}
              className="h-6 px-2"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Projects Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-2">
            <Loader2 className="h-8 w-8 animate-spin mx-auto" />
            <p className="text-muted-foreground">Loading your projects…</p>
          </div>
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12 space-y-4">
          <div className="mx-auto w-12 h-12 bg-muted/50 rounded-lg flex items-center justify-center">
            <FileText className="h-6 w-6 text-muted-foreground" />
          </div>
          {searchQuery ? (
            <>
              <h3 className="text-lg font-medium">No projects match your search</h3>
              <p className="text-muted-foreground">Try adjusting your search terms</p>
              <Button onClick={clearFilters} variant="outline" className="mt-4">
                Clear Search
              </Button>
            </>
          ) : (
            <>
              <h3 className="text-lg font-medium">No projects yet</h3>
              <p className="text-muted-foreground">Start by creating your first PRD project</p>
              <Button onClick={() => navigate('/')} className="mt-4">
                <Plus className="mr-2 h-4 w-4" />
                New Project
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onView={handleProjectClick}
              onEdit={(projectId) => console.log('Edit project:', projectId)}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Load More (if needed) */}
      {projects.length > 0 && !searchQuery && projects.length < totalCount && (
        <div className="text-center pt-6">
          <Button variant="outline" className="border-border/50 hover:bg-muted/50">
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}