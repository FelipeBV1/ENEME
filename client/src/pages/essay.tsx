import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProgressBar from "@/components/ui/progress-bar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface EssayScore {
  competencia1: {
    score: number;
    feedback: string;
  };
  competencia2: {
    score: number;
    feedback: string;
  };
  competencia3: {
    score: number;
    feedback: string;
  };
  competencia4: {
    score: number;
    feedback: string;
  };
  competencia5: {
    score: number;
    feedback: string;
  };
  totalScore: number;
  generalFeedback: string;
  strengths: string[];
  improvements: string[];
}

export default function Essay() {
  const [essayText, setEssayText] = useState("");
  const [currentScore, setCurrentScore] = useState<EssayScore | null>(null);
  const [showResults, setShowResults] = useState(false);
  const { toast } = useToast();

  // Mutation for grading essays
  const gradeMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await fetch('/api/essay/grade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          userId: 'user-123' // TODO: Get from auth context
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      setCurrentScore(data.score);
      setShowResults(true);
      toast({
        title: "Redação corrigida!",
        description: `Pontuação total: ${data.score.totalScore}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Erro na correção",
        description: "Houve um problema ao corrigir sua redação. Tente novamente.",
        variant: "destructive",
      });
      console.error('Erro na correção:', error);
    },
  });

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
      toast({
        title: "Redação vazia",
        description: "Por favor, escreva sua redação antes de corrigir.",
        variant: "destructive",
      });
      return;
    }

    if (essayText.trim().length < 100) {
      toast({
        title: "Redação muito curta",
        description: "Sua redação deve ter pelo menos 100 caracteres.",
        variant: "destructive",
      });
      return;
    }
    
    gradeMutation.mutate(essayText);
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
              disabled={gradeMutation.isPending}
              data-testid="button-grade-essay"
            >
              {gradeMutation.isPending ? "Corrigindo..." : "✨ Corrigir agora"}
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

      {/* Results Modal */}
      <Dialog open={showResults} onOpenChange={setShowResults}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl text-center">
              Resultado da Correção
            </DialogTitle>
          </DialogHeader>
          
          {currentScore && (
            <div className="space-y-6">
              {/* Total Score */}
              <div className="text-center">
                <div className="text-6xl font-bold text-primary mb-2">
                  {currentScore.totalScore}
                </div>
                <p className="text-muted-foreground">Pontuação Total (ENEM)</p>
              </div>

              {/* Competencies */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries({
                  "Competência 1": currentScore.competencia1,
                  "Competência 2": currentScore.competencia2,
                  "Competência 3": currentScore.competencia3,
                  "Competência 4": currentScore.competencia4,
                  "Competência 5": currentScore.competencia5,
                }).map(([title, comp]) => (
                  <Card key={title}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold">{title}</h4>
                        <span className="text-2xl font-bold text-primary">
                          {comp.score}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {comp.feedback}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* General Feedback */}
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold mb-2">Feedback Geral</h4>
                  <p className="text-muted-foreground">
                    {currentScore.generalFeedback}
                  </p>
                </CardContent>
              </Card>

              {/* Strengths and Improvements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2 text-green-600">
                      ✅ Pontos Fortes
                    </h4>
                    <ul className="space-y-1">
                      {currentScore.strengths.map((strength, index) => (
                        <li key={index} className="text-sm text-muted-foreground">
                          • {strength}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2 text-orange-600">
                      📈 Pontos para Melhorar
                    </h4>
                    <ul className="space-y-1">
                      {currentScore.improvements.map((improvement, index) => (
                        <li key={index} className="text-sm text-muted-foreground">
                          • {improvement}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={() => setShowResults(false)}>
                  Fechar
                </Button>
                <Button 
                  onClick={() => {
                    setEssayText("");
                    setShowResults(false);
                  }}
                >
                  Nova Redação
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
