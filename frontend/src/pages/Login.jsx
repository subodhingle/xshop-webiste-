import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Package, ArrowRight, ShoppingBag, Star, Zap } from 'lucide-react';
import { login, clearError } from '../store/slices/authSlice';
import Spinner from '../components/ui/Spinner';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required')
});

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, token } = useSelector(s => s.auth);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => { if (token) navigate('/'); }, [token, navigate]);
  useEffect(() => { return () => dispatch(clearError()); }, [dispatch]);

  async function onSubmit(data) { dispatch(login(data)); }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-hero-gradient relative overflow-hidden flex-col items-center justify-center p-12">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-64 h-64 bg-brand-500/15 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-20 right-10 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
        </div>
        <div className="relative text-center text-white">
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-orange-400 flex items-center justify-center shadow-glow-lg">
              <Package size={24} className="text-white" />
            </div>
            <span className="text-3xl font-display font-black">Shop<span className="gradient-text">X</span></span>
          </div>
          <h2 className="text-4xl font-display font-bold mb-4 leading-tight">Welcome back<br />to ShopX</h2>
          <p className="text-gray-300 text-lg mb-10">Your premium shopping destination</p>
          <div className="grid grid-cols-3 gap-6 text-center">
            {[['10M+','Products'],['50K+','Brands'],['4.9★','Rating']].map(([val, label]) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <p className="text-xl font-display font-bold gradient-text">{val}</p>
                <p className="text-xs text-gray-400 mt-1">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 space-y-3">
            {[<><ShoppingBag size={16} /> Millions of products at great prices</>,<><Zap size={16} /> Lightning-fast delivery</>,<><Star size={16} /> Trusted by 10M+ shoppers</>].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-gray-300 text-sm">
                <span className="text-brand-400">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center bg-gray-50 px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-orange-400 flex items-center justify-center">
              <Package size={18} className="text-white" />
            </div>
            <span className="text-2xl font-display font-bold">Shop<span className="gradient-text">X</span></span>
          </div>

          <h1 className="text-3xl font-display font-bold text-gray-900 mb-1">Sign in</h1>
          <p className="text-gray-500 mb-8">Welcome back! Enter your details below.</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
              <input {...register('email')} type="email" className="input" placeholder="you@example.com" />
              {errors.email && <p className="text-red-500 text-xs mt-1.5">{errors.email.message}</p>}
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-gray-700">Password</label>
                <a href="#" className="text-xs text-brand-500 hover:text-brand-600 font-medium">Forgot password?</a>
              </div>
              <input {...register('password')} type="password" className="input" placeholder="••••••••" />
              {errors.password && <p className="text-red-500 text-xs mt-1.5">{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2">
              {loading ? <Spinner size="sm" /> : <ArrowRight size={18} />}
              Sign In
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
            <div className="relative flex justify-center text-xs text-gray-400 bg-gray-50 px-3">or continue with</div>
          </div>

          <a href="/api/auth/google" className="btn-secondary w-full py-3 flex items-center justify-center gap-2">
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4" />
            Continue with Google
          </a>

          <p className="text-center text-sm text-gray-500 mt-8">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-500 hover:text-brand-600 font-semibold">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
