import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, Search, User, Menu, X, Package } from 'lucide-react';
import { logout } from '../../store/slices/authSlice';
import { toggleCart } from '../../store/slices/uiSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector(s => s.auth);
  const { items } = useSelector(s => s.cart);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  }

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'glass-nav shadow-xl' : 'bg-dark-900/95 backdrop-blur-xl border-b border-white/5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-orange-400 flex items-center justify-center shadow-glow group-hover:shadow-glow-lg transition-all duration-300">
              <Package size={16} className="text-white" />
            </div>
            <span className="text-xl font-display font-bold text-white">Shop<span className="gradient-text">X</span></span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl mx-8">
            <div className="flex w-full rounded-xl overflow-hidden border border-white/10 focus-within:border-brand-500/60 focus-within:shadow-glow transition-all duration-300">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search products, brands and more..."
                className="flex-1 px-4 py-2.5 bg-white/5 text-white placeholder:text-gray-500 text-sm focus:outline-none"
              />
              <button type="submit" className="bg-gradient-to-r from-brand-500 to-orange-400 px-4 py-2.5 hover:from-brand-600 hover:to-orange-500 transition-all duration-200">
                <Search size={16} className="text-white" />
              </button>
            </div>
          </form>

          <div className="flex items-center gap-3">
            {token ? (
              <div className="relative group">
                <button className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors px-3 py-2 rounded-xl hover:bg-white/5">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-orange-400 flex items-center justify-center text-white text-xs font-bold">
                    {user?.first_name?.[0] || 'U'}
                  </div>
                  <span className="hidden md:block text-sm font-medium">{user?.first_name || 'Account'}</span>
                </button>
                <div className="absolute right-0 top-full mt-2 w-52 bg-dark-800 border border-white/10 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-white/5">
                    <p className="text-white text-sm font-semibold">{user?.first_name} {user?.last_name}</p>
                    <p className="text-gray-400 text-xs">{user?.email}</p>
                  </div>
                  <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 text-sm transition-colors">
                    <User size={14} /> My Profile
                  </Link>
                  <Link to="/orders" className="flex items-center gap-2 px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/5 text-sm transition-colors">
                    <Package size={14} /> My Orders
                  </Link>
                  <div className="border-t border-white/5 mt-1">
                    <button onClick={() => dispatch(logout())} className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/5 text-sm transition-colors">
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors text-sm font-medium px-3 py-2 rounded-xl hover:bg-white/5">
                <User size={18} /> Login
              </Link>
            )}

            <button onClick={() => dispatch(toggleCart())} className="relative text-gray-300 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/5">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-brand-500 to-orange-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shadow-glow">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>

            <button className="md:hidden text-gray-300 hover:text-white p-2" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 pb-2 text-sm">
          {['electronics','fashion','home','sports','books','beauty'].map(cat => (
            <Link key={cat} to={`/products?category=${cat}`} className="text-gray-400 hover:text-brand-400 capitalize transition-colors font-medium">
              {cat}
            </Link>
          ))}
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-white/5 pt-4 space-y-2">
            <form onSubmit={handleSearch} className="flex mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="flex-1 px-3 py-2 bg-white/5 text-white rounded-l-xl text-sm focus:outline-none border border-white/10"
              />
              <button type="submit" className="bg-gradient-to-r from-brand-500 to-orange-400 px-3 py-2 rounded-r-xl">
                <Search size={16} className="text-white" />
              </button>
            </form>
            {['electronics','fashion','home','sports'].map(cat => (
              <Link key={cat} to={`/products?category=${cat}`} className="block py-2 text-gray-400 hover:text-white capitalize text-sm" onClick={() => setMenuOpen(false)}>
                {cat}
              </Link>
            ))}
            <Link to="/orders" className="block py-2 text-gray-400 hover:text-white text-sm" onClick={() => setMenuOpen(false)}>My Orders</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
