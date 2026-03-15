import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { User, Mail, Phone, Shield, Package, Settings, ChevronRight } from 'lucide-react';
import { fetchMe } from '../store/slices/authSlice';
import Spinner from '../components/ui/Spinner';

export default function Profile() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector(s => s.auth);

  useEffect(() => { dispatch(fetchMe()); }, [dispatch]);

  if (loading || !user) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-hero-gradient text-white py-12">
        <div className="max-w-2xl mx-auto px-4 flex items-center gap-5">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-500 to-orange-400 flex items-center justify-center shadow-glow-lg flex-shrink-0">
            {user.avatar_url
              ? <img src={user.avatar_url} alt="avatar" className="w-full h-full rounded-3xl object-cover" />
              : <User size={36} className="text-white" />
            }
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">{user.first_name} {user.last_name}</h1>
            <p className="text-gray-400 text-sm mt-0.5">{user.email}</p>
            <span className={`inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full ${
              user.role === 'admin'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/20'
                : 'bg-green-500/20 text-green-300 border border-green-500/20'
            }`}>
              {user.role}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
        <div className="card p-6">
          <h2 className="font-display font-bold text-gray-900 mb-4">Account Details</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3.5 bg-gray-50 rounded-2xl">
              <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                <Mail size={16} className="text-brand-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400 font-medium">Email</p>
                <p className="font-semibold text-sm text-gray-900 truncate">{user.email}</p>
              </div>
              {user.is_verified && (
                <span className="flex items-center gap-1 text-xs text-green-600 font-semibold flex-shrink-0">
                  <Shield size={12} /> Verified
                </span>
              )}
            </div>

            {user.phone && (
              <div className="flex items-center gap-3 p-3.5 bg-gray-50 rounded-2xl">
                <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                  <Phone size={16} className="text-brand-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">Phone</p>
                  <p className="font-semibold text-sm text-gray-900">{user.phone}</p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 p-3.5 bg-gray-50 rounded-2xl">
              <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
                <User size={16} className="text-brand-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">Member since</p>
                <p className="font-semibold text-sm text-gray-900">
                  {new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          {[
            { icon: Package, label: 'My Orders', sub: 'View order history', to: '/orders', color: 'text-brand-500' },
            { icon: Settings, label: 'Account Settings', sub: 'Update your details', to: '#', color: 'text-gray-500' },
          ].map(({ icon: Icon, label, sub, to, color }) => (
            <Link
              key={label}
              to={to}
              className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 group"
            >
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-orange-50 transition-colors">
                <Icon size={18} className={color} />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-gray-900">{label}</p>
                <p className="text-xs text-gray-400">{sub}</p>
              </div>
              <ChevronRight size={16} className="text-gray-300 group-hover:text-brand-500 transition-colors" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
