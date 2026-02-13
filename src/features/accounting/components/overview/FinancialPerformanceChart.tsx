
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useThemeStore } from '../../../../lib/themeStore';

interface Props {
  data: { name: string; revenues: number; expenses: number }[];
}

const FinancialPerformanceChart: React.FC<Props> = ({ data }) => {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 0, left: -20, bottom: 5 }}>
          <XAxis dataKey="name" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 10, fontWeight: 'bold' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: isDark ? '#334155' : '#f1f5f9' }}
            contentStyle={{ backgroundColor: isDark ? '#1e293b' : '#fff', border: 'none', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
          />
          <Legend wrapperStyle={{ fontSize: "10px", fontWeight: "bold" }} />
          <Bar dataKey="revenues" name="الإيرادات" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="expenses" name="المصروفات" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FinancialPerformanceChart;