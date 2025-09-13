import { useEffect, useState } from "react";
import { fetchProjects, getIssues } from "./api";
import LoadingScreen from "./components/LoadingScreen";
import Dashboard from "./components/Dashboard";
import IssuesTable from "./components/IssuesTable";
import Charts from "./components/Charts";
import Header from "./components/Header";

function App() {
  const [projectName, setProjectName] = useState("");
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchProjects().then(setProjects);
  }, []);

  useEffect(() => {
    if (!projectName) return;
    setLoading(true);
    getIssues(projectName)
      .then(setIssues)
      .finally(() => setLoading(false));
  }, [projectName]);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-center mb-6">
          <select
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="p-2 border rounded"
          >
            <option value="">Select a project</option>
            {projects.map((proj) => (
              <option key={proj} value={proj}>{proj}</option>
            ))}
          </select>
        </div>

        {loading && <LoadingScreen message="Analyzing and fetching issues..." />}

        {projectName && !loading && (
          <>
            <Header projectName={projectName} />
            <Dashboard projectName={projectName} />
            <IssuesTable issues={issues} />
            <Charts issues={issues} />
          </>
        )}
      </div>
    </div>
  );
}

export default App;
