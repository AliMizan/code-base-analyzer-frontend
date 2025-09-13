import { useEffect, useState } from "react";
import { fetchReport } from "../api";

export default function Dashboard({ projectName }) {
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetchReport(projectName).then(setReport);
  }, [projectName]);

  if (!report) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-blue-100 p-4 rounded shadow text-center">
        <h3 className="font-semibold">Files Analyzed</h3>
        <p className="text-2xl">{report.total_files_analyzed}</p>
      </div>
      <div className="bg-green-100 p-4 rounded shadow text-center">
        <h3 className="font-semibold">Lines of Code</h3>
        <p className="text-2xl">{report.total_lines_of_code}</p>
      </div>
      <div className="bg-red-100 p-4 rounded shadow text-center">
        <h3 className="font-semibold">Issues Found</h3>
        <p className="text-2xl">{report.total_issues_found}</p>
      </div>
      <div className="bg-yellow-100 p-4 rounded shadow text-center">
        <h3 className="font-semibold">Security Score</h3>
        <p className="text-2xl">{report.security_score}</p>
      </div>
    </div>
  );
}
