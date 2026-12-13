import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BacklogTrendPoint } from "@/types";
import { CHART_COLORS } from "@/components/charts/chartColors";

interface BacklogTrendChartProps {
  data: BacklogTrendPoint[];
  tone?: "emerald" | "rose";
}

export function BacklogTrendChart({ data, tone = "emerald" }: BacklogTrendChartProps) {
  const isRose = tone === "rose";
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        {!isRose && (
          <defs>
            <linearGradient id="backlogAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={CHART_COLORS.emerald} stopOpacity={0.3} />
              <stop offset="95%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
            </linearGradient>
          </defs>
        )}
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="day" axisLine={false} tickLine={false} fontSize={11} />
        <YAxis domain={[0, "auto"]} axisLine={false} tickLine={false} fontSize={12} />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="hours"
          stroke={isRose ? CHART_COLORS.rose : CHART_COLORS.emerald}
          strokeWidth={2.5}
          fill={isRose ? "#ffe4e6" : "url(#backlogAreaGradient)"}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
