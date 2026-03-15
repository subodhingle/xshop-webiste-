import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { ShoppingBag, DollarSign, Users, TrendingUp } from 'lucide-react';
import api from '../lib/api';

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 rounded-lg ${color}`}>{icon}</div>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
      {sub && <p className="text-xs text-green-600 mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [realtime, setRealtime] = useState({ ordersToday: 0, revenueToday: 0, activeUsers: 0 });
  const wsRef = useRef(null);

  const { data } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/analytics/dashboard').then(r => r.data),
    refetchInterval: 30000
  });

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3010/ws');
    wsRef.current = ws;
    ws.onmessage = e => {
      const msg = JSON.parse(e.data);
      if (msg.type === 'metrics_update') setRealtime(msg.data);
    };
    return () => ws.close();
  }, []);

  const salesData = data?.salesData || [];
  const topProducts = data?.topProducts || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2 text-sm text-green-600">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Live
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<ShoppingBag size={20} className="text-blue-600" />}   label="Orders Today"   value={realtime.ordersToday}                    color="bg-blue-50" />
        <StatCard icon={<DollarSign size={20} className="text-green-600" />}   label="Revenue Today"  value={`$${realtime.revenueToday?.toFixed(2)}`}  color="bg-green-50" />
        <StatCard icon={<Users size={20} className="text-purple-600" />}       label="Active Users"   value={realtime.activeUsers}                     color="bg-purple-50" />
        <StatCard icon={<TrendingUp size={20} className="text-orange-600" />}  label="Conversion"     value={`${data?.conversion?.conversionRate || 0}%`} color="bg-orange-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4">Revenue (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tickFormatter={d => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })} tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [`$${Number(v).toFixed(2)}`, 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4">Top Products by Views</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topProducts.slice(0, 6)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="product_id" tick={{ fontSize: 10 }} tickFormatter={v => v.slice(0, 8)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="views" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {data?.conversion && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold mb-4">Conversion Funnel</h2>
          <div className="flex items-end gap-4">
            {[
              { label: 'Product Views', value: data.conversion.product_views, color: 'bg-blue-400' },
              { label: 'Cart Adds',     value: data.conversion.cart_adds,     color: 'bg-orange-400' },
              { label: 'Purchases',     value: data.conversion.purchases,     color: 'bg-green-400' }
            ].map((item, i) => {
              const max = data.conversion.product_views || 1;
              const height = Math.max(20, (item.value / max) * 160);
              return (
                <div key={i} className="flex flex-col items-center gap-2 flex-1">
                  <span className="text-sm font-bold">{item.value}</span>
                  <div className={`w-full ${item.color} rounded-t-lg`} style={{ height }} />
                  <span className="text-xs text-gray-500 text-center">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
