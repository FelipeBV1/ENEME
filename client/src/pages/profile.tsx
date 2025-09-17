import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProgressBar from "@/components/ui/progress-bar";

export default function Profile() {
  // Mock data for Phase 0
  const mockUser = {
    name: "João Silva",
    email: "joao@email.com",
    plan: "Enem Pro",
    planExpiry: "25/12/2024"
  };

  const mockStats = [
    { label: "Dias estudando", value: 47 },
    { label: "Resumos lidos", value: 156 },
    { label: "Redações escritas", value: 23 },
    { label: "Média em redação", value: 820 }
  ];

  const mockSubjects = [
    { name: "Biologia", progress: 85 },
    { name: "Matemática", progress: 72 },
    { name: "Química", progress: 68 },
    { name: "Física", progress: 63 },
    { name: "História", progress: 58 }
  ];

  const handleLogout = () => {
    // TODO: Implement logout
    alert("Logout será implementado na próxima fase");
  };

  return (
    <div className="p-4 pb-20" data-testid="profile-page">
      <div className="mb-6">
        <h2 className="heading-font text-3xl font-bold mb-2" data-testid="profile-title">
          Perfil
        </h2>
        <p className="text-muted-foreground" data-testid="profile-subtitle">
          Gerencie sua conta e configurações
        </p>
      </div>

      {/* User Info */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <div className="flex items-center gap-4 mb-4">
            <div 
              className="w-15 h-15 bg-primary rounded-full flex items-center justify-center text-2xl font-bold text-white"
              data-testid="user-avatar"
            >
              J
            </div>
            <div>
              <h3 className="heading-font text-xl font-bold" data-testid="user-name">
                {mockUser.name}
              </h3>
              <p className="text-muted-foreground" data-testid="user-email">
                {mockUser.email}
              </p>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <Badge data-testid="user-plan">{mockUser.plan}</Badge>
              <p className="text-sm text-muted-foreground mt-1" data-testid="plan-expiry">
                Válido até {mockUser.planExpiry}
              </p>
            </div>
            <Button variant="outline" size="sm" data-testid="button-edit-profile">
              Editar perfil
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Study Stats */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="stats-title">
            Estatísticas de estudo
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            {mockStats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-5 bg-muted rounded-xl"
                data-testid={`stat-${index}`}
              >
                <div className="text-3xl font-extrabold text-secondary mb-2" data-testid={`stat-value-${index}`}>
                  {stat.value}
                </div>
                <p className="text-sm text-muted-foreground" data-testid={`stat-label-${index}`}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Study Progress by Subject */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="progress-title">
            Progresso por disciplina
          </h3>
          
          <div className="space-y-4">
            {mockSubjects.map((subject, index) => (
              <div key={index} data-testid={`subject-${index}`}>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold" data-testid={`subject-name-${index}`}>
                    {subject.name}
                  </span>
                  <span className="text-secondary text-sm" data-testid={`subject-progress-${index}`}>
                    {subject.progress}%
                  </span>
                </div>
                <ProgressBar progress={subject.progress} data-testid={`subject-bar-${index}`} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Settings */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="settings-title">
            Configurações
          </h3>
          
          <div className="space-y-4">
            <div 
              className="flex justify-between items-center p-3 bg-muted rounded-lg cursor-pointer"
              data-testid="setting-notifications"
            >
              <span>Notificações diárias</span>
              <div className="w-11 h-6 bg-secondary rounded-full relative">
                <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
              </div>
            </div>
            
            <div 
              className="flex justify-between items-center p-3 bg-muted rounded-lg cursor-pointer"
              data-testid="setting-study-time"
            >
              <span>Horário de estudo</span>
              <span className="text-muted-foreground">19:00 - 21:00</span>
            </div>
            
            <div 
              className="flex justify-between items-center p-3 bg-muted rounded-lg cursor-pointer"
              data-testid="setting-difficulty"
            >
              <span>Nível de dificuldade</span>
              <span className="text-muted-foreground">Intermediário</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Support */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h3 className="heading-font text-lg font-bold mb-4" data-testid="support-title">
            Suporte
          </h3>
          
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start" data-testid="button-help">
              ❓ Central de ajuda
            </Button>
            <Button variant="outline" className="w-full justify-start" data-testid="button-contact">
              💬 Falar com suporte
            </Button>
            <Button variant="outline" className="w-full justify-start" data-testid="button-bug-report">
              🐛 Reportar problema
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Logout */}
      <div className="text-center mt-8">
        <Button 
          variant="outline" 
          onClick={handleLogout}
          className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
          data-testid="button-logout"
        >
          Sair da conta
        </Button>
      </div>
    </div>
  );
}
