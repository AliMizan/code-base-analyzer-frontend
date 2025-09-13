const API_BASE = "http://localhost:8000";

export interface Issue {
  file_path: string;
  line_number: number;
  issue_type: string;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  confidence: number;
  description: string;
  suggestion: string;
}

export interface Report {
  total_files_analyzed: number;
  total_lines_of_code: number;
  total_issues_found: number;
  security_score: number;
}

export async function getIssues(
  projectName: string, 
  category: string = "", 
  severity: string = ""
): Promise<Issue[]> {
  const url = new URL(`${API_BASE}/issues/${projectName}`);
  if (category) url.searchParams.append("category", category);
  if (severity) url.searchParams.append("severity", severity);
  const res = await fetch(url);
  return res.json();
}

export async function fetchProjects(): Promise<string[]> {
  const res = await fetch(`${API_BASE}/projects`);
  return res.json();
}

export async function fetchReport(projectName: string): Promise<Report> {
  const res = await fetch(`${API_BASE}/report/${projectName}`);
  return res.json();
}
