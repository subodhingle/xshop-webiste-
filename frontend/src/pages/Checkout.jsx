import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle, CreditCard, MapPin, ClipboardList, ArrowLeft, ArrowRight, Shield } from 'lucide-react';
import { resetCart } from '../store/slices/cartSlice';
import Spinner from '../components/ui/Spinner';
import toast from 'react-hot-toast';

const addressSchema = z.object({
  street:  z.string().min(5, 'Street address required'),
  city:    z.string().min(2, 'City required'),
  state:   z.string().min(2, 'State required'),
  zip:     z.string().min(4, 'ZIP code required'),
  country: z.string().min(2, 'Country required')
});

const STEPS = [
  { label: 'Shipping', icon: MapPin },
  { label: 'Payment',  icon: CreditCard },
  { label: 'Review',   icon: ClipboardList },
];

const PAYMENT_METHODS = [
  { id: 'stripe',   label: 'Credit / Debit Card', sub: 'Visa, Mastercard, Amex',   icon: 'card' },
  { id: 'razorpay', label: 'Razorpay',             sub: 'UPI, Netbanking, Wallets', icon: 'bank' },
];

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, subtotal, discount, total } = useSelector(s => s.cart);
  const [step, setStep] = useState(1);
  const [paymentProvider, setPaymentProvider] = useState('stripe');

  const { register, handleSubmit, getValues, formState: { errors } } = useForm({ resolver: zodResolver(addressSchema) });

  useEffect(() => {
    if (items.length === 0) navigate('/cart');
  }, [items.length, navigate]);

  const shippingCost = (subtotal || 0) > 50 ? 0 : 9.99;
  const tax = (subtotal || 0) * 0.08;
  const orderTotal = (total || subtotal || 0) + shippingCost + tax;

  function placeOrder() {
    const shippingAddress = getValues();
    navigate('/payment', { state: { shippingAddress, paymentProvider } });
  }

  if (items.length === 0) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <button onClick={() => navigate('/cart')} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-8 transition-colors">
          <ArrowLeft size={16} /> Back to Cart
        </button>

        <h1 className="text-3xl font-display font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="flex items-center mb-10">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const active = step === i + 1;
            const done = step > i + 1;
            return (
              <React.Fragment key={s.label}>
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center border-2 transition-all duration-300 ${
                    done ? 'bg-green-500 border-green-500 text-white'
                    : active ? 'bg-gradient-to-r from-brand-500 to-orange-400 border-transparent text-white shadow-glow'
                    : 'border-gray-200 text-gray-400 bg-white'
                  }`}>
                    {done ? <CheckCircle size={16} /> : <Icon size={16} />}
                  </div>
                  <span className={`font-semibold text-sm hidden sm:block ${active ? 'text-gray-900' : done ? 'text-green-600' : 'text-gray-400'}`}>
                    {s.label}
                  </span>
                </div>
                {i < 2 && <div className={`flex-1 h-0.5 mx-3 transition-all duration-500 ${step > i + 1 ? 'bg-green-400' : 'bg-gray-200'}`} />}
              </React.Fragment>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">

            {step === 1 && (
              <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-6">
                <h2 className="font-display font-bold text-lg text-gray-900 mb-5 flex items-center gap-2">
                  <MapPin size={18} className="text-brand-500" /> Shipping Address
                </h2>
                <form onSubmit={handleSubmit(() => setStep(2))} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Street Address</label>
                    <input {...register('street')} className="input" placeholder="123 Main Street" />
                    {errors.street && <p className="text-red-500 text-xs mt-1">{errors.street.message}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">City</label>
                      <input {...register('city')} className="input" placeholder="New York" />
                      {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">State</label>
                      <input {...register('state')} className="input" placeholder="NY" />
                      {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">ZIP Code</label>
                      <input {...register('zip')} className="input" placeholder="10001" />
                      {errors.zip && <p className="text-red-500 text-xs mt-1">{errors.zip.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Country</label>
                      <input {...register('country')} className="input" placeholder="US" />
                      {errors.country && <p className="text-red-500 text-xs mt-1">{errors.country.message}</p>}
                    </div>
                  </div>
                  <button type="submit" className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 mt-2">
                    Continue to Payment <ArrowRight size={16} />
                  </button>
                </form>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-6">
                <h2 className="font-display font-bold text-lg text-gray-900 mb-5 flex items-center gap-2">
                  <CreditCard size={18} className="text-brand-500" /> Payment Method
                </h2>
                <div className="space-y-3 mb-6">
                  {PAYMENT_METHODS.map(p => (
                    <label key={p.id} className={`flex items-center gap-4 p-4 border-2 rounded-2xl cursor-pointer transition-all duration-200 ${paymentProvider === p.id ? 'border-brand-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="provider" value={p.id} checked={paymentProvider === p.id} onChange={() => setPaymentProvider(p.id)} className="accent-orange-500" />
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm ${p.icon === 'card' ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 'bg-gradient-to-br from-green-500 to-teal-600'}`}>
                        {p.icon === 'card' ? <CreditCard size={18} /> : <Shield size={18} />}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900">{p.label}</p>
                        <p className="text-xs text-gray-500">{p.sub}</p>
                      </div>
                      {paymentProvider === p.id && <CheckCircle size={18} className="ml-auto text-brand-500" />}
                    </label>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-6 bg-gray-50 rounded-xl p-3">
                  <Shield size={14} className="text-green-500" />
                  Your payment info is encrypted and secure
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="btn-secondary flex-1 py-3 flex items-center justify-center gap-2">
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button onClick={() => setStep(3)} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                    Review Order <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-6">
                <h2 className="font-display font-bold text-lg text-gray-900 mb-5 flex items-center gap-2">
                  <ClipboardList size={18} className="text-brand-500" /> Review Your Order
                </h2>
                <div className="space-y-3 mb-6">
                  {items.map(item => (
                    <div key={item.productId} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <img src={item.image || 'https://placehold.co/48x48'} alt={item.name} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity} x ${item.price.toFixed(2)}</p>
                      </div>
                      <p className="font-bold text-sm text-gray-900 flex-shrink-0">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${(subtotal || 0).toFixed(2)}</span></div>
                  <div className="flex justify-between text-green-600"><span>Shipping</span><span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span></div>
                  <div className="flex justify-between text-gray-600"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${(discount || 0).toFixed(2)}</span></div>}
                  <div className="flex justify-between font-bold text-base border-t border-gray-200 pt-2 mt-2">
                    <span>Total</span><span className="gradient-text">${orderTotal.toFixed(2)}</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(2)} className="btn-secondary flex-1 py-3 flex items-center justify-center gap-2">
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button onClick={placeOrder} className="btn-primary flex-1 py-3.5 flex items-center justify-center gap-2">
                    <CheckCircle size={18} /> Proceed to Payment
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 h-fit sticky top-24">
            <h2 className="font-display font-bold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm mb-4">
              {items.slice(0, 3).map(item => (
                <div key={item.productId} className="flex justify-between text-gray-600">
                  <span className="truncate mr-2">{item.name} x{item.quantity}</span>
                  <span className="font-medium flex-shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              {items.length > 3 && <p className="text-gray-400 text-xs">+{items.length - 3} more items</p>}
            </div>
            <div className="border-t border-gray-100 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${(subtotal || 0).toFixed(2)}</span></div>
              <div className="flex justify-between text-green-600"><span>Shipping</span><span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span></div>
              <div className="flex justify-between text-gray-600"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
              {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${(discount || 0).toFixed(2)}</span></div>}
              <div className="flex justify-between font-display font-bold text-base border-t border-gray-100 pt-2">
                <span>Total</span><span className="gradient-text">${orderTotal.toFixed(2)}</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-xl p-3">
              <Shield size={14} className="text-green-500 flex-shrink-0" />
              Secured by 256-bit SSL encryption
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
