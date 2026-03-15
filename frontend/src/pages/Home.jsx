import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { ArrowRight, Truck, Shield, RotateCcw, Headphones, Zap, TrendingUp } from 'lucide-react';
import api from '../lib/api';
import ProductGrid from '../components/product/ProductGrid';
import CartDrawer from '../components/cart/CartDrawer';
import ChatWidget from '../components/chatbot/ChatWidget';

const CATEGORIES = [
  { name: 'Electronics', icon: '📱', slug: 'electronics', color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/20' },
  { name: 'Fashion',     icon: '👗', slug: 'fashion',     color: 'from-pink-500/20 to-rose-500/20 border-pink-500/20' },
  { name: 'Home',        icon: '🏠', slug: 'home',        color: 'from-amber-500/20 to-yellow-500/20 border-amber-500/20' },
  { name: 'Sports',      icon: '⚽', slug: 'sports',      color: 'from-green-500/20 to-emerald-500/20 border-green-500/20' },
  { name: 'Books',       icon: '📚', slug: 'books',       color: 'from-purple-500/20 to-violet-500/20 border-purple-500/20' },
  { name: 'Beauty',      icon: '💄', slug: 'beauty',      color: 'from-red-500/20 to-pink-500/20 border-red-500/20' },
];

const FEATURES = [
  { icon: <Truck size={22} />,      title: 'Free Shipping',   desc: 'On orders over $50',         color: 'text-blue-400' },
  { icon: <Shield size={22} />,     title: 'Secure Payment',  desc: '256-bit SSL encryption',     color: 'text-green-400' },
  { icon: <RotateCcw size={22} />,  title: 'Easy Returns',    desc: '30-day return policy',       color: 'text-purple-400' },
  { icon: <Headphones size={22} />, title: '24/7 Support',    desc: 'Always here to help',        color: 'text-orange-400' },
];

export default function Home() {
  const { token } = useSelector(s => s.auth);

  const { data: trending, isLoading: trendingLoading } = useQuery({
    queryKey: ['trending'],
    queryFn: () => api.get('/recommendations/trending?limit=10').then(r => r.data.recommendations)
  });

  const { data: featured, isLoading: featuredLoading } = useQuery({
    queryKey: ['featured'],
    queryFn: () => api.get('/products?sort=-createdAt&limit=10').then(r => r.data.products)
  });

  const { data: forYou } = useQuery({
    queryKey: ['for-you'],
    queryFn: () => api.get('/recommendations/for-you?limit=10').then(r => r.data.recommendations),
    enabled: !!token
  });

  return (
    <div className="bg-gray-50">
      <section className="relative bg-hero-gradient text-white overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-brand-500/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5 text-sm mb-6 animate-fade-in">
            <Zap size={14} className="text-brand-400" />
            <span className="text-gray-300">New arrivals every day</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-black mb-6 leading-tight animate-slide-up">
            Shop Smarter,<br />
            <span className="gradient-text">Live Better</span>
          </h1>
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            Millions of products. Unbeatable prices. Lightning-fast delivery right to your door.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/products" className="btn-primary text-base px-8 py-3.5 inline-flex items-center gap-2 text-lg">
              Shop Now <ArrowRight size={20} />
            </Link>
            <Link to="/products?sort=-review_summary.average_rating" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-white border border-white/20 hover:bg-white/10 transition-all duration-200 text-base">
              <TrendingUp size={18} /> Top Rated
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-6 max-w-sm mx-auto mt-16 text-center">
            {[['10M+','Products'],['50K+','Brands'],['4.9★','Rating']].map(([val, label]) => (
              <div key={label}>
                <p className="text-2xl font-display font-bold gradient-text">{val}</p>
                <p className="text-xs text-gray-400 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {FEATURES.map(f => (
            <div key={f.title} className="flex items-center gap-3 group">
              <div className={`w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center ${f.color} group-hover:scale-110 transition-transform duration-200`}>
                {f.icon}
              </div>
              <div>
                <p className="font-semibold text-sm text-gray-900">{f.title}</p>
                <p className="text-xs text-gray-500">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900">Shop by Category</h2>
            <p className="text-gray-500 text-sm mt-1">Find exactly what you're looking for</p>
          </div>
          <Link to="/products" className="text-brand-500 hover:text-brand-600 flex items-center gap-1 text-sm font-semibold">
            All categories <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className={`group bg-gradient-to-br ${cat.color} border rounded-2xl p-4 text-center hover:scale-105 transition-all duration-300 hover:shadow-card`}
            >
              <div className="text-3xl mb-2 group-hover:animate-bounce-soft">{cat.icon}</div>
              <p className="text-sm font-semibold text-gray-800">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900">Trending Now</h2>
            <p className="text-gray-500 text-sm mt-1">What everyone's buying right now</p>
          </div>
          <Link to="/products?sort=-purchase_count" className="text-brand-500 hover:text-brand-600 flex items-center gap-1 text-sm font-semibold">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <ProductGrid products={trending} loading={trendingLoading} />
      </section>

      {token && forYou?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-display font-bold text-gray-900">Recommended for You</h2>
              <p className="text-gray-500 text-sm mt-1">Picked just for you based on your taste</p>
            </div>
          </div>
          <ProductGrid products={forYou} loading={false} />
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 py-8 pb-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900">New Arrivals</h2>
            <p className="text-gray-500 text-sm mt-1">Fresh drops you don't want to miss</p>
          </div>
          <Link to="/products?sort=-createdAt" className="text-brand-500 hover:text-brand-600 flex items-center gap-1 text-sm font-semibold">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <ProductGrid products={featured} loading={featuredLoading} />
      </section>

      <CartDrawer />
      <ChatWidget />
    </div>
  );
}
