import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SimpleBarChart, SimplePieChart } from "@/components/ui/simple-chart";
import { useProjectStore } from "@/lib/store";
import { fetchProjects } from "@/lib/api";
import { BarChart3, PieChart, Activity, Target, Github, Plus } from "lucide-react";
import { GitHubAnalyzeDialog } from "@/components/github-analyze-dialog";
import { Button } from "@/components/ui/button";

export default function Analysis() {
  const [projects, setProjects] = useState<string[]>([]);
  const { selectedProject, setSelectedProject, issues, report } = useProjectStore();

  // Fetch projects on component mount
  useEffect(() => {
    fetchProjects().then(setProjects);
  }, []);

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
          <BarChart3 className="w-20 h-20 text-primary mb-4 mx-auto" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
            Analysis Dashboard
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Select a project from the dropdown below to view detailed analysis charts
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
              <SelectValue placeholder="Choose a project to analyze" />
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
              className="text-sm text-muted-foreground mt-4"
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
            Explore comprehensive visualizations including severity distributions, category breakdowns, 
            and confidence metrics to gain insights into your project's security posture.
          </p>
        </motion.div>
      </motion.div>
    );
  }

  if (!issues.length) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center h-96"
      >
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-semibold">Loading Analysis</h2>
        <p className="text-muted-foreground">Preparing charts and insights...</p>
      </motion.div>
    );
  }

  // Data processing for charts
  const issuesByCategory = issues.reduce((acc, issue) => {
    acc[issue.category] = (acc[issue.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categoryChartData = Object.entries(issuesByCategory).map(([category, count]) => ({
    category,
    count
  }));

  const issuesBySeverity = issues.reduce((acc, issue) => {
    acc[issue.severity] = (acc[issue.severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const severityChartData = Object.entries(issuesBySeverity).map(([severity, count]) => ({
    name: severity.charAt(0).toUpperCase() + severity.slice(1),
    value: count,
    color: {
      critical: '#EF4444',
      high: '#F97316', 
      medium: '#EAB308',
      low: '#22C55E'
    }[severity] || '#6B7280'
  }));

  const confidenceDistribution = issues.reduce((acc, issue) => {
    const range = Math.floor(issue.confidence * 10) * 10;
    const key = `${range}-${range + 10}%`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const confidenceChartData = Object.entries(confidenceDistribution).map(([range, count]) => ({
    range,
    count
  }));

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Analysis Dashboard
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Detailed insights and visualizations for <Badge variant="outline">{selectedProject}</Badge>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="text-xs md:text-sm">{issues.length} Total Issues</Badge>
          <Badge variant="outline" className="text-xs md:text-sm">{Object.keys(issuesByCategory).length} Categories</Badge>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6"
      >
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Issues by Category
            </CardTitle>
            <CardDescription>
              Distribution of security issues across different categories
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={categoryChartData}
              dataKey="count"
              nameKey="category"
              color="hsl(var(--primary))"
              height={300}
            />
          </CardContent>
        </Card>

        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-accent" />
              Severity Distribution
            </CardTitle>
            <CardDescription>
              Breakdown of issues by severity level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SimplePieChart
              data={severityChartData}
              height={300}
            />
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6"
      >
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-orange-500" />
              Confidence Distribution
            </CardTitle>
            <CardDescription>
              Analysis confidence levels for detected issues
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={confidenceChartData}
              dataKey="count"
              nameKey="range"
              color="hsl(var(--warning))"
              height={300}
            />
          </CardContent>
        </Card>

        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-green-500" />
              Analysis Summary
            </CardTitle>
            <CardDescription>
              Key metrics and findings from the security analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <div className="text-2xl font-bold text-primary">{categoryChartData.length}</div>
                <div className="text-sm text-muted-foreground">Issue Categories</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <div className="text-2xl font-bold text-accent">
                  {(issues.reduce((acc, issue) => acc + issue.confidence, 0) / issues.length * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Avg Confidence</div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Top Categories</h4>
              {categoryChartData
                .sort((a, b) => b.count - a.count)
                .slice(0, 5)
                .map((item, index) => (
                  <motion.div
                    key={item.category}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="flex justify-between items-center p-2 rounded bg-background/50"
                  >
                    <span className="text-sm font-medium capitalize">{item.category}</span>
                    <Badge variant="secondary">{item.count}</Badge>
                  </motion.div>
                ))
              }
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}