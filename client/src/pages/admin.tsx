import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Admin() {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewData, setPreviewData] = useState<any[]>([]);

  // Mock data for Phase 0
  const mockStats = {
    totalUsers: 1247,
    totalItems: 340,
    totalCategories: 8,
    totalEssays: 2156
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setCsvFile(file);
      // Mock CSV preview
      setPreviewData([
        {
          title: "Sistema Excretor",
          description: "Resumo direto",
          discipline: "Biologia", 
          pages: 8,
          type: "PDF",
          tags: "fisiologia;excrecao",
          categorySlug: "biologia",
          fileUrl: "https://cdn/bio.pdf",
          thumbUrl: "https://cdn/bio.jpg"
        },
        {
          title: "Funções Quadráticas",
          description: "Exercícios resolvidos",
          discipline: "Matemática",
          pages: 12,
          type: "PDF", 
          tags: "funcoes;quadratica",
          categorySlug: "matematica",
          fileUrl: "https://cdn/mat.pdf",
          thumbUrl: "https://cdn/mat.jpg"
        }
      ]);
    }
  };

  const handleImport = async () => {
    if (!csvFile) return;
    
    setIsUploading(true);
    
    // TODO: Implement actual CSV import API call
    // Mock import process
    setTimeout(() => {
      setIsUploading(false);
      alert("Import concluído! 50+ registros importados com sucesso.");
      setCsvFile(null);
      setPreviewData([]);
    }, 2000);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto" data-testid="admin-page">
      <div className="mb-8">
        <h1 className="heading-font text-4xl font-bold mb-2" data-testid="admin-title">
          Admin Panel
        </h1>
        <p className="text-muted-foreground" data-testid="admin-subtitle">
          Gerencie conteúdo e usuários da plataforma
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card data-testid="stat-users">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-primary" data-testid="stat-users-value">
              {mockStats.totalUsers}
            </div>
            <p className="text-sm text-muted-foreground">Usuários</p>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-items">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-secondary" data-testid="stat-items-value">
              {mockStats.totalItems}
            </div>
            <p className="text-sm text-muted-foreground">Itens</p>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-categories">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-accent" data-testid="stat-categories-value">
              {mockStats.totalCategories}
            </div>
            <p className="text-sm text-muted-foreground">Categorias</p>
          </CardContent>
        </Card>
        
        <Card data-testid="stat-essays">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-chart-4" data-testid="stat-essays-value">
              {mockStats.totalEssays}
            </div>
            <p className="text-sm text-muted-foreground">Redações</p>
          </CardContent>
        </Card>
      </div>

      {/* CSV Import */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle data-testid="import-title">Importar Conteúdo via CSV</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2" data-testid="csv-upload-label">
                Selecionar arquivo CSV
              </label>
              <Input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                data-testid="input-csv-file"
              />
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p data-testid="csv-format-info">
                Formato esperado: Title,Description,Discipline,Pages,Type,Tags,CategorySlug,FileUrl,ThumbUrl
              </p>
            </div>
            
            {csvFile && (
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-medium mb-2" data-testid="selected-file">
                  Arquivo selecionado: {csvFile.name}
                </p>
                <Button 
                  onClick={handleImport}
                  disabled={isUploading}
                  data-testid="button-import"
                >
                  {isUploading ? "Importando..." : "Importar Dados"}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* CSV Preview */}
      {previewData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle data-testid="preview-title">Pré-visualização dos Dados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table data-testid="preview-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Título</TableHead>
                    <TableHead>Disciplina</TableHead>
                    <TableHead>Páginas</TableHead>
                    <TableHead>Tags</TableHead>
                    <TableHead>Categoria</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewData.map((row, index) => (
                    <TableRow key={index} data-testid={`preview-row-${index}`}>
                      <TableCell data-testid={`preview-title-${index}`}>
                        {row.title}
                      </TableCell>
                      <TableCell data-testid={`preview-discipline-${index}`}>
                        {row.discipline}
                      </TableCell>
                      <TableCell data-testid={`preview-pages-${index}`}>
                        {row.pages}
                      </TableCell>
                      <TableCell data-testid={`preview-tags-${index}`}>
                        {row.tags}
                      </TableCell>
                      <TableCell data-testid={`preview-category-${index}`}>
                        {row.categorySlug}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
