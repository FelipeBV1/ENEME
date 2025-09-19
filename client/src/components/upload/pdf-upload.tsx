import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface UploadedFile {
  file: File;
  id: string;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  url?: string;
}

interface PdfUploadProps {
  disciplinaId: string;
  onUploadComplete?: (files: { url: string; name: string }[]) => void;
  onError?: (error: string) => void;
  maxFiles?: number;
  maxSizeMB?: number;
}

export default function PdfUpload({
  disciplinaId,
  onUploadComplete,
  onError,
  maxFiles = 10,
  maxSizeMB = 50
}: PdfUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    // Check file type
    if (file.type !== 'application/pdf') {
      return 'Apenas arquivos PDF são permitidos';
    }

    // Check file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `Arquivo muito grande. Tamanho máximo: ${maxSizeMB}MB`;
    }

    // Check if file already exists
    if (files.some(f => f.file.name === file.name)) {
      return 'Este arquivo já foi adicionado';
    }

    return null;
  }, [files, maxSizeMB]);

  const processFiles = useCallback(async (fileList: FileList) => {
    const newFiles: UploadedFile[] = [];
    const errors: string[] = [];

    // Validate total number of files
    if (files.length + fileList.length > maxFiles) {
      setError(`Máximo de ${maxFiles} arquivos permitidos`);
      return;
    }

    // Validate each file
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const validationError = validateFile(file);
      
      if (validationError) {
        errors.push(`${file.name}: ${validationError}`);
      } else {
        const uploadFile: UploadedFile = {
          file,
          id: Math.random().toString(36).substring(7),
          progress: 0,
          status: 'uploading'
        };
        newFiles.push(uploadFile);
      }
    }

    if (errors.length > 0) {
      setError(errors.join('; '));
      if (newFiles.length === 0) return;
    }

    setFiles(prev => [...prev, ...newFiles]);
    
    // Upload each file
    for (const fileToUpload of newFiles) {
      try {
        await uploadFileToServer(fileToUpload);
      } catch (err) {
        console.error('Upload error:', err);
        setFiles(prev => prev.map(f => 
          f.id === fileToUpload.id 
            ? { ...f, status: 'error' as const }
            : f
        ));
      }
    }
  }, [files, maxFiles, validateFile]);

  const uploadFileToServer = async (uploadFile: UploadedFile) => {
    const formData = new FormData();
    formData.append('file', uploadFile.file);
    formData.append('disciplinaId', disciplinaId);

    let progressInterval: NodeJS.Timeout | null = null;

    try {
      // Simulate progress updates
      progressInterval = setInterval(() => {
        setFiles(prev => prev.map(f => 
          f.id === uploadFile.id && f.progress < 90
            ? { ...f, progress: f.progress + Math.random() * 20 }
            : f
        ));
      }, 200);

      const response = await fetch('/api/upload/pdf', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result = await response.json();

      setFiles(prev => {
        const updated = prev.map(f => 
          f.id === uploadFile.id
            ? { ...f, progress: 100, status: 'completed' as const, url: result.url }
            : f
        );
        
        // Check if all files are completed using updated state
        const completedFiles = updated.filter(f => f.status === 'completed');
        if (completedFiles.length === updated.length && onUploadComplete) {
          onUploadComplete(completedFiles.map(f => ({ url: f.url!, name: f.file.name })));
        }
        
        return updated;
      });

    } catch (error) {
      setFiles(prev => prev.map(f => 
        f.id === uploadFile.id
          ? { ...f, status: 'error' as const, progress: 0 }
          : f
      ));
      
      const errorMessage = error instanceof Error ? error.message : 'Erro no upload';
      onError?.(errorMessage);
    } finally {
      // Always clear the interval
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    setError('');

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      processFiles(droppedFiles);
    }
  }, [processFiles]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  }, [processFiles]);

  const removeFile = useCallback((fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  }, []);

  const openFileDialog = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const openFolderDialog = useCallback(() => {
    folderInputRef.current?.click();
  }, []);

  return (
    <div className="w-full space-y-4" data-testid="pdf-upload">
      {/* Upload Area */}
      <Card 
        className={`border-2 border-dashed transition-colors ${
          isDragOver 
            ? 'border-primary bg-primary/5' 
            : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        data-testid="drop-zone"
      >
        <CardContent className="flex flex-col items-center justify-center p-8 text-center">
          <Upload className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            Faça upload dos PDFs da matéria
          </h3>
          <p className="text-muted-foreground mb-4">
            Arraste e solte os arquivos aqui ou clique para selecionar
          </p>
          <div className="flex gap-3">
            <Button onClick={openFileDialog} data-testid="button-select-files">
              Selecionar Arquivos PDF
            </Button>
            <Button variant="outline" onClick={openFolderDialog} data-testid="button-select-folder">
              📁 Selecionar Pasta
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Máximo {maxFiles} arquivos, {maxSizeMB}MB cada
          </p>
        </CardContent>
      </Card>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf"
        onChange={handleFileSelect}
        className="hidden"
        data-testid="file-input"
      />
      
      {/* Hidden folder input */}
      <input
        ref={folderInputRef}
        type="file"
        multiple
        accept=".pdf"
        {...({ webkitdirectory: "" } as any)}
        onChange={handleFileSelect}
        className="hidden"
        data-testid="folder-input"
      />

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" data-testid="error-alert">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2" data-testid="file-list">
          <h4 className="font-semibold text-sm">Arquivos selecionados:</h4>
          {files.map((uploadFile) => (
            <Card key={uploadFile.id} className="p-3" data-testid={`file-item-${uploadFile.id}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">
                      {uploadFile.file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(uploadFile.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {uploadFile.status === 'uploading' && (
                    <div className="w-24">
                      <Progress 
                        value={uploadFile.progress} 
                        className="h-2"
                        data-testid={`progress-${uploadFile.id}`}
                      />
                    </div>
                  )}
                  
                  {uploadFile.status === 'completed' && (
                    <span className="text-xs text-green-600 font-medium">
                      Concluído
                    </span>
                  )}
                  
                  {uploadFile.status === 'error' && (
                    <span className="text-xs text-red-600 font-medium">
                      Erro
                    </span>
                  )}
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(uploadFile.id)}
                    data-testid={`button-remove-${uploadFile.id}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}