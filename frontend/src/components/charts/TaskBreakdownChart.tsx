import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { TaskBreakdownPoint } from "@/types";
import { CHART_COLORS } from "@/components/charts/chartColors";

interface TaskBreakdownChartProps {
  data: TaskBreakdownPoint[];
}

const SLICE_COLORS = [CHART_COLORS.emerald, CHART_COLORS.amber, CHART_COLORS.rose];

export function TaskBreakdownChart({ data }: TaskBreakdownChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          innerRadius={65}
          outerRadius={90}
          paddingAngle={4}
        >
          {data.map((entry, idx) => (
            <Cell key={entry.name} fill={SLICE_COLORS[idx % SLICE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
