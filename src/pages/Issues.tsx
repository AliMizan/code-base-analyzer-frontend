import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, Search, Filter, FileText, ExternalLink, Github, Plus } from "lucide-react";
import { useProjectStore } from "@/lib/store";
import { Issue, fetchProjects } from "@/lib/api";
import { GitHubAnalyzeDialog } from "@/components/github-analyze-dialog";

export default function Issues() {
  const [projects, setProjects] = useState<string[]>([]);
  const { selectedProject, setSelectedProject, issues } = useProjectStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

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
          <AlertTriangle className="w-20 h-20 text-primary mb-4 mx-auto" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
            Issues Management
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Select a project from the dropdown below to view and manage security issues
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
              <SelectValue placeholder="Choose a project to analyze issues" />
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
            View detailed information about security issues, filter by severity and category, 
            and get actionable suggestions to resolve vulnerabilities in your codebase.
          </p>
        </motion.div>
      </motion.div>
    );
  }

  // Get unique categories and severities for filters
  const categories = [...new Set(issues.map(issue => issue.category))];
  const severities = [...new Set(issues.map(issue => issue.severity))];

  // Filter issues based on search and filters
  const filteredIssues = issues.filter(issue => {
    const matchesSearch = searchTerm === "" || 
      issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.file_path.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.suggestion.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSeverity = severityFilter === "all" || issue.severity === severityFilter;
    const matchesCategory = categoryFilter === "all" || issue.category === categoryFilter;
    
    return matchesSearch && matchesSeverity && matchesCategory;
  });

  const getSeverityVariant = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-500';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-yellow-500';
      case 'low': return 'text-green-500';
      default: return 'text-gray-500';
    }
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
            Security Issues
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Detailed view of security issues in <Badge variant="outline">{selectedProject}</Badge>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="text-xs md:text-sm">{filteredIssues.length} of {issues.length} Issues</Badge>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filter & Search Issues
            </CardTitle>
            <CardDescription>
              Find specific issues by description, file path, or apply filters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search issues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 text-sm"
                />
              </div>
              
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  {severities.map(severity => (
                    <SelectItem key={severity} value={severity}>
                      <span className="capitalize">{severity}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      <span className="capitalize">{category}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button 
                variant="outline" 
                size="sm"
                className="text-xs"
                onClick={() => {
                  setSearchTerm("");
                  setSeverityFilter("all");
                  setCategoryFilter("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Issues List
            </CardTitle>
            <CardDescription>
              Detailed information about each security issue found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredIssues.length === 0 ? (
              <div className="text-center py-12">
                <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Issues Found</h3>
                <p className="text-muted-foreground text-sm">
                  {searchTerm || severityFilter !== "all" || categoryFilter !== "all" 
                    ? "Try adjusting your filters or search terms" 
                    : "No security issues detected in this project"}
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>File</TableHead>
                        <TableHead>Line</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Confidence</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Suggestion</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredIssues.map((issue, index) => (
                        <motion.tr
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6 + index * 0.05 }}
                          className="hover:bg-muted/50 transition-colors"
                        >
                          <TableCell className="font-mono text-sm max-w-xs truncate">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-muted-foreground" />
                              <span title={issue.file_path}>{issue.file_path}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{issue.line_number}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-xs">
                              {issue.issue_type}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs capitalize">
                              {issue.category}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={getSeverityVariant(issue.severity)}
                              className="capitalize"
                            >
                              {issue.severity}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-medium ${getSeverityColor(issue.severity)}`}>
                                {(issue.confidence * 100).toFixed(1)}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-md">
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {issue.description}
                            </p>
                          </TableCell>
                          <TableCell className="max-w-md">
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {issue.suggestion}
                            </p>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Card View */}
                <div className="lg:hidden space-y-4">
                  {filteredIssues.map((issue, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + index * 0.1 }}
                      className="cyber-card p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            <span className="font-mono text-sm truncate" title={issue.file_path}>
                              {issue.file_path}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">Line {issue.line_number}</Badge>
                            <Badge 
                              variant={getSeverityVariant(issue.severity)}
                              className="capitalize text-xs"
                            >
                              {issue.severity}
                            </Badge>
                          </div>
                        </div>
                        <span className={`text-sm font-medium ${getSeverityColor(issue.severity)}`}>
                          {(issue.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {issue.issue_type}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {issue.category}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <h4 className="text-sm font-medium text-foreground mb-1">Description</h4>
                          <p className="text-sm text-muted-foreground">
                            {issue.description}
                          </p>
                        </div>
                        
                        <div>
                          <h4 className="text-sm font-medium text-foreground mb-1">Suggestion</h4>
                          <p className="text-sm text-muted-foreground">
                            {issue.suggestion}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}