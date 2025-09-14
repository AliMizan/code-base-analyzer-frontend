import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Loader2, Github, ExternalLink } from "lucide-react";
import { analyzeGithubRepo, GitCloneRequest } from "@/lib/api";
import { useProjectStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";

interface GitHubAnalyzeDialogProps {
  children: React.ReactNode;
}

export function GitHubAnalyzeDialog({ children }: GitHubAnalyzeDialogProps) {
  const [open, setOpen] = useState(false);
  const [githubUrl, setGithubUrl] = useState("");
  const [projectName, setProjectName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setSelectedProject, setIssues, setReport, setLoading } = useProjectStore();
  const { toast } = useToast();

  const validateGithubUrl = (url: string): boolean => {
    const githubRegex = /^https:\/\/github\.com\/[\w\-]+\/[\w\-]+(?:\.git)?(?:\/)?$/;
    return githubRegex.test(url);
  };

  const extractRepoName = (url: string): string => {
    const match = url.match(/github\.com\/[\w\-]+\/([\w\-]+)(?:\.git)?(?:\/)?$/);
    return match ? match[1] : "";
  };

  const handleUrlChange = (value: string) => {
    setGithubUrl(value);
    if (validateGithubUrl(value) && !projectName) {
      setProjectName(extractRepoName(value));
    }
  };

  const handleAnalyze = async () => {
    if (!validateGithubUrl(githubUrl)) {
      toast({
        title: "Invalid GitHub URL",
        description: "Please enter a valid GitHub repository URL",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setLoading(true);

    try {
      const request: GitCloneRequest = {
        github_url: githubUrl,
        project_name: projectName || extractRepoName(githubUrl),
      };

      toast({
        title: "Analysis Started",
        description: "Cloning and analyzing repository...",
      });

      const response = await analyzeGithubRepo(request);
      
      // Update the store with the new data
      setSelectedProject(response.project_name);
      setIssues(response.issues);
      setReport(response.report);

      toast({
        title: "Analysis Complete",
        description:`Successfully analyzed ${response.project_name}`,
      });

      // Close dialog and reset form
      setOpen(false);
      setGithubUrl("");
      setProjectName("");
    } catch (error) {
      console.error("Analysis failed:", error);
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze repository",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Github className="w-5 h-5 text-primary" />
            Analyze GitHub Repository
          </DialogTitle>
          <DialogDescription>
            Enter a GitHub repository URL to clone and analyze for security issues
          </DialogDescription>
        </DialogHeader>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 py-4"
        >
          <div className="space-y-2">
            <Label htmlFor="github-url">GitHub Repository URL</Label>
            <div className="relative">
              <Input
                id="github-url"
                placeholder="https://github.com/username/repository"
                value={githubUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                className={`pr-10 ${
                  githubUrl && !validateGithubUrl(githubUrl) 
                    ? "border-destructive focus-visible:ring-destructive" 
                    : ""
                }`}
                disabled={isLoading}
              />
              {githubUrl && validateGithubUrl(githubUrl) && (
                <ExternalLink className="absolute right-3 top-3 h-4 w-4 text-green-500" />
              )}
            </div>
            {githubUrl && !validateGithubUrl(githubUrl) && (
              <p className="text-sm text-destructive">
                Please enter a valid GitHub repository URL
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-name">Project Name (Optional)</Label>
            <Input
              id="project-name"
              placeholder="Custom project name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              disabled={isLoading}
            />
            <p className="text-sm text-muted-foreground">
              Leave empty to use repository name
            </p>
          </div>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-3 rounded-md"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Cloning repository and running analysis...</span>
            </motion.div>
          )}
        </motion.div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAnalyze}
            disabled={!githubUrl || !validateGithubUrl(githubUrl) || isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Github className="w-4 h-4" />
                Analyze Repository
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
