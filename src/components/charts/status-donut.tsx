"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartTooltip } from "./chart-tooltip";

export interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

export function StatusDonut({
  data,
  total,
  centerLabel,
  size = 180,
}: {
  data: DonutSlice[];
  total: number;
  centerLabel?: string;
  size?: number;
}) {
  const safeData = data.every((slice) => slice.value === 0)
    ? [{ name: "empty", value: 1, color: "rgba(255,255,255,0.08)" }]
    : data;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={safeData}
            dataKey="value"
            nameKey="name"
            innerRadius="68%"
            outerRadius="96%"
            paddingAngle={3}
            cornerRadius={6}
            stroke="none"
            animationDuration={900}
          >
            {safeData.map((slice, index) => (
              <Cell key={`${slice.name}-${index}`} fill={slice.color} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
        <span className="tabular text-[26px] font-bold leading-none text-fg">{total}</span>
        <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
          {centerLabel}
        </span>
      </div>
    </div>
  );
}
