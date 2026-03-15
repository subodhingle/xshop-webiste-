import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../lib/api';
import Spinner from '../components/ui/Spinner';

export default function Analytics() {
  const { data: sales, isLoading } = useQuery({
    queryKey: ['sales-report'],
    queryFn: () => api.get('/analytics/sales?period=daily').then(r => r.data)
  });

  const { data: users } = useQuery({
    queryKey: ['user-metrics'],
    queryFn: () => api.get('/analytics/users').then(r => r.data)
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Analytics</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4">Daily Revenue</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={sales || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tickFormatter={d => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [`$${Number(v).toFixed(2)}`]} />
              <Line type="monotone" dataKey="total_revenue" stroke="#f97316" strokeWidth={2} name="Revenue" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4">Daily Orders</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={sales || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tickFormatter={d => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="total_orders" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4">User Activity</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={users || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tickFormatter={d => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="active_users" stroke="#8b5cf6" strokeWidth={2} name="Active Users" dot={false} />
              <Line type="monotone" dataKey="new_users"    stroke="#10b981" strokeWidth={2} name="New Users"    dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4">Avg Order Value</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={sales || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tickFormatter={d => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [`$${Number(v).toFixed(2)}`]} />
              <Line type="monotone" dataKey="avg_order_value" stroke="#f59e0b" strokeWidth={2} name="AOV" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
