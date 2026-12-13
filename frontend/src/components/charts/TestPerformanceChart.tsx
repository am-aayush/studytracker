import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TestScorePoint } from "@/types";
import { CHART_COLORS } from "@/components/charts/chartColors";

interface TestPerformanceChartProps {
  data: TestScorePoint[];
}

export function TestPerformanceChart({ data }: TestPerformanceChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={11} />
        <YAxis domain={[0, 100]} axisLine={false} tickLine={false} fontSize={12} />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="score"
          stroke={CHART_COLORS.indigo}
          strokeWidth={3}
          dot={{ r: 4, fill: CHART_COLORS.indigo }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
