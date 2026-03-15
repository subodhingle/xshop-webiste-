import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import api from '../lib/api';
import Spinner from '../components/ui/Spinner';

export default function Inventory() {
  const { data: warehouses, isLoading } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => api.get('/warehouse/warehouses').then(r => r.data)
  });

  const { data: lowStock } = useQuery({
    queryKey: ['low-stock'],
    queryFn: async () => {
      if (!warehouses?.length) return [];
      const results = await Promise.all(
        warehouses.map(w => api.get(`/warehouse/warehouses/${w.id}/inventory?lowStock=true`).then(r => r.data))
      );
      return results.flat();
    },
    enabled: !!warehouses?.length
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Inventory</h1>

      {lowStock?.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-yellow-800">{lowStock.length} products are low on stock</p>
            <p className="text-sm text-yellow-700 mt-1">These items need restocking soon.</p>
          </div>
        </div>
      )}

      {isLoading ? <div className="flex justify-center py-20"><Spinner size="lg" /></div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {warehouses?.map(w => (
            <div key={w.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-semibold mb-1">{w.name}</h3>
              <p className="text-xs text-gray-500 mb-3">{w.code}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Capacity</span>
                <span className="font-medium">{w.capacity?.toLocaleString() || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-500">Status</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${w.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {w.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {lowStock?.length > 0 && (
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b">
            <h2 className="font-semibold text-red-600 flex items-center gap-2"><AlertTriangle size={16} /> Low Stock Items</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Product ID', 'Warehouse', 'Available', 'Reorder Point'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {lowStock.map(item => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{item.product_id?.slice(0, 12)}...</td>
                  <td className="px-4 py-3">{item.warehouse_name}</td>
                  <td className="px-4 py-3">
                    <span className="text-red-600 font-bold">{item.available_quantity}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{item.reorder_point}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
