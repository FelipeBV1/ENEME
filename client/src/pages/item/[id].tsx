import { useRoute } from "wouter";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronLeft, ChevronRight, BookOpen, Heart } from "lucide-react";

export default function ItemPage() {
  const [match, params] = useRoute("/app/item/:id");
  const [, setLocation] = useLocation();
  const itemId = params?.id;
  const [currentPage, setCurrentPage] = useState(1);
  const [completed, setCompleted] = useState(false);
  const [favorited, setFavorited] = useState(false);

  // Mock data for Phase 0
  const mockItem = {
    id: itemId,
    title: "Sistema Respiratório",
    discipline: "Biologia",
    pages: 8,
    description: "Anatomia e fisiologia do sistema respiratório humano",
    tags: ["fisiologia", "anatomia", "respiração"]
  };

  const goBack = () => {
    setLocation("/app/categoria/biologia");
  };

  const toggleCompleted = () => {
    setCompleted(!completed);
    // TODO: Call API to update progress
  };

  const toggleFavorited = () => {
    setFavorited(!favorited);
    // TODO: Call API to update favorites
  };

  const nextPage = () => {
    if (currentPage < mockItem.pages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  if (!match) return null;

  return (
    <div className="h-screen flex flex-col bg-background" data-testid="item-page">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={goBack}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="heading-font text-lg font-bold" data-testid="item-title">
              {mockItem.title}
            </h2>
            <p className="text-sm text-muted-foreground" data-testid="item-meta">
              {mockItem.discipline} • Página {currentPage} de {mockItem.pages}
            </p>
          </div>
        </div>
      </div>

      {/* PDF Viewer Area */}
      <div className="flex-1 flex items-center justify-center bg-muted/20" data-testid="pdf-viewer">
        <div className="text-center p-8">
          <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">PDF Viewer</h3>
          <p className="text-muted-foreground mb-4">
            PDF viewer será implementado com react-pdf na próxima fase
          </p>
          <div className="bg-card p-4 rounded-lg border">
            <p className="font-medium">Página {currentPage}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Conteúdo do {mockItem.title}
            </p>
          </div>
        </div>
      </div>

      {/* Page Navigation */}
      <div className="flex items-center justify-center gap-4 p-4 border-t border-border">
        <Button 
          variant="outline" 
          size="icon"
          onClick={prevPage}
          disabled={currentPage === 1}
          data-testid="button-prev-page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        
        <span className="text-sm font-medium px-4" data-testid="page-indicator">
          {currentPage} / {mockItem.pages}
        </span>
        
        <Button 
          variant="outline" 
          size="icon"
          onClick={nextPage}
          disabled={currentPage === mockItem.pages}
          data-testid="button-next-page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Bottom Actions */}
      <div className="flex gap-3 p-4 border-t border-border">
        <Button 
          variant={completed ? "default" : "outline"}
          className="flex-1"
          onClick={toggleCompleted}
          data-testid="button-complete"
        >
          {completed ? "✓ Concluído" : "Marcar como concluído"}
        </Button>
        
        <Button 
          variant="outline" 
          size="icon"
          onClick={toggleFavorited}
          className={favorited ? "text-red-500 border-red-500" : ""}
          data-testid="button-favorite"
        >
          <Heart className={`h-4 w-4 ${favorited ? "fill-current" : ""}`} />
        </Button>
      </div>
    </div>
  );
}
