import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Download, 
  FileText, 
  FileDown, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  X
} from 'lucide-react';
import { ExportOptions, ExportProgress, ExportService } from '@/services/exportService';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ExportDialogProps {
  sessionId: string;
  onExport?: (exportResponse: any) => void;
  onRefine?: () => void;
  trigger?: React.ReactNode;
}

export function ExportDialog({ sessionId, onExport, onRefine, trigger }: ExportDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'markdown',
    includeMetadata: true,
    includeVersions: false,
    customStyling: false
  });
  const [customNotes, setCustomNotes] = useState('');

  const exportService = new ExportService(sessionId);

  const handleExport = async () => {
    setIsExporting(true);
    setError(null);
    setProgress(null);

    try {
      // Set up progress listener
      const listenerId = 'export-dialog';
      exportService.addProgressListener(listenerId, (progressUpdate) => {
        setProgress(progressUpdate);
        
        if (progressUpdate.status === 'complete' || progressUpdate.status === 'error') {
          setIsExporting(false);
        }
      });

      // Start export
      const response = await exportService.exportPRD(exportOptions);
      
      // Handle download
      await exportService.downloadExport(response);
      
      // Call success callback
      onExport?.(response);
      
      // Close dialog after successful export
      setTimeout(() => setIsOpen(false), 2000);
      
    } catch (error) {
      console.error('Export failed:', error);
      setError(error instanceof Error ? error.message : 'Export failed. Please try again.');
      setIsExporting(false);
    } finally {
      exportService.removeProgressListener(listenerId);
    }
  };

  const handleRefine = async () => {
    try {
      await exportService.refinePRD();
      onRefine?.();
      setIsOpen(false);
    } catch (error) {
      console.error('Refinement failed:', error);
      setError(error instanceof Error ? error.message : 'Refinement failed. Please try again.');
    }
  };

  const getProgressIcon = () => {
    if (!progress) return null;
    
    switch (progress.status) {
      case 'preparing':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'generating':
        return <FileText className="h-4 w-4" />;
      case 'compressing':
        return <FileDown className="h-4 w-4" />;
      case 'complete':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getProgressColor = () => {
    if (!progress) return 'bg-primary';
    
    switch (progress.status) {
      case 'complete':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-primary';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Export PRD</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Export Options */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="format">Format</Label>
              <Select 
                value={exportOptions.format} 
                onValueChange={(value: 'markdown' | 'pdf' | 'docx') => 
                  setExportOptions(prev => ({ ...prev, format: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="markdown">Markdown (.md)</SelectItem>
                  <SelectItem value="pdf">PDF (.pdf)</SelectItem>
                  <SelectItem value="docx">Word (.docx)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Options</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="metadata" 
                    checked={exportOptions.includeMetadata}
                    onCheckedChange={(checked) => 
                      setExportOptions(prev => ({ ...prev, includeMetadata: !!checked }))
                    }
                  />
                  <Label htmlFor="metadata" className="text-sm">Include metadata</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="versions" 
                    checked={exportOptions.includeVersions}
                    onCheckedChange={(checked) => 
                      setExportOptions(prev => ({ ...prev, includeVersions: !!checked }))
                    }
                  />
                  <Label htmlFor="versions" className="text-sm">Include versions</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="styling" 
                    checked={exportOptions.customStyling}
                    onCheckedChange={(checked) => 
                      setExportOptions(prev => ({ ...prev, customStyling: !!checked }))
                    }
                  />
                  <Label htmlFor="styling" className="text-sm">Custom styling</Label>
                </div>
              </div>
            </div>
          </div>

          {/* Custom Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Custom Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any custom notes or instructions for this export..."
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              rows={3}
            />
          </div>

          {/* Progress Display */}
          {progress && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  {getProgressIcon()}
                  {progress.message}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Progress 
                  value={progress.progress} 
                  className={cn("h-2", getProgressColor())} 
                />
                <div className="flex items-center justify-between mt-2 text-sm text-muted-foreground">
                  <span>{progress.progress}% complete</span>
                  <Badge variant="outline" className="text-xs capitalize">
                    {progress.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between">
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handleRefine}
                disabled={isExporting}
              >
                <FileText className="h-4 w-4 mr-2" />
                Refine PRD
              </Button>
            </div>
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsOpen(false)}
                disabled={isExporting}
              >
                Cancel
              </Button>
              
              <Button 
                onClick={handleExport}
                disabled={isExporting}
                className="min-w-[100px]"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Success Message */}
          {progress?.status === 'complete' && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Export completed successfully! Your file is ready for download.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
