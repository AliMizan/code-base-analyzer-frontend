export default function IssuesTable({ issues }) {
  return (
    <div className="overflow-x-auto bg-white rounded shadow">
      <table className="min-w-full table-auto border-collapse border border-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {["File", "Line", "Type", "Category", "Severity", "Confidence", "Description", "Suggestion"].map((header) => (
              <th key={header} className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-700">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {issues.map((issue, idx) => (
            <tr key={idx} className="hover:bg-gray-100">
              <td className="border border-gray-300 px-4 py-2">{issue.file_path}</td>
              <td className="border border-gray-300 px-4 py-2">{issue.line_number}</td>
              <td className="border border-gray-300 px-4 py-2">{issue.issue_type}</td>
              <td className="border border-gray-300 px-4 py-2">{issue.category}</td>
              <td className="border border-gray-300 px-4 py-2">{issue.severity}</td>
              <td className="border border-gray-300 px-4 py-2">{(issue.confidence * 100).toFixed(1)}%</td>
              <td className="border border-gray-300 px-4 py-2">{issue.description}</td>
              <td className="border border-gray-300 px-4 py-2">{issue.suggestion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
