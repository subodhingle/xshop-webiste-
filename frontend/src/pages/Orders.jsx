import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Package, ChevronRight, ShoppingBag, ArrowRight } from 'lucide-react';
import api from '../lib/api';
import Spinner from '../components/ui/Spinner';

const STATUS_STYLES = {
  pending:          { bg: 'bg-yellow-100 text-yellow-700',  dot: 'bg-yellow-400' },
  confirmed:        { bg: 'bg-blue-100 text-blue-700',      dot: 'bg-blue-400' },
  processing:       { bg: 'bg-purple-100 text-purple-700',  dot: 'bg-purple-400' },
  shipped:          { bg: 'bg-indigo-100 text-indigo-700',  dot: 'bg-indigo-400' },
  out_for_delivery: { bg: 'bg-orange-100 text-orange-700',  dot: 'bg-orange-400' },
  delivered:        { bg: 'bg-green-100 text-green-700',    dot: 'bg-green-400' },
  cancelled:        { bg: 'bg-red-100 text-red-700',        dot: 'bg-red-400' },
};

export default function Orders() {
  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => api.get('/orders').then(r => r.data)
  });

  if (isLoading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;

  const orders = data?.orders || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-hero-gradient text-white py-10">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-display font-bold mb-1">My Orders</h1>
          <p className="text-gray-400 text-sm">{orders.length} order{orders.length !== 1 ? 's' : ''} total</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 bg-white rounded-3xl shadow-card flex items-center justify-center mb-6">
              <ShoppingBag size={40} className="text-gray-300" />
            </div>
            <h2 className="text-xl font-display font-bold text-gray-800 mb-2">No orders yet</h2>
            <p className="text-gray-500 mb-8">Start shopping to see your orders here.</p>
            <Link to="/products" className="btn-primary px-8 py-3 flex items-center gap-2">
              Start Shopping <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => {
              const style = STATUS_STYLES[order.status] || { bg: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' };
              return (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="card p-5 flex items-center justify-between hover:shadow-card-hover group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-brand-500/10 to-orange-400/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <Package size={22} className="text-brand-500" />
                    </div>
                    <div>
                      <p className="font-display font-semibold text-gray-900">{order.order_number}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{order.items?.length} item{order.items?.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-display font-bold text-gray-900">${Number(order.total).toFixed(2)}</p>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full mt-1 ${style.bg}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <ChevronRight size={18} className="text-gray-300 group-hover:text-brand-500 transition-colors" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
