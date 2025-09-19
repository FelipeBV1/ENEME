import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Lightbulb, TrendingUp, Coffee, BookOpen, Sparkles } from "lucide-react";

export default function Home() {
  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bom dia! ☀️";
    if (hour < 18) return "Boa tarde! 🌤️";
    return "Boa noite! 🌙";
  };

  // Get current date info
  const currentDate = new Date();
  const todayFormatted = currentDate.toLocaleDateString('pt-BR', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  // Daily inspiration quotes
  const dailyQuotes = [
    "O sucesso é a soma de pequenos esforços repetidos dia após dia.",
    "Não importa o quão devagar você vá, desde que você não pare.",
    "A persistência é o caminho do êxito.",
    "Grandes jornadas começam com pequenos passos.",
    "O conhecimento é o único bem que cresce quando compartilhado.",
    "Cada dia é uma nova oportunidade para aprender algo novo.",
    "A criatividade nasce da curiosidade."
  ];
  
  const todayQuote = dailyQuotes[currentDate.getDate() % dailyQuotes.length];

  // Fun facts data
  const funFacts = [
    "Nosso cérebro consome cerca de 20% da energia do corpo",
    "Aprender algo novo cria novas conexões neurais",
    "A leitura por 6 minutos pode reduzir o stress em até 68%",
    "Pessoas bilíngues têm melhor capacidade de multitarefa",
    "Dormir bem melhora a consolidação da memória",
    "Exercícios físicos aumentam a neuroplasticidade",
    "A música clássica pode melhorar o foco e concentração"
  ];
  
  const todayFact = funFacts[currentDate.getDate() % funFacts.length];

  return (
    <div className="p-4 pb-20" data-testid="home-page">
      {/* Header with greeting and date */}
      <div className="mb-6">
        <h2 className="heading-font text-3xl font-bold mb-2" data-testid="greeting">
          {getGreeting()}
        </h2>
        <p className="text-muted-foreground" data-testid="subtitle">
          {todayFormatted}
        </p>
      </div>

      {/* Daily Inspiration */}
      <Card className="mb-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 border-purple-200 dark:border-purple-800">
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-full">
              <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="heading-font text-lg font-bold" data-testid="inspiration-title">
              Inspiração do Dia
            </h3>
          </div>
          <p className="text-base font-medium italic text-purple-800 dark:text-purple-200" data-testid="daily-quote">
            "{todayQuote}"
          </p>
        </CardContent>
      </Card>

      {/* Fun Fact */}
      <Card className="mb-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 border-green-200 dark:border-green-800">
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-full">
              <Lightbulb className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="heading-font text-lg font-bold" data-testid="fact-title">
              Curiosidade do Dia
            </h3>
          </div>
          <p className="text-base text-green-800 dark:text-green-200" data-testid="daily-fact">
            💡 {todayFact}
          </p>
        </CardContent>
      </Card>

      {/* Quick Tools */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-full">
              <TrendingUp className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="heading-font text-lg font-bold" data-testid="tools-title">
              Ferramentas Úteis
            </h3>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2" data-testid="button-timer">
              <Clock className="w-6 h-6" />
              <span className="text-sm">Timer</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2" data-testid="button-notes">
              <BookOpen className="w-6 h-6" />
              <span className="text-sm">Anotações</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2" data-testid="button-focus">
              <Coffee className="w-6 h-6" />
              <span className="text-sm">Modo Foco</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2" data-testid="button-stats">
              <TrendingUp className="w-6 h-6" />
              <span className="text-sm">Estatísticas</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Motivational Stats */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="stats-title">
            Números Inspiradores
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950 rounded-xl">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-days">
                {currentDate.getDate()}
              </div>
              <div className="text-sm text-blue-600 dark:text-blue-400">Dias no mês</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-xl">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-week">
                {Math.ceil(currentDate.getDate() / 7)}ª
              </div>
              <div className="text-sm text-green-600 dark:text-green-400">Semana do mês</div>
            </div>
            
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-950 rounded-xl">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400" data-testid="stat-year">
                {365 - Math.floor((Date.now() - new Date(currentDate.getFullYear(), 0, 1).getTime()) / (1000 * 60 * 60 * 24))}
              </div>
              <div className="text-sm text-purple-600 dark:text-purple-400">Dias restantes no ano</div>
            </div>
            
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-950 rounded-xl">
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-potential">
                ∞
              </div>
              <div className="text-sm text-orange-600 dark:text-orange-400">Possibilidades hoje</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Call to Action */}
      <Card className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950 border-amber-200 dark:border-amber-800">
        <CardContent className="p-5 text-center">
          <h3 className="heading-font text-lg font-bold mb-2 text-amber-800 dark:text-amber-200" data-testid="cta-title">
            Pronto para começar?
          </h3>
          <p className="text-amber-700 dark:text-amber-300 mb-4" data-testid="cta-description">
            Cada grande conquista começa com a decisão de tentar
          </p>
          <Button className="bg-amber-600 hover:bg-amber-700 dark:bg-amber-700 dark:hover:bg-amber-600" data-testid="button-start">
            ✨ Vamos lá!
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
