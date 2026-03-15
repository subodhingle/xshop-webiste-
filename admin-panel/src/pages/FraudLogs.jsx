import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShieldAlert, ShieldCheck, ShieldX } from 'lucide-react';
import api from '../lib/api';
import Spinner from '../components/ui/Spinner';

const ACTION_CONFIG = {
  allow:  { icon: <ShieldCheck size={16} />, color: 'text-green-600 bg-green-50' },
  review: { icon: <ShieldAlert size={16} />, color: 'text-yellow-600 bg-yellow-50' },
  block:  { icon: <ShieldX size={16} />,     color: 'text-red-600 bg-red-50' }
};

export default function FraudLogs() {
  const { data: stats } = useQuery({
    queryKey: ['fraud-stats'],
    queryFn: () => api.get('/fraud/stats').then(r => r.data)
  });

  const summary = stats?.reduce((acc, row) => {
    acc[row.action] = (acc[row.action] || 0) + Number(row.count);
    return acc;
  }, {});

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Fraud Detection</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {['allow', 'review', 'block'].map(action => {
          const cfg = ACTION_CONFIG[action];
          return (
            <div key={action} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium mb-3 ${cfg.color}`}>
                {cfg.icon} {action.charAt(0).toUpperCase() + action.slice(1)}
              </div>
              <p className="text-3xl font-bold">{summary?.[action] || 0}</p>
              <p className="text-sm text-gray-500 mt-1">Last 30 days</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="font-semibold">Recent Fraud Checks</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Date', 'Action', 'Count', 'Avg Score'].map(h => (
                <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {stats?.map((row, i) => {
              const cfg = ACTION_CONFIG[row.action] || ACTION_CONFIG.allow;
              return (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">{new Date(row.day).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${cfg.color}`}>
                      {cfg.icon} {row.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold">{row.count}</td>
                  <td className="px-4 py-3">{Number(row.avg_score).toFixed(1)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
