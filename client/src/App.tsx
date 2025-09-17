import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Home from "@/pages/home";
import Library from "@/pages/library";
import CategoryPage from "@/pages/category/[slug]";
import ItemPage from "@/pages/item/[id]";
import Essay from "@/pages/essay";
import Profile from "@/pages/profile";
import Admin from "@/pages/admin";
import Header from "@/components/layout/header";
import TabBar from "@/components/layout/tab-bar";

function Router() {
  return (
    <div className="app-container">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/app" component={Home} />
        <Route path="/app/categoria" component={Library} />
        <Route path="/app/categoria/:slug" component={CategoryPage} />
        <Route path="/app/item/:id" component={ItemPage} />
        <Route path="/app/redacao" component={Essay} />
        <Route path="/app/perfil" component={Profile} />
        <Route path="/admin" component={Admin} />
        <Route component={NotFound} />
      </Switch>
      
      {/* Header - shown only when logged in */}
      <Header />
      
      {/* Tab Bar - shown only when logged in */}
      <TabBar />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
