
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Transaction } from '../types';

interface ChartData {
  name: string;
  Income: number;
  Expenses: number;
}

interface MonthlyBarChartProps {
  transactions: Transaction[];
}

const formatYAxis = (tickItem: number) => {
  return tickItem > 1000 ? `${(tickItem / 1000).toFixed(0)}k` : tickItem.toString();
};

export const MonthlyBarChart: React.FC<MonthlyBarChartProps> = ({ transactions }) => {
  const data = useMemo(() => {
    const monthlyData: { [key: string]: { Income: number; Expenses: number } } = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    transactions.forEach(t => {
      const date = new Date(t.date);
      const year = date.getFullYear();
      const month = date.getMonth();
      const key = `${year}-${month}`;

      if (!monthlyData[key]) {
        monthlyData[key] = { Income: 0, Expenses: 0 };
      }

      if (t.type === 'income') {
        monthlyData[key].Income += t.amount;
      } else {
        monthlyData[key].Expenses += t.amount;
      }
    });

    return Object.entries(monthlyData)
      .map(([key, value]) => {
        const [year, month] = key.split('-').map(Number);
        return {
          name: `${monthNames[month]} '${String(year).slice(2)}`,
          Income: value.Income,
          Expenses: value.Expenses,
          timestamp: new Date(year, month).getTime()
        };
      })
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-6); // Show last 6 months
  }, [transactions]);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Not enough data for monthly comparison.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{
            top: 5,
            right: 20,
            left: -10,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128, 128, 128, 0.2)" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={formatYAxis} tick={{ fontSize: 12 }} />
          <Tooltip 
             formatter={(value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
             cursor={{fill: 'rgba(230, 230, 230, 0.2)'}}
             contentStyle={{ 
                 backgroundColor: 'rgba(255, 255, 255, 0.8)', 
                 border: '1px solid #ccc',
                 borderRadius: '5px' 
             }}
          />
          <Legend wrapperStyle={{fontSize: '14px'}} />
          <Bar dataKey="Income" fill="#22c55e" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
