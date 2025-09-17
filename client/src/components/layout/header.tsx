import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Header() {
  // Mock user data for Phase 0
  const mockUser = {
    planTier: "Enem Pro"
  };

  const handleLogout = () => {
    // TODO: Implement logout with Auth.js
    alert("Logout será implementado na próxima fase");
  };

  return (
    <div className="flex items-center justify-between p-4 border-b border-border bg-card" data-testid="app-header">
      <div className="flex items-center gap-3">
        <h1 className="heading-font text-xl font-bold" data-testid="app-title">
          ENEM EXPRESS
        </h1>
        <Badge variant="secondary" data-testid="plan-badge">
          {mockUser.planTier}
        </Badge>
      </div>
      <Button 
        variant="outline" 
        size="sm"
        onClick={handleLogout}
        data-testid="button-logout"
      >
        Sair
      </Button>
    </div>
  );
}
