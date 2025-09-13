import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Charts({ issues }) {
  const data = issues.reduce((acc, issue) => {
    const category = issue.category;
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.keys(data).map((key) => ({
    category: key,
    count: data[key]
  }));

  return (
    <div className="bg-white rounded shadow p-4 mt-6">
      <h3 className="text-lg font-bold mb-4">Issues by Category</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <XAxis dataKey="category" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#4F46E5" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
