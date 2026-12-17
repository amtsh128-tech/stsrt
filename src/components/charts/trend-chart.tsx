"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartTooltip } from "./chart-tooltip";

export function CompletionTrend({
  data,
  height = 240,
  labels,
}: {
  data: { label: string; completed: number; created: number }[];
  height?: number;
  labels?: { completed: string; created: string };
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 6" stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
            dy={6}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
            width={44}
            allowDecimals={false}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgba(128,117,255,0.25)" }} />
          <Line
            type="monotone"
            dataKey="created"
            name={labels?.created ?? "Created"}
            stroke="#8075FF"
            strokeWidth={2}
            dot={false}
            strokeDasharray="5 5"
            animationDuration={1100}
          />
          <Line
            type="monotone"
            dataKey="completed"
            name={labels?.completed ?? "Completed"}
            stroke="#35D6E8"
            strokeWidth={2.4}
            dot={{ r: 2.5, fill: "#35D6E8", strokeWidth: 0 }}
            activeDot={{ r: 5, strokeWidth: 2, stroke: "#171A32" }}
            animationDuration={1300}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PriorityBars({
  data,
  height = 200,
}: {
  data: { label: string; value: number; color: string }[];
  height?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 6" stroke="var(--chart-grid)" horizontal={false} />
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            tickLine={false}
            axisLine={false}
            width={82}
            tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(128,117,255,0.08)" }} />
          <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={16} animationDuration={900}>
            {data.map((entry) => (
              <Cell key={entry.label} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
