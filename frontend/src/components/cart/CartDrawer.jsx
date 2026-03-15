import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { toggleCart } from '../../store/slices/uiSlice';
import { updateItem, removeItem } from '../../store/slices/cartSlice';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartOpen } = useSelector(s => s.ui);
  const { items, subtotal, discount, total } = useSelector(s => s.cart);
  const { token } = useSelector(s => s.auth);

  if (!cartOpen) return null;

  function handleDecrement(item) {
    if (item.quantity <= 1) {
      dispatch(removeItem(item.productId));
    } else {
      dispatch(updateItem({ productId: item.productId, quantity: item.quantity - 1 }));
    }
  }

  function handleCheckout() {
    dispatch(toggleCart());
    if (!token) {
      navigate('/login');
    } else {
      navigate('/checkout');
    }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={() => dispatch(toggleCart())} />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-brand-500" />
            <h2 className="text-lg font-display font-bold text-gray-900">Your Cart</h2>
            {items.length > 0 && (
              <span className="bg-brand-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{items.length}</span>
            )}
          </div>
          <button onClick={() => dispatch(toggleCart())} className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3" style={{ scrollbarWidth: 'none' }}>
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-16">
              <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mb-4">
                <ShoppingBag size={32} className="text-gray-300" />
              </div>
              <p className="text-gray-600 font-semibold mb-1">Your cart is empty</p>
              <p className="text-gray-400 text-sm mb-6">Add some products to get started</p>
              <button onClick={() => dispatch(toggleCart())} className="btn-primary">
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map(item => (
              <div key={item.productId} className="flex gap-3 p-3 bg-gray-50 rounded-2xl">
                <div className="rounded-xl overflow-hidden bg-white border border-gray-100 flex-shrink-0" style={{ width: 72, height: 72 }}>
                  <img src={item.image || 'https://placehold.co/80x80'} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug">{item.name}</p>
                  <p className="text-brand-500 font-bold text-sm mt-1">${item.price.toFixed(2)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center bg-white border border-gray-200 rounded-xl overflow-hidden">
                      <button
                        onClick={() => handleDecrement(item)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                      >
                        <Minus size={11} />
                      </button>
                      <span className="text-sm font-bold w-7 text-center">{item.quantity}</span>
                      <button
                        onClick={() => dispatch(updateItem({ productId: item.productId, quantity: item.quantity + 1 }))}
                        className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                      >
                        <Plus size={11} />
                      </button>
                    </div>
                    <button
                      onClick={() => dispatch(removeItem(item.productId))}
                      className="ml-auto w-7 h-7 rounded-xl hover:bg-red-50 hover:text-red-500 flex items-center justify-center text-gray-400 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4 space-y-3 bg-white">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span><span className="font-medium">${subtotal?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Shipping</span>
                <span className="font-medium">{(subtotal || 0) > 50 ? 'FREE' : '$9.99'}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span><span className="font-medium">-${discount?.toFixed(2)}</span>
                </div>
              )}
            </div>
            <div className="flex justify-between font-display font-bold text-lg border-t border-gray-100 pt-3">
              <span>Total</span>
              <span className="gradient-text">${(total || subtotal || 0).toFixed(2)}</span>
            </div>
            <button
              onClick={handleCheckout}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3.5"
            >
              {token ? 'Checkout' : 'Login to Checkout'} <ArrowRight size={16} />
            </button>
            <button onClick={() => dispatch(toggleCart())} className="w-full text-center text-sm text-gray-500 hover:text-gray-700 transition-colors py-1">
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}