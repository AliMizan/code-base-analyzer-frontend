import { useState, useEffect } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { fetchProjects } from "@/lib/api";
import { useProjectStore } from "@/lib/store";

export function Header() {
  const [projects, setProjects] = useState<string[]>([]);
  const { selectedProject, setSelectedProject } = useProjectStore();

  useEffect(() => {
    fetchProjects().then(setProjects);
  }, []);

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between h-16 px-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm"></div>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Code Analyzer
              </h1>
              <p className="text-xs text-muted-foreground">Security Analysis Dashboard</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-64 bg-background/50 border-border">
              <SelectValue placeholder="Select a project" />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project} value={project}>
                  {project}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {selectedProject && (
            <Badge variant="secondary" className="animate-fade-in">
              Analyzing: {selectedProject}
            </Badge>
          )}
        </div>
      </div>
    </header>
  );
}