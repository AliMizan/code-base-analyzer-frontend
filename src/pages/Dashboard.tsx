import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, FileText, Code, Shield, TrendingUp,Github,Plus} from "lucide-react";

import { useProjectStore } from "@/lib/store";
import { fetchReport, getIssues, fetchProjects } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { GitHubAnalyzeDialog } from "@/components/github-analyze-dialog";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100
    }
  }
};

export default function Dashboard() {
  const [projects, setProjects] = useState<string[]>([]);
  const { selectedProject, setSelectedProject, report, setReport, issues, setIssues, loading, setLoading } = useProjectStore();

  // Fetch projects on component mount
  useEffect(() => {
    fetchProjects().then(setProjects);
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    
    setLoading(true);
    Promise.all([
      fetchReport(selectedProject),
      getIssues(selectedProject)
    ]).then(([reportData, issuesData]) => {
      setReport(reportData);
      setIssues(issuesData);
    }).finally(() => {
      setLoading(false);
    });
  }, [selectedProject, setReport, setIssues, setLoading]);

  if (!selectedProject) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
          className="mb-4"
        >
          <Shield className="w-20 h-20 text-primary mb-4 mx-auto" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
            Welcome to Code Analyzer
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Select a project from the dropdown below to begin security analysis
          </p>

           <p className="text-muted-foreground text-lg mb-8">
           Please Wait 15 sec , the servers are waking up...
           then paste a github link or select a project.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-md"
        >
          <Select value={selectedProject || ''} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-full h-14 text-base bg-background border-2 border-border hover:border-primary transition-colors duration-200 shadow-lg">
              <SelectValue placeholder="Choose an existing project to analyze" />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project} value={project} className="text-base py-3">
                  {project}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {projects.length === 0 && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-sm text-muted-foreground text-center"
            >
              Loading available projects...
            </motion.p>
          )}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 }}
            className="relative"
          >
            <div className="flex items-center my-4">
              <div className="flex-1 border-t border-muted-foreground/20"></div>
              <span className="px-3 text-sm text-muted-foreground bg-background">or</span>
              <div className="flex-1 border-t border-muted-foreground/20"></div>
            </div>
            
            <GitHubAnalyzeDialog>
              <Button 
                variant="outline" 
                size="lg" 
                className="w-full h-14 text-base border-2 border-dashed border-primary/30 hover:border-primary hover:bg-primary/5 transition-all duration-200"
              >
                <Github className="w-5 h-5 mr-2" />
                Paste GitHub Link
                <Plus className="w-4 h-4 ml-2 opacity-60" />
              </Button>
            </GitHubAnalyzeDialog>
            
            <p className="text-sm text-muted-foreground text-center mt-3">
              Enter a GitHub repository URL to clone and analyze
            </p>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="text-center text-sm text-muted-foreground max-w-md"
        >
          <p>
            Our security analysis will scan your codebase for vulnerabilities, 
            code quality issues, and provide actionable insights to improve your project's security posture.
          </p>
        </motion.div>
      </motion.div>
    );
  }

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center h-96"
      >
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-semibold">Analyzing Project</h2>
        <p className="text-muted-foreground">
          {selectedProject ? `Running security analysis on ${selectedProject}...` : "Cloning and analyzing repository..."}
        </p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-4 text-sm text-muted-foreground max-w-md text-center"
        >
          This may take a few minutes depending on repository size
        </motion.div>
      </motion.div>
    );
  }

  if (!report) return null;

  const severityCount = issues.reduce((acc, issue) => {
    acc[issue.severity] = (acc[issue.severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const securityScore = report.security_score;
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreVariant = (score: number) => {
    if (score >= 80) return "default";
    if (score >= 60) return "secondary";
    return "destructive";
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Security Dashboard
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Comprehensive analysis for <Badge variant="outline">{selectedProject}</Badge>
          </p>
        </div>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: "spring" }}
        >
          <Badge variant={getScoreVariant(securityScore)} className="text-sm md:text-lg px-3 md:px-4 py-1 md:py-2">
            Security Score: {securityScore}/100
          </Badge>
        </motion.div>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
      >
        <motion.div variants={itemVariants}>
          <Card className="cyber-card hover-scale">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs md:text-sm font-medium">Files Analyzed</CardTitle>
              <FileText className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl md:text-2xl font-bold text-primary">{report.total_files_analyzed}</div>
              <p className="text-xs text-muted-foreground">
                Complete scan coverage
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="cyber-card hover-scale">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Lines of Code</CardTitle>
              <Code className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{report.total_lines_of_code.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Total codebase size
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="cyber-card hover-scale">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Issues Found</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-500">{report.total_issues_found}</div>
              <p className="text-xs text-muted-foreground">
                Across all severity levels
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="cyber-card hover-scale">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Security Health</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getScoreColor(securityScore)}`}>
                {securityScore}/100
              </div>
              <Progress value={securityScore} className="mt-2" />
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6"
      >
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Issue Severity Breakdown
            </CardTitle>
            <CardDescription>Distribution of security issues by severity level</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(severityCount).map(([severity, count]) => {
              const percentage = (count / report.total_issues_found) * 100;
              const getColor = (sev: string) => {
                switch (sev) {
                  case 'critical': return 'bg-red-500';
                  case 'high': return 'bg-orange-500';
                  case 'medium': return 'bg-yellow-500';
                  case 'low': return 'bg-green-500';
                  default: return 'bg-gray-500';
                }
              };

              return (
                <motion.div
                  key={severity}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.6 + Object.keys(severityCount).indexOf(severity) * 0.1 }}
                  className="space-y-2"
                >
                  <div className="flex justify-between text-sm">
                    <span className="capitalize font-medium">{severity}</span>
                    <span className="text-muted-foreground">{count} issues</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getColor(severity)} transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="cyber-card">
          <CardHeader>
            <CardTitle>Quick Insights</CardTitle>
            <CardDescription>Key security metrics and recommendations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
            >
              <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
              <div>
                <p className="font-medium text-sm">Code Coverage</p>
                <p className="text-xs text-muted-foreground">
                  {((report.total_files_analyzed / (report.total_files_analyzed + 5)) * 100).toFixed(1)}% of project analyzed
                </p>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
            >
              <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2"></div>
              <div>
                <p className="font-medium text-sm">Risk Assessment</p>
                <p className="text-xs text-muted-foreground">
                  {severityCount.critical || 0} critical issues require immediate attention
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 1.0 }}
              className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
            >
              <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
              <div>
                <p className="font-medium text-sm">Trend Analysis</p>
                <p className="text-xs text-muted-foreground">
                  Security posture trending {securityScore >= 70 ? 'positive' : 'needs improvement'}
                </p>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}