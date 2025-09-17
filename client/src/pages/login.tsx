import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // TODO: Implement actual authentication with Auth.js
    // For now, simulate login for Phase 0
    setTimeout(() => {
      setIsLoading(false);
      setLocation("/app");
    }, 1000);
  };

  return (
    <div className="login-container">
      <div className="heading-font logo" data-testid="app-logo">ENEM EXPRESS</div>
      
      <Card className="w-full max-w-[360px]">
        <CardContent className="pt-6">
          <h2 className="heading-font text-2xl font-bold mb-4" data-testid="login-title">
            Faça seu login
          </h2>
          <p className="text-muted-foreground mb-6" data-testid="login-subtitle">
            Entre na sua conta para acessar seus estudos
          </p>
          
          <form onSubmit={handleLogin} className="space-y-4" data-testid="login-form">
            <Input
              type="email"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="input-email"
            />
            <Input
              type="password"
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              data-testid="input-password"
            />
            <Button 
              type="submit" 
              className="w-full" 
              disabled={isLoading}
              data-testid="button-login"
            >
              {isLoading ? "Entrando..." : "Entrar"}
            </Button>
          </form>
          
          <div className="text-center mt-4">
            <a href="#" className="text-primary text-sm" data-testid="link-forgot-password">
              Esqueci minha senha
            </a>
          </div>
          
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground" data-testid="text-hotmart-info">
              <strong>Ainda não tem acesso?</strong><br />
              Compre seu plano na Hotmart com o mesmo e-mail para liberar automaticamente.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
