'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type DailyEvolution = {
  date: string;
  ingresos: number;
  gastos: number;
};

export default function MonthlyEvolutionChart({
  data,
}: {
  data: DailyEvolution[];
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-gray-400">
        Añade movimientos para ver la evolución mensual.
      </div>
    );
  }

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 20, right: 20, left: 0, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: '#6b7280' }}
            tickLine={false}
            axisLine={false}
          />

          <YAxis
            tick={{ fontSize: 12, fill: '#6b7280' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value} €`}
          />

          <Tooltip
            formatter={(value, name) => [
              `${Number(value).toFixed(2)} €`,
              name === 'ingresos' ? 'Ingresos' : 'Gastos',
            ]}
          />

          <Legend
            formatter={(value) =>
              value === 'ingresos' ? 'Ingresos' : 'Gastos'
            }
          />

          <Line
            type="monotone"
            dataKey="ingresos"
            stroke="#2F7D63"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />

          <Line
            type="monotone"
            dataKey="gastos"
            stroke="#DC2626"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}