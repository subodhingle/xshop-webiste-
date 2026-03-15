import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Package, MapPin, CheckCircle, ChevronRight, ArrowLeft } from 'lucide-react';
import api from '../lib/api';
import Spinner from '../components/ui/Spinner';

const STAGES = ['order_placed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [liveStatus, setLiveStatus] = useState(null);
  const wsRef = useRef(null);

  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => api.get(`/orders/${id}`).then(r => r.data)
  });

  useEffect(() => {
    if (!data) return;
    const ws = new WebSocket(`ws://localhost:3009?orderId=${id}`);
    wsRef.current = ws;
    ws.onmessage = e => {
      const msg = JSON.parse(e.data);
      if (msg.status) setLiveStatus(msg.status);
    };
    return () => ws.close();
  }, [data, id]);

  if (isLoading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;
  if (!data) return <div className="text-center py-24 text-gray-500">Order not found</div>;

  const currentStage = liveStatus || data.status;
  const currentIdx = STAGES.indexOf(currentStage);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-hero-gradient text-white py-8">
        <div className="max-w-3xl mx-auto px-4">
          <Link to="/orders" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-4 transition-colors w-fit">
            <ArrowLeft size={15} /> Back to Orders
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold">{data.order_number}</h1>
              <p className="text-gray-400 text-sm mt-1">
                Placed on {new Date(data.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            {liveStatus && (
              <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1.5">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-green-400 text-xs font-semibold">Live Tracking</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-5">
        <div className="card p-6">
          <h2 className="font-display font-bold text-gray-900 mb-6">Tracking Status</h2>
          <div className="flex items-start justify-between relative">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-100 z-0" />
            <div
              className="absolute top-4 left-0 h-0.5 bg-gradient-to-r from-brand-500 to-orange-400 z-0 transition-all duration-700"
              style={{ width: currentIdx >= 0 ? `${(currentIdx / (STAGES.length - 1)) * 100}%` : '0%' }}
            />
            {STAGES.map((stage, i) => (
              <div key={stage} className="flex flex-col items-center z-10 flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  i < currentIdx
                    ? 'bg-gradient-to-br from-brand-500 to-orange-400 border-transparent text-white shadow-glow'
                    : i === currentIdx
                    ? 'bg-gradient-to-br from-brand-500 to-orange-400 border-transparent text-white shadow-glow animate-pulse'
                    : 'bg-white border-gray-200 text-gray-300'
                }`}>
                  {i < currentIdx ? <CheckCircle size={14} /> : <span className="text-xs font-bold">{i + 1}</span>}
                </div>
                <span className="text-xs mt-2 text-center text-gray-500 max-w-16 leading-tight capitalize">
                  {stage.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-display font-bold text-gray-900 mb-4">Items Ordered</h2>
          <div className="space-y-3">
            {data.items?.map((item, i) => (
              <div key={i} className="flex gap-4 items-center p-3 bg-gray-50 rounded-2xl">
                <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                  <Package size={22} className="text-gray-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-900 truncate">{item.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Qty: {item.quantity} x ${Number(item.price).toFixed(2)}</p>
                </div>
                <p className="font-display font-bold text-gray-900 flex-shrink-0">${(item.quantity * item.price).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-display font-bold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${Number(data.subtotal).toFixed(2)}</span></div>
            <div className="flex justify-between text-gray-600"><span>Shipping</span><span>${Number(data.shipping_cost).toFixed(2)}</span></div>
            <div className="flex justify-between text-gray-600"><span>Tax</span><span>${Number(data.tax).toFixed(2)}</span></div>
            {Number(data.discount) > 0 && (
              <div className="flex justify-between text-green-600"><span>Discount</span><span>-${Number(data.discount).toFixed(2)}</span></div>
            )}
            <div className="flex justify-between font-display font-bold text-base border-t border-gray-100 pt-3 mt-1">
              <span>Total</span>
              <span className="gradient-text">${Number(data.total).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {data.shipping_address && (
          <div className="card p-6">
            <h2 className="font-display font-bold text-gray-900 mb-3 flex items-center gap-2">
              <MapPin size={16} className="text-brand-500" /> Shipping Address
            </h2>
            <div className="text-sm text-gray-600 space-y-0.5 bg-gray-50 rounded-xl p-4">
              <p>{data.shipping_address.street}</p>
              <p>{data.shipping_address.city}, {data.shipping_address.state} {data.shipping_address.zip}</p>
              <p>{data.shipping_address.country}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
