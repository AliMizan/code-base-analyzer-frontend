import { SidebarTrigger } from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { useProjectStore } from "@/lib/store";
import { useIsBigScreen } from "@/hooks/use-big-screen";
import { Button } from "../ui/button";
import { Navigate, NavLink, useNavigate } from "react-router-dom";



export function Header() {
  const { selectedProject } = useProjectStore();
  const isBigScreen = useIsBigScreen();
   const navigate = useNavigate();

    const analyzeNewProject = () => {
    navigate('/');
    window.location.reload();
  };
 

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between h-14 md:h-16 px-3 md:px-6">
        <div className="flex items-center gap-2 md:gap-4">
          {!isBigScreen && <SidebarTrigger />}
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg gradient-bg flex items-center justify-center">
              <div className="w-3 h-3 md:w-4 md:h-4 bg-white rounded-sm"></div>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Code Analyzer
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">Security Analysis Dashboard</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {selectedProject && (
            <Badge variant="secondary" className="animate-fade-in hidden sm:inline-flex text-xs">
              <span className="hidden md:inline">Analyzing: </span>{selectedProject}
            </Badge>
          )}
           <Button onClick={analyzeNewProject}>Analyze New Project</Button>
        </div>
      </div>
    </header>
  );
}