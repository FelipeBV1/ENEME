import { useState } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function Library() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  // Mock data for Phase 0
  const mockCategories = [
    { id: "biologia", name: "Biologia", slug: "biologia", emoji: "🧬", count: 24 },
    { id: "matematica", name: "Matemática", slug: "matematica", emoji: "🧮", count: 32 },
    { id: "quimica", name: "Química", slug: "quimica", emoji: "⚗️", count: 28 },
    { id: "fisica", name: "Física", slug: "fisica", emoji: "⚡", count: 26 },
    { id: "historia", name: "História", slug: "historia", emoji: "🏛️", count: 22 },
    { id: "geografia", name: "Geografia", slug: "geografia", emoji: "🌍", count: 20 },
    { id: "portugues", name: "Português", slug: "portugues", emoji: "📚", count: 18 },
    { id: "literatura", name: "Literatura", slug: "literatura", emoji: "🎭", count: 16 }
  ];

  const mockRecentItems = [
    {
      id: "1",
      title: "Sistema Respiratório",
      discipline: "Biologia",
      pages: 8,
      tags: ["fisiologia", "respiração"],
      completed: true
    },
    {
      id: "2",
      title: "Funções Exponenciais",
      discipline: "Matemática", 
      pages: 12,
      tags: ["funções", "exponencial"],
      completed: false
    }
  ];

  const openCategory = (slug: string) => {
    setLocation(`/app/categoria/${slug}`);
  };

  const openPDF = (itemId: string) => {
    setLocation(`/app/item/${itemId}`);
  };

  return (
    <div className="p-4 pb-20" data-testid="library-page">
      <div className="mb-6">
        <h2 className="heading-font text-3xl font-bold mb-2" data-testid="library-title">
          Biblioteca
        </h2>
        <p className="text-muted-foreground" data-testid="library-subtitle">
          Seus resumos organizados por disciplina
        </p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <Input
          type="text"
          placeholder="Buscar resumos..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search"
        />
      </div>

      {/* Categories Grid */}
      <div className="category-grid">
        {mockCategories.map((category) => (
          <Card
            key={category.id}
            className="category-card cursor-pointer hover:transform hover:-translate-y-1 transition-transform"
            onClick={() => openCategory(category.slug)}
            data-testid={`category-${category.slug}`}
          >
            <CardContent className="p-5 text-center">
              <div className="text-3xl mb-3" data-testid={`category-emoji-${category.slug}`}>
                {category.emoji}
              </div>
              <h3 className="heading-font text-base font-bold mb-1" data-testid={`category-name-${category.slug}`}>
                {category.name}
              </h3>
              <p className="text-sm text-muted-foreground" data-testid={`category-count-${category.slug}`}>
                {category.count} resumos
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Studies */}
      <div className="mt-8">
        <h3 className="heading-font text-xl font-bold mb-4" data-testid="recent-studies-title">
          Estudos recentes
        </h3>
        
        {mockRecentItems.map((item) => (
          <Card
            key={item.id}
            className="pdf-item cursor-pointer mb-3"
            onClick={() => openPDF(item.id)}
            data-testid={`recent-item-${item.id}`}
          >
            <CardContent className="p-4">
              <div className="flex gap-3">
                <div className="pdf-thumb" data-testid={`item-thumb-${item.id}`}></div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-1" data-testid={`item-title-${item.id}`}>
                    {item.title}
                  </h4>
                  <p className="text-sm text-muted-foreground mb-2" data-testid={`item-meta-${item.id}`}>
                    {item.discipline} • {item.pages} páginas
                  </p>
                  <div className="flex gap-2">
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
