import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Twitter, Instagram, Github, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-dark-900 text-gray-400 mt-20 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-orange-400 flex items-center justify-center shadow-glow">
                <Package size={16} className="text-white" />
              </div>
              <span className="text-xl font-display font-bold text-white">Shop<span className="gradient-text">X</span></span>
            </Link>
            <p className="text-sm leading-relaxed mb-6 max-w-xs">Your premium destination for everything you need. Millions of products, unbeatable prices, lightning-fast delivery.</p>
            <div className="flex items-center gap-3">
              {[Twitter, Instagram, Github, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-brand-500/20 hover:text-brand-400 flex items-center justify-center transition-all duration-200 border border-white/5">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Shop</h4>
            <ul className="space-y-3 text-sm">
              {[['All Products','/products'],['Electronics','/products?category=electronics'],['Fashion','/products?category=fashion'],['Home & Living','/products?category=home'],['Sports','/products?category=sports']].map(([label, href]) => (
                <li key={label}><Link to={href} className="hover:text-brand-400 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Account</h4>
            <ul className="space-y-3 text-sm">
              {[['My Profile','/profile'],['My Orders','/orders'],['Cart','/cart'],['Login','/login'],['Register','/register']].map(([label, href]) => (
                <li key={label}><Link to={href} className="hover:text-brand-400 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Support</h4>
            <ul className="space-y-3 text-sm">
              <li><span className="text-gray-500">Free returns: 30 days</span></li>
              <li><span className="text-gray-500">Free shipping over $50</span></li>
              <li><span className="text-gray-500">24/7 live chat support</span></li>
              <li><a href="mailto:support@shopx.com" className="hover:text-brand-400 transition-colors">support@shopx.com</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <p>© {new Date().getFullYear()} ShopX. All rights reserved.</p>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {['Visa','Mastercard','Stripe','Razorpay'].map(p => (
              <span key={p} className="px-3 py-1 bg-white/5 rounded-lg text-xs border border-white/5">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
