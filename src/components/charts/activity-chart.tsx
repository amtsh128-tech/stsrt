"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartTooltip } from "./chart-tooltip";

export interface ActivityPoint {
  label: string;
  created: number;
  completed: number;
}

export function ActivityChart({
  data,
  height = 240,
  showCreated = true,
  labels,
}: {
  data: ActivityPoint[];
  height?: number;
  showCreated?: boolean;
  labels?: { created: string; completed: string };
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="completedGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#65E6B4" stopOpacity={0.42} />
              <stop offset="100%" stopColor="#65E6B4" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="createdGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8075FF" stopOpacity={0.38} />
              <stop offset="100%" stopColor="#8075FF" stopOpacity={0.02} />
            </linearGradient>
          </defs>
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
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: "rgba(128,117,255,0.35)", strokeWidth: 1, strokeDasharray: "4 4" }}
          />
          {showCreated && (
            <Area
              type="monotone"
              dataKey="created"
              name={labels?.created ?? "Created"}
              stroke="#8075FF"
              strokeWidth={2}
              fill="url(#createdGradient)"
              animationDuration={1200}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: "#171A32" }}
            />
          )}
          <Area
            type="monotone"
            dataKey="completed"
            name={labels?.completed ?? "Completed"}
            stroke="#65E6B4"
            strokeWidth={2.2}
            fill="url(#completedGradient)"
            animationDuration={1400}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: "#171A32" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
