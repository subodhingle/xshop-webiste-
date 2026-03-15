import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Trash2, Plus, Minus, Tag, ShoppingBag, ArrowRight, CheckCircle } from 'lucide-react';
import { fetchCart, updateItem, removeItem, applyCoupon } from '../store/slices/cartSlice';
import Spinner from '../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, discount, total, coupon, loading } = useSelector(s => s.cart);
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => { dispatch(fetchCart()); }, [dispatch]);

  async function handleCoupon(e) {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      await dispatch(applyCoupon(couponCode.trim())).unwrap();
      toast.success('Coupon applied!');
      setCouponCode('');
    } catch (err) {
      toast.error(err || 'Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  }

  const shippingCost = subtotal > 50 ? 0 : 9.99;
  const orderTotal = (total || subtotal) + shippingCost;

  if (loading && !items.length) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-display font-bold text-gray-900 mb-2">Shopping Cart</h1>
        <p className="text-gray-500 mb-8">{items.length} {items.length === 1 ? 'item' : 'items'}</p>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 bg-white rounded-3xl shadow-card flex items-center justify-center mb-6">
              <ShoppingBag size={40} className="text-gray-300" />
            </div>
            <h2 className="text-xl font-display font-bold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-8">Looks like you haven't added anything yet.</p>
            <Link to="/products" className="btn-primary px-8 py-3 flex items-center gap-2">
              Start Shopping <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-3">
              {items.map(item => (
                <div key={item.productId} className="bg-white rounded-2xl border border-gray-100 shadow-card p-4 flex gap-4 hover:shadow-card-hover transition-all duration-200">
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0">
                    <img src={item.image || 'https://placehold.co/100x100'} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 leading-snug">{item.name}</p>
                    <p className="text-brand-500 font-bold mt-1">${item.price.toFixed(2)}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
                        <button
                          onClick={() => dispatch(updateItem({ productId: item.productId, quantity: item.quantity - 1 }))}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-600"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                        <button
                          onClick={() => dispatch(updateItem({ productId: item.productId, quantity: item.quantity + 1 }))}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition-colors text-gray-600"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <button
                        onClick={() => dispatch(removeItem(item.productId))}
                        className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                <h2 className="font-display font-bold text-gray-900 mb-4">Order Summary</h2>
                <div className="space-y-3 text-sm mb-5">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({items.length} items)</span>
                    <span className="font-medium">${subtotal?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className={shippingCost === 0 ? 'text-green-600 font-semibold' : 'font-medium'}>
                      {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({coupon?.code})</span>
                      <span className="font-semibold">-${discount?.toFixed(2)}</span>
                    </div>
                  )}
                  {subtotal < 50 && (
                    <p className="text-xs text-gray-400 bg-gray-50 rounded-lg p-2">
                      Add ${(50 - subtotal).toFixed(2)} more for free shipping
                    </p>
                  )}
                </div>
                <div className="flex justify-between font-display font-bold text-lg border-t border-gray-100 pt-3 mb-5">
                  <span>Total</span>
                  <span className="gradient-text">${orderTotal.toFixed(2)}</span>
                </div>
                <button
                  onClick={() => navigate('/checkout')}
                  className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-base"
                >
                  Proceed to Checkout <ArrowRight size={18} />
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2 text-sm">
                  <Tag size={15} className="text-brand-500" /> Apply Coupon
                </h3>
                {coupon ? (
                  <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2.5">
                    <CheckCircle size={16} className="text-green-500" />
                    <span className="text-green-700 text-sm font-semibold">{coupon.code} applied</span>
                    <span className="text-green-600 text-xs ml-auto">-${discount?.toFixed(2)}</span>
                  </div>
                ) : (
                  <form onSubmit={handleCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Enter coupon code"
                      className="input flex-1 text-sm"
                    />
                    <button type="submit" disabled={couponLoading} className="btn-secondary text-sm px-4 flex-shrink-0">
                      {couponLoading ? <Spinner size="sm" /> : 'Apply'}
                    </button>
                  </form>
                )}
                <p className="text-xs text-gray-400 mt-2">Try: SAVE10 or FLAT50</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}