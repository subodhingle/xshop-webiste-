import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  CreditCard, Lock, CheckCircle, ArrowLeft, Shield,
  Smartphone, Building2, Wallet, ChevronRight, AlertCircle
} from 'lucide-react';
import { resetCart } from '../store/slices/cartSlice';
import api from '../lib/api';
import Spinner from '../components/ui/Spinner';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'card',    label: 'Card',    icon: CreditCard },
  { id: 'upi',     label: 'UPI',     icon: Smartphone },
  { id: 'netbank', label: 'Netbank', icon: Building2 },
  { id: 'wallet',  label: 'Wallet',  icon: Wallet },
];

const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Bank', 'Yes Bank'];
const WALLETS = ['Paytm', 'PhonePe', 'Amazon Pay', 'Mobikwik'];

function formatCard(val) {
  return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}
function formatExpiry(val) {
  const v = val.replace(/\D/g, '').slice(0, 4);
  return v.length >= 3 ? v.slice(0, 2) + '/' + v.slice(2) : v;
}

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { items, subtotal, discount, total } = useSelector(s => s.cart);

  const orderData = location.state || {};
  const shippingCost = (subtotal || 0) > 50 ? 0 : 9.99;
  const tax = (subtotal || 0) * 0.08;
  const orderTotal = (total || subtotal || 0) + shippingCost + tax;

  const [tab, setTab] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [upi, setUpi] = useState('');
  const [bank, setBank] = useState('');
  const [wallet, setWallet] = useState('');
  const [saveCard, setSaveCard] = useState(false);

  useEffect(() => {
    if (items.length === 0 && !success) navigate('/cart');
  }, [items.length, success, navigate]);

  function getCardBrand(num) {
    const n = num.replace(/\s/g, '');
    if (n.startsWith('4')) return 'VISA';
    if (n.startsWith('5') || n.startsWith('2')) return 'MC';
    if (n.startsWith('37') || n.startsWith('34')) return 'AMEX';
    return null;
  }

  function isFormValid() {
    if (tab === 'card') {
      return card.number.replace(/\s/g, '').length === 16 && card.name.length > 2 && card.expiry.length === 5 && card.cvv.length >= 3;
    }
    if (tab === 'upi') return upi.includes('@') && upi.length > 4;
    if (tab === 'netbank') return bank !== '';
    if (tab === 'wallet') return wallet !== '';
    return false;
  }

  async function handlePay() {
    if (!isFormValid()) {
      toast.error('Please fill in all payment details');
      return;
    }
    setProcessing(true);
    try {
      const { data: order } = await api.post('/orders', {
        items: items.map(i => ({ productId: i.productId, name: i.name, price: i.price, quantity: i.quantity })),
        shippingAddress: orderData.shippingAddress || {},
        paymentProvider: tab === 'card' ? 'stripe' : 'razorpay'
      });
      await api.post('/payments/initiate', {
        orderId: order.id,
        amount: orderTotal,
        provider: tab === 'card' ? 'stripe' : 'razorpay',
        method: tab
      });
      setOrderId(order.id);
      dispatch(resetCart());
      setSuccess(true);
    } catch (err) {
      toast.error(err?.response?.data?.error || err?.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-card border border-gray-100 p-10 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h1 className="text-2xl font-display font-bold text-gray-900 mb-2">Payment Successful!</h1>
          <p className="text-gray-500 mb-2">Your order has been placed and confirmed.</p>
          <p className="text-sm text-gray-400 mb-8">A confirmation will be sent to your email.</p>
          <div className="bg-gray-50 rounded-2xl p-4 mb-8 text-left space-y-2 text-sm">
            <div className="flex justify-between text-gray-600"><span>Amount Paid</span><span className="font-bold text-gray-900">${orderTotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-gray-600"><span>Payment Method</span><span className="font-medium capitalize">{tab === 'card' ? 'Credit/Debit Card' : tab === 'upi' ? 'UPI' : tab === 'netbank' ? 'Net Banking' : 'Wallet'}</span></div>
            <div className="flex justify-between text-gray-600"><span>Status</span><span className="text-green-600 font-semibold">Confirmed</span></div>
          </div>
          <button onClick={() => navigate(`/orders/${orderId}`)} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 mb-3">
            Track Your Order <ChevronRight size={16} />
          </button>
          <button onClick={() => navigate('/products')} className="btn-secondary w-full py-3">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const brand = getCardBrand(card.number);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm mb-8 transition-colors">
          <ArrowLeft size={16} /> Back
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-orange-400 flex items-center justify-center shadow-glow">
            <Lock size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-900">Secure Payment</h1>
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
              <Shield size={11} className="text-green-500" /> 256-bit SSL encrypted
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
              <div className="flex border-b border-gray-100">
                {TABS.map(t => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className={`flex-1 flex flex-col items-center gap-1 py-4 text-xs font-semibold transition-all duration-200 border-b-2 ${
                        tab === t.id
                          ? 'border-brand-500 text-brand-500 bg-orange-50/50'
                          : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon size={18} />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="p-6">
                {tab === 'card' && (
                  <div className="space-y-5">
                    <div className="relative bg-gradient-to-br from-dark-700 to-dark-500 rounded-2xl p-5 text-white overflow-hidden mb-6" style={{ minHeight: 160 }}>
                      <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                      <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                      <div className="relative">
                        <div className="flex justify-between items-start mb-6">
                          <div className="w-10 h-7 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-md" />
                          {brand && <span className="text-sm font-bold tracking-widest opacity-80">{brand}</span>}
                        </div>
                        <p className="text-lg font-mono tracking-widest mb-4 opacity-90">
                          {card.number || '•••• •••• •••• ••••'}
                        </p>
                        <div className="flex justify-between text-xs opacity-70">
                          <div>
                            <p className="uppercase mb-0.5">Card Holder</p>
                            <p className="font-semibold text-sm uppercase">{card.name || 'YOUR NAME'}</p>
                          </div>
                          <div className="text-right">
                            <p className="uppercase mb-0.5">Expires</p>
                            <p className="font-semibold text-sm">{card.expiry || 'MM/YY'}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Card Number</label>
                      <input
                        value={card.number}
                        onChange={e => setCard(c => ({ ...c, number: formatCard(e.target.value) }))}
                        className="input font-mono tracking-widest"
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Cardholder Name</label>
                      <input
                        value={card.name}
                        onChange={e => setCard(c => ({ ...c, name: e.target.value.toUpperCase() }))}
                        className="input uppercase"
                        placeholder="JOHN DOE"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Expiry Date</label>
                        <input
                          value={card.expiry}
                          onChange={e => setCard(c => ({ ...c, expiry: formatExpiry(e.target.value) }))}
                          className="input"
                          placeholder="MM/YY"
                          maxLength={5}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">CVV</label>
                        <input
                          value={card.cvv}
                          onChange={e => setCard(c => ({ ...c, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                          className="input font-mono tracking-widest"
                          placeholder="•••"
                          type="password"
                          maxLength={4}
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={saveCard} onChange={e => setSaveCard(e.target.checked)} className="accent-orange-500 w-4 h-4" />
                      <span className="text-sm text-gray-600">Save card for future payments</span>
                    </label>
                  </div>
                )}

                {tab === 'upi' && (
                  <div className="space-y-5">
                    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-100 rounded-2xl p-5 text-center mb-2">
                      <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-3">
                        <Smartphone size={28} className="text-purple-500" />
                      </div>
                      <p className="text-sm font-semibold text-gray-700">Pay via UPI</p>
                      <p className="text-xs text-gray-500 mt-1">Google Pay, PhonePe, Paytm & more</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">UPI ID</label>
                      <input
                        value={upi}
                        onChange={e => setUpi(e.target.value)}
                        className="input"
                        placeholder="yourname@upi"
                      />
                      <p className="text-xs text-gray-400 mt-1.5">Enter your UPI ID (e.g. name@okaxis, name@ybl)</p>
                    </div>
                    <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700">
                      <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                      You will receive a payment request on your UPI app. Please approve it within 5 minutes.
                    </div>
                  </div>
                )}

                {tab === 'netbank' && (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-500 mb-4">Select your bank to proceed with net banking</p>
                    <div className="grid grid-cols-2 gap-3">
                      {BANKS.map(b => (
                        <button
                          key={b}
                          onClick={() => setBank(b)}
                          className={`p-3 rounded-xl border-2 text-sm font-medium text-left transition-all duration-200 ${bank === b ? 'border-brand-500 bg-orange-50 text-brand-600' : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}
                        >
                          <Building2 size={16} className="mb-1 opacity-60" />
                          {b}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Or search other banks</label>
                      <input className="input" placeholder="Search bank name..." onChange={e => setBank(e.target.value)} />
                    </div>
                  </div>
                )}

                {tab === 'wallet' && (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-500 mb-4">Select your wallet</p>
                    {WALLETS.map(w => (
                      <button
                        key={w}
                        onClick={() => setWallet(w)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-200 ${wallet === w ? 'border-brand-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
                            <Wallet size={16} className="text-gray-500" />
                          </div>
                          <span className="font-semibold text-sm text-gray-800">{w}</span>
                        </div>
                        {wallet === w && <CheckCircle size={18} className="text-brand-500" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-6 pb-6">
                <button
                  onClick={handlePay}
                  disabled={processing || !isFormValid()}
                  className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processing ? (
                    <><Spinner size="sm" /> Processing Payment...</>
                  ) : (
                    <><Lock size={16} /> Pay ${orderTotal.toFixed(2)}</>
                  )}
                </button>
                <div className="flex items-center justify-center gap-4 mt-4">
                  {['VISA', 'MC', 'AMEX', 'UPI', 'RuPay'].map(b => (
                    <span key={b} className="text-xs font-bold text-gray-300 border border-gray-200 rounded px-1.5 py-0.5">{b}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
              <h2 className="font-display font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4">
                {items.map(item => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <img src={item.image || 'https://placehold.co/40x40'} alt={item.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-gray-100" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-800 truncate">{item.name}</p>
                      <p className="text-xs text-gray-400">x{item.quantity}</p>
                    </div>
                    <p className="text-xs font-bold text-gray-900 flex-shrink-0">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>${(subtotal || 0).toFixed(2)}</span></div>
                <div className="flex justify-between text-green-600"><span>Shipping</span><span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span></div>
                <div className="flex justify-between text-gray-500"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
                {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-${(discount || 0).toFixed(2)}</span></div>}
                <div className="flex justify-between font-display font-bold text-base border-t border-gray-100 pt-2">
                  <span>Total</span>
                  <span className="gradient-text text-lg">${orderTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 space-y-3">
              <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
                <Shield size={15} className="text-green-500" /> Safe & Secure
              </h3>
              {[
                'SSL 256-bit encryption',
                'PCI DSS compliant',
                '3D Secure authentication',
                'No card data stored on servers',
              ].map(item => (
                <div key={item} className="flex items-center gap-2 text-xs text-gray-500">
                  <CheckCircle size={13} className="text-green-400 flex-shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
