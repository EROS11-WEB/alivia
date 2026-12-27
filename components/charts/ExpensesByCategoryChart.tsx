'use client';

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

type CategoryExpense = {
  category: string;
  amount: number;
};

const COLORS = [
  '#0F3D2E',
  '#2F7D63',
  '#64B89A',
  '#A7DCC8',
  '#D7EFE5',
  '#F4B860',
  '#D9785A',
  '#8B6FB3',
];

export default function ExpensesByCategoryChart({
  data,
}: {
  data: CategoryExpense[];
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[280px] items-center justify-center text-sm text-gray-400">
        Añade gastos para ver el gráfico por categorías.
      </div>
    );
  }

  const chartData = data.map((item) => ({
    name: item.category,
    value: Number(item.amount.toFixed(2)),
  }));

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="45%"
            innerRadius={58}
            outerRadius={92}
            paddingAngle={3}
          >
            {chartData.map((item, index) => (
              <Cell
                key={`${item.name}-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>

          <Tooltip
            formatter={(value) => [`${Number(value).toFixed(2)} €`, 'Gasto']}
          />

          <Legend
            verticalAlign="bottom"
            iconType="circle"
            formatter={(value) => (
              <span className="text-sm text-gray-600">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}