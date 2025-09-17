import { useRoute } from "wouter";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export default function CategoryPage() {
  const [match, params] = useRoute("/app/categoria/:slug");
  const [, setLocation] = useLocation();
  const slug = params?.slug;

  // Mock data for Phase 0
  const mockCategory = {
    name: "Biologia",
    slug: "biologia",
    emoji: "🧬"
  };

  const mockItems = [
    {
      id: "1",
      title: "Sistema Respiratório",
      description: "Anatomia e fisiologia do sistema respiratório humano",
      pages: 8,
      tags: ["fisiologia", "anatomia", "respiração"],
      completed: true
    },
    {
      id: "2", 
      title: "Sistema Circulatório",
      description: "Coração, vasos sanguíneos e circulação",
      pages: 12,
      tags: ["fisiologia", "coração", "sangue"],
      completed: false
    },
    {
      id: "3",
      title: "Fotossíntese",
      description: "Processo de produção de energia nas plantas",
      pages: 6,
      tags: ["botânica", "energia", "clorofila"],
      completed: true
    },
    {
      id: "4",
      title: "Genética Básica",
      description: "Leis de Mendel e hereditariedade",
      pages: 10,
      tags: ["genética", "mendel", "hereditariedade"],
      completed: false
    }
  ];

  const goBack = () => {
    setLocation("/app/categoria");
  };

  const openPDF = (itemId: string) => {
    setLocation(`/app/item/${itemId}`);
  };

  if (!match) return null;

  return (
    <div className="p-4 pb-20" data-testid="category-page">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={goBack}
          data-testid="button-back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3">
          <span className="text-3xl" data-testid="category-emoji">
            {mockCategory.emoji}
          </span>
          <div>
            <h2 className="heading-font text-2xl font-bold" data-testid="category-name">
              {mockCategory.name}
            </h2>
            <p className="text-muted-foreground" data-testid="category-count">
              {mockItems.length} resumos
            </p>
          </div>
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-3">
        {mockItems.map((item) => (
          <Card
            key={item.id}
            className="pdf-item cursor-pointer"
            onClick={() => openPDF(item.id)}
            data-testid={`item-${item.id}`}
          >
            <CardContent className="p-4">
              <div className="flex gap-3">
                <div className="pdf-thumb" data-testid={`item-thumb-${item.id}`}></div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-1" data-testid={`item-title-${item.id}`}>
                    {item.title}
                  </h4>
                  <p className="text-sm text-muted-foreground mb-2" data-testid={`item-description-${item.id}`}>
                    {item.description}
                  </p>
                  <p className="text-xs text-muted-foreground mb-2" data-testid={`item-pages-${item.id}`}>
                    {item.pages} páginas
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {item.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="bg-muted text-muted-foreground px-2 py-1 rounded-xl text-xs"
                        data-testid={`item-tag-${item.id}-${index}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center">
                  <div 
                    className={item.completed ? "text-secondary" : "text-muted-foreground"}
                    data-testid={`item-status-${item.id}`}
                  >
                    {item.completed ? "✓" : "○"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
