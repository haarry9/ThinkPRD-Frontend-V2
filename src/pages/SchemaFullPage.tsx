import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Database, Loader2 } from 'lucide-react';
import { mockSchemaContent } from '@/data/mockData';
import { useState } from 'react';

export default function SchemaFullPage() {
  const navigate = useNavigate();
  const { projectId, chatId } = useParams();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleUpdateSchema = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsGenerating(false);
  };

  const handleBackToWorkspace = () => {
    navigate(`/workspace/${projectId}/${chatId}`);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBackToWorkspace}
            className="hover:bg-muted/50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Schema</h1>
            <p className="text-muted-foreground">
              Database schema generated from your PRD
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleUpdateSchema}
            disabled={isGenerating}
            className="bg-primary hover:bg-primary/90"
          >
            {isGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Database className="mr-2 h-4 w-4" />
            )}
            Update Schema
          </Button>
          <Button
            variant="outline"
            onClick={handleBackToWorkspace}
          >
            Back to Workspace
          </Button>
        </div>
      </div>

      {/* Schema Content */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Database Schema
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isGenerating ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center space-y-4">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                <div>
                  <h3 className="font-medium">Generating schema…</h3>
                  <p className="text-sm text-muted-foreground">
                    This usually takes about 10 seconds
                  </p>
                </div>
              </div>
            </div>
          ) : mockSchemaContent ? (
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap font-mono text-sm bg-muted/20 p-4 rounded-lg overflow-auto">
                {mockSchemaContent}
              </pre>
            </div>
          ) : (
            <div className="text-center py-12 space-y-4">
              <div className="w-12 h-12 bg-muted/50 rounded-lg flex items-center justify-center mx-auto">
                <Database className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-medium">No schema generated yet</h3>
                <p className="text-muted-foreground">
                  Generate a schema from your PRD to see the database structure
                </p>
              </div>
              <Button onClick={handleUpdateSchema} className="mt-4">
                <Database className="mr-2 h-4 w-4" />
                Generate Schema
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}