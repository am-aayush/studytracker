import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SubjectProgressPoint } from "@/types";
import { CHART_COLORS } from "@/components/charts/chartColors";

interface SubjectProgressChartProps {
  data: SubjectProgressPoint[];
}

export function SubjectProgressChart({ data }: SubjectProgressChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart layout="vertical" data={data} margin={{ left: 12 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
        <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} fontSize={12} />
        <YAxis
          type="category"
          dataKey="subject"
          axisLine={false}
          tickLine={false}
          width={72}
          fontSize={12}
        />
        <Tooltip />
        <Bar dataKey="value" fill={CHART_COLORS.indigo} radius={[0, 5, 5, 0]} barSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}
