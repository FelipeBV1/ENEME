import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import TaskItem from "@/components/ui/task-item";
import ProgressBar from "@/components/ui/progress-bar";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Task } from "@shared/schema";

export default function Home() {
  // TODO: Get userId from authentication context
  const userId = "550e8400-e29b-41d4-a716-446655440000";
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  
  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bom dia! ☀️";
    if (hour < 18) return "Boa tarde! 🌤️";
    return "Boa noite! 🌙";
  };
  
  // Fetch user tasks for today
  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['/api/tasks/user', userId, 'date', today]
  });
  
  // Mutation to update task status
  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: string }) => 
      apiRequest('PATCH', `/api/tasks/${taskId}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks/user', userId, 'date', today] });
    }
  });

  // Calculate progress from real data
  const completedTasks = tasks.filter((task) => task.status === 'done').length;
  const totalTasks = tasks.length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // Handle task toggle
  const handleTaskToggle = (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'pending' : 'done';
    updateTaskMutation.mutate({ taskId, status: newStatus });
  };
  
  const mockWeekDays = [
    { day: "SEG", tasks: 5, completed: true },
    { day: "TER", tasks: 4, completed: true },
    { day: "QUA", tasks: totalTasks, completed: false, current: true },
    { day: "QUI", tasks: 5, completed: false },
    { day: "SEX", tasks: 4, completed: false },
    { day: "SAB", tasks: 3, completed: false },
    { day: "DOM", tasks: 0, completed: false }
  ];

  return (
    <div className="p-4 pb-20" data-testid="home-page">
      <div className="mb-6">
        <h2 className="heading-font text-3xl font-bold mb-2" data-testid="greeting">
          {getGreeting()}
        </h2>
        <p className="text-muted-foreground" data-testid="subtitle">
          Seja bem-vindo! Vamos continuar sua jornada de aprendizado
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
              {completedTasks}/{totalTasks} tarefas
            </span>
          </div>
          <ProgressBar progress={progressPercentage} className="mb-2" data-testid="progress-bar" />
          <p className="text-sm text-muted-foreground" data-testid="progress-description">
            {totalTasks - completedTasks === 0 
              ? "Parabéns! Todas as tarefas foram concluídas!" 
              : `Faltam ${totalTasks - completedTasks} tarefas para completar o dia`}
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
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Carregando tarefas...
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma tarefa para hoje
              </div>
            ) : (
              tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  title={(task.payload as any)?.title || 'Tarefa sem título'}
                  subtitle={(task.payload as any)?.subtitle || ''}
                  completed={task.status === 'done'}
                  onToggle={() => handleTaskToggle(task.id, task.status)}
                  data-testid={`task-${task.id}`}
                />
              ))
            )}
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
