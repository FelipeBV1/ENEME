import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import TaskItem from "@/components/ui/task-item";
import ProgressBar from "@/components/ui/progress-bar";

export default function Home() {
  // Mock data for Phase 0
  const mockTasks = [
    {
      id: "1",
      title: "Ler: Biologia - Sistema Circulatório",
      subtitle: "2 resumos • 15 min",
      completed: true
    },
    {
      id: "2",
      title: "Matemática - Funções",
      subtitle: "1 resumo • 10 min",
      completed: true
    },
    {
      id: "3",
      title: "Escrever Redação",
      subtitle: "Tema: Sustentabilidade • 30 min",
      completed: false
    },
    {
      id: "4",
      title: "Química - Ligações",
      subtitle: "2 resumos • 20 min",
      completed: false
    }
  ];

  const mockWeekDays = [
    { day: "SEG", tasks: 5, completed: true },
    { day: "TER", tasks: 4, completed: true },
    { day: "QUA", tasks: 3, completed: false, current: true },
    { day: "QUI", tasks: 5, completed: false },
    { day: "SEX", tasks: 4, completed: false },
    { day: "SAB", tasks: 3, completed: false },
    { day: "DOM", tasks: 0, completed: false }
  ];

  return (
    <div className="p-4 pb-20" data-testid="home-page">
      <div className="mb-6">
        <h2 className="heading-font text-3xl font-bold mb-2" data-testid="greeting">
          Bom dia, João! 👋
        </h2>
        <p className="text-muted-foreground" data-testid="subtitle">
          Continue seus estudos de onde parou
        </p>
      </div>

      {/* Daily Progress */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="heading-font text-lg font-bold" data-testid="progress-title">
              Progresso de hoje
            </h3>
            <span className="text-secondary font-semibold" data-testid="progress-count">
              3/5 tarefas
            </span>
          </div>
          <ProgressBar progress={60} className="mb-2" data-testid="progress-bar" />
          <p className="text-sm text-muted-foreground" data-testid="progress-description">
            Faltam 2 tarefas para completar o dia
          </p>
        </CardContent>
      </Card>

      {/* Today's Tasks */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="tasks-title">
            Tarefas de hoje
          </h3>
          <div className="space-y-3">
            {mockTasks.map((task) => (
              <TaskItem
                key={task.id}
                title={task.title}
                subtitle={task.subtitle}
                completed={task.completed}
                onToggle={() => console.log(`Toggle task ${task.id}`)}
                data-testid={`task-${task.id}`}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="actions-title">
            Continuar estudos
          </h3>
          
          <div className="flex gap-3 mb-4">
            <Button variant="secondary" className="flex-1" data-testid="button-continue-reading">
              📖 Continuar leitura
            </Button>
            <Button className="flex-1" data-testid="button-write-essay">
              ✍️ Escrever redação
            </Button>
          </div>
          
          <div className="p-4 bg-muted rounded-xl">
            <p className="text-sm text-muted-foreground mb-2" data-testid="recent-study-label">
              Última leitura
            </p>
            <h4 className="font-semibold" data-testid="recent-study-title">
              Biologia - Respiração Celular
            </h4>
            <p className="text-sm text-muted-foreground mt-1" data-testid="recent-study-progress">
              Página 3 de 8
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Overview */}
      <Card>
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="week-title">
            Visão da semana
          </h3>
          
          <div className="grid grid-cols-7 gap-2">
            {mockWeekDays.map((day, index) => (
              <div key={index} className="text-center p-3" data-testid={`week-day-${index}`}>
                <div className="text-xs text-muted-foreground mb-2">
                  {day.day}
                </div>
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto font-semibold ${
                    day.current 
                      ? 'bg-primary text-white' 
                      : day.completed 
                      ? 'bg-secondary text-white' 
                      : 'bg-muted text-foreground'
                  }`}
                  data-testid={`week-day-circle-${index}`}
                >
                  {day.tasks}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
