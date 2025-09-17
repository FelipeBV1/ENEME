import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProgressBar from "@/components/ui/progress-bar";

export default function Essay() {
  const [essayText, setEssayText] = useState("");
  const [isGrading, setIsGrading] = useState(false);

  // Mock data for Phase 0
  const mockEssayHistory = [
    {
      id: "1",
      title: "Tecnologia e Sociedade",
      date: "15 de Janeiro",
      score: 860
    },
    {
      id: "2", 
      title: "Desigualdade Social",
      date: "12 de Janeiro",
      score: 720
    }
  ];

  const handleGradeEssay = async () => {
    if (!essayText.trim()) {
      alert("Por favor, escreva sua redação antes de corrigir.");
      return;
    }
    
    setIsGrading(true);
    
    // TODO: Implement actual API call to /api/essay/grade
    // Mock grading process
    setTimeout(() => {
      setIsGrading(false);
      alert("Redação corrigida! (Modal será implementado na próxima fase)");
    }, 2000);
  };

  const handleSaveDraft = () => {
    // TODO: Implement draft saving
    alert("Rascunho salvo!");
  };

  const lineCount = essayText.split('\n').length;

  return (
    <div className="p-4 pb-20" data-testid="essay-page">
      <div className="mb-6">
        <h2 className="heading-font text-3xl font-bold mb-2" data-testid="essay-title">
          Redação
        </h2>
        <p className="text-muted-foreground" data-testid="essay-subtitle">
          Escreva e receba feedback instantâneo com IA
        </p>
      </div>

      {/* Essay Writing Interface */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="heading-font text-lg font-bold" data-testid="new-essay-title">
              Nova redação
            </h3>
            <div className="flex gap-2 items-center">
              <span className="text-sm text-muted-foreground" data-testid="line-count">
                {lineCount}/30 linhas
              </span>
              <Badge variant="secondary" className="text-xs" data-testid="pro-badge">
                PRO
              </Badge>
            </div>
          </div>
          
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <p className="text-sm font-semibold mb-2" data-testid="theme-label">
              Tema proposto:
            </p>
            <p className="text-sm text-muted-foreground" data-testid="theme-text">
              "A importância da sustentabilidade ambiental na sociedade contemporânea"
            </p>
          </div>
          
          <Textarea 
            placeholder="Comece a escrever sua redação aqui..."
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            className="min-h-[300px] resize-y"
            data-testid="textarea-essay"
          />
          
          <div className="flex gap-3 mt-4">
            <Button 
              variant="outline" 
              className="flex-1" 
              onClick={handleSaveDraft}
              data-testid="button-save-draft"
            >
              💾 Salvar rascunho
            </Button>
            <Button 
              className="flex-1" 
              onClick={handleGradeEssay}
              disabled={isGrading}
              data-testid="button-grade-essay"
            >
              {isGrading ? "Corrigindo..." : "✨ Corrigir agora"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Essay History */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="history-title">
            Redações anteriores
          </h3>
          
          <div className="space-y-3">
            {mockEssayHistory.map((essay) => (
              <div
                key={essay.id}
                className="flex justify-between items-center p-4 bg-muted rounded-xl cursor-pointer hover:bg-muted/80 transition-colors"
                data-testid={`essay-history-${essay.id}`}
              >
                <div>
                  <h4 className="font-semibold" data-testid={`essay-title-${essay.id}`}>
                    {essay.title}
                  </h4>
                  <p className="text-sm text-muted-foreground" data-testid={`essay-meta-${essay.id}`}>
                    {essay.date} • {essay.score} pontos
                  </p>
                </div>
                <div 
                  className="essay-score text-2xl" 
                  data-testid={`essay-score-${essay.id}`}
                >
                  {essay.score}
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-4">
            <Button variant="outline" data-testid="button-view-all">
              Ver todas as redações
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Usage Limits */}
      <Card>
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="limits-title">
            Limite mensal
          </h3>
          <div className="flex justify-between items-center mb-3">
            <span data-testid="limits-label">Correções utilizadas</span>
            <span className="text-secondary font-semibold" data-testid="limits-count">
              7/10
            </span>
          </div>
          <ProgressBar progress={70} className="mb-2" data-testid="limits-progress" />
          <p className="text-sm text-muted-foreground" data-testid="limits-description">
            Restam 3 correções neste mês. Renova em 23 dias.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
