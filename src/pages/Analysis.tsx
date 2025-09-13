import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SimpleBarChart, SimplePieChart } from "@/components/ui/simple-chart";
import { useProjectStore } from "@/lib/store";
import { BarChart3, PieChart, Activity, Target } from "lucide-react";

export default function Analysis() {
  const { selectedProject, issues, report } = useProjectStore();

  if (!selectedProject) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center h-96 text-center"
      >
        <BarChart3 className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-2">Analysis Dashboard</h2>
        <p className="text-muted-foreground">Select a project to view detailed analysis charts</p>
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