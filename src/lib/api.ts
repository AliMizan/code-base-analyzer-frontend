const API_BASE = "https://codebase-analyzer-1-latest.onrender.com";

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
export interface GitCloneRequest {
  github_url: string;
  project_name?: string;
  config?: {
    [key: string]: any;
  };
}

export interface QARequest {
  question: string;
}

export interface QAResponse {
  answer: string;
  project_name?: string;
}

export interface ReportResponse {
  project_name: string;
  report: Report;
  issues:Issue[];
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

// export async function analyzeGithubRepo(request: GitCloneRequest): Promise<ReportResponse> {
//   const res = await fetch(`${API_BASE}/analyze/github`, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//     },
//     body: JSON.stringify(request),
//   });
  
//   if (!res.ok) {
//     throw new Error(`Failed to analyze repository: ${res.statusText}`);
//   }
  
//   return res.json();
// }

export async function analyzeGithubRepo(request: GitCloneRequest): Promise<ReportResponse> {
  // Apply default config if not provided
  const defaultConfig = {
    max_files: 100,
    enable_security_scan: true,
  };

  const finalRequest = {
    ...request,
    config: {
      ...defaultConfig,
      ...(request.config || {}),
    },
  };

  const res = await fetch(`${API_BASE}/analyze/github`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(finalRequest),
  });

  if (!res.ok) {
    throw new Error('Failed to analyze repository');
  }



  return res.json();
}

export async function askQuestion(projectName: string, question: string): Promise<QAResponse> {
  const res = await fetch(`${API_BASE}/qa/${encodeURIComponent(projectName)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ question } as QARequest),
  });
  
  if (!res.ok) {
    throw new Error(`Failed to ask question: ${res.statusText}`);
  }
  
  return res.json();
}
