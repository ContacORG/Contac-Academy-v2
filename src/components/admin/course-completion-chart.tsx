"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export function CourseCompletionChart({
  data,
}: {
  data: { name: string; conclusao: number }[];
}) {
  if (data.length === 0) {
    return <p className="text-sm text-faint">Nenhum curso publicado ainda.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 44)}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 28, top: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1E6EC" horizontal={false} />
        <XAxis
          type="number"
          domain={[0, 100]}
          tick={{ fontSize: 12, fill: "#8B98A6" }}
          axisLine={{ stroke: "#E1E6EC" }}
          tickLine={false}
          unit="%"
        />
        <YAxis
          type="category"
          dataKey="name"
          width={150}
          tick={{ fontSize: 12, fill: "#17222E" }}
          axisLine={{ stroke: "#E1E6EC" }}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "#F6F8FB" }}
          formatter={(value) => [`${value}%`, "Conclusão média"]}
          contentStyle={{
            background: "#FFFFFF",
            border: "1px solid #E1E6EC",
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Bar dataKey="conclusao" fill="#F9BC06" radius={[0, 4, 4, 0]} barSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
