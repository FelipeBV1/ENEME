import { useLocation } from "wouter";
import { Home, BookOpen, PenTool, User } from "lucide-react";

export default function TabBar() {
  const [location, setLocation] = useLocation();

  const tabs = [
    { 
      id: "home", 
      label: "Hoje", 
      icon: Home, 
      path: "/app",
      testId: "tab-home"
    },
    { 
      id: "library", 
      label: "Biblioteca", 
      icon: BookOpen, 
      path: "/app/categoria",
      testId: "tab-library"
    },
    { 
      id: "essay", 
      label: "Redação", 
      icon: PenTool, 
      path: "/app/redacao",
      testId: "tab-essay"
    },
    { 
      id: "profile", 
      label: "Perfil", 
      icon: User, 
      path: "/app/perfil",
      testId: "tab-profile"
    }
  ];

  const isActive = (path: string) => {
    if (path === "/app") {
      return location === "/app" || location === "/";
    }
    return location.startsWith(path);
  };

  return (
    <nav className="tab-bar" data-testid="tab-bar">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = isActive(tab.path);
        
        return (
          <div
            key={tab.id}
            className={`tab-item ${active ? "active" : ""}`}
            onClick={() => setLocation(tab.path)}
            data-testid={tab.testId}
          >
            <Icon className="tab-icon" />
            <span className="tab-label">{tab.label}</span>
          </div>
        );
      })}
    </nav>
  );
}
