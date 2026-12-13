import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HoursSeriesPoint } from "@/types";
import { CHART_COLORS } from "@/components/charts/chartColors";

interface PlannedVsActualChartProps {
  data: HoursSeriesPoint[];
}

export function PlannedVsActualChart({ data }: PlannedVsActualChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="day" axisLine={false} tickLine={false} fontSize={12} />
        <YAxis axisLine={false} tickLine={false} fontSize={12} />
        <Tooltip />
        <Bar dataKey="planned" fill="#c7d2fe" radius={[4, 4, 0, 0]} />
        <Bar dataKey="actual" fill={CHART_COLORS.indigo} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
