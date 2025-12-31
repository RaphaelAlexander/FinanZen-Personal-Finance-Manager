
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Transaction } from '../types';
import { CATEGORY_COLORS } from '../constants';

interface ChartData {
    name: string;
    value: number;
}

interface CategoryPieChartProps {
    transactions: Transaction[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const total = payload[0].payload.value;
    return (
      <div className="p-2 text-sm bg-white border rounded-md shadow-lg dark:bg-gray-700 dark:border-gray-600">
        <p className="font-bold">{`${data.name}`}</p>
        <p>{`Total: ${total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`}</p>
      </div>
    );
  }
  return null;
};

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ transactions }) => {
    const data: ChartData[] = useMemo(() => {
        const expenseData: { [key: string]: number } = {};
        
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        transactions
            .filter(t => {
                const tDate = new Date(t.date);
                return t.type === 'expense' && tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
            })
            .forEach(t => {
                if (expenseData[t.category]) {
                    expenseData[t.category] += t.amount;
                } else {
                    expenseData[t.category] = t.amount;
                }
            });

        return Object.entries(expenseData)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

    }, [transactions]);

    if (data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No expense data for this month.
            </div>
        );
    }

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend iconSize={10} wrapperStyle={{fontSize: '12px'}} />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};
