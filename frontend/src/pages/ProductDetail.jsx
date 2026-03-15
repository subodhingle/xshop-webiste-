import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { ShoppingCart, Star, Truck, Shield, RotateCcw, Heart, ChevronRight, Minus, Plus } from 'lucide-react';
import { addToCart } from '../store/slices/cartSlice';
import api from '../lib/api';
import ProductGrid from '../components/product/ProductGrid';
import Spinner from '../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.get(`/products/${id}`).then(r => r.data)
  });

  const { data: similar } = useQuery({
    queryKey: ['similar', id],
    queryFn: () => api.get(`/recommendations/similar/${id}`).then(r => r.data.recommendations),
    enabled: !!id
  });

  const { data: boughtTogether } = useQuery({
    queryKey: ['bought-together', id],
    queryFn: () => api.get(`/recommendations/bought-together/${id}`).then(r => r.data.recommendations),
    enabled: !!id
  });

  async function handleAddToCart() {
    setAddingToCart(true);
    try {
      await dispatch(addToCart({ productId: product._id, quantity })).unwrap();
      toast.success(`${quantity} item(s) added to cart`);
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  }

  if (isLoading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;
  if (!product) return <div className="text-center py-24 text-gray-500">Product not found</div>;

  const images = product.images?.length ? product.images : [{ url: 'https://placehold.co/600x600', alt: product.name }];
  const rating = product.review_summary?.average_rating || 0;
  const reviewCount = product.review_summary?.total_reviews || 0;
  const discount = product.compare_price ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-hero-gradient text-white py-4">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex items-center gap-2 text-xs text-gray-400">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight size={12} />
            <Link to="/products" className="hover:text-white transition-colors">Products</Link>
            <ChevronRight size={12} />
            <span className="text-gray-300 truncate max-w-48">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-14">
          <div>
            <div className="aspect-square bg-white rounded-3xl overflow-hidden shadow-card border border-gray-100 mb-4 group">
              <img
                src={images[selectedImage]?.url}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all duration-200 ${
                      i === selectedImage ? 'border-brand-500 shadow-glow' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            {product.brand && (
              <span className="inline-block text-xs font-semibold text-brand-500 bg-orange-50 border border-orange-100 px-3 py-1 rounded-full mb-3">
                {product.brand}
              </span>
            )}
            <h1 className="text-2xl font-display font-bold text-gray-900 mb-3 leading-snug">{product.name}</h1>

            {reviewCount > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={15} className={s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
                  ))}
                </div>
                <span className="text-sm text-gray-500">{rating.toFixed(1)} <span className="text-gray-400">({reviewCount} reviews)</span></span>
              </div>
            )}

            <div className="flex items-baseline gap-3 mb-5">
              <span className="text-4xl font-display font-bold gradient-text">${product.price.toFixed(2)}</span>
              {product.compare_price && (
                <>
                  <span className="text-xl text-gray-400 line-through">${product.compare_price.toFixed(2)}</span>
                  <span className="badge bg-red-100 text-red-600">{discount}% OFF</span>
                </>
              )}
            </div>

            <p className="text-gray-600 mb-5 leading-relaxed text-sm">{product.short_description || product.description?.slice(0, 200)}</p>

            <div className="mb-5">
              {product.stock_quantity > 0 ? (
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-green-600 font-semibold text-sm">
                    In Stock {product.stock_quantity <= 10 && `— Only ${product.stock_quantity} left`}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full" />
                  <span className="text-red-500 font-semibold text-sm">Out of Stock</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-semibold text-gray-700">Quantity:</span>
              <div className="flex items-center bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 text-center font-bold text-sm">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => Math.min(product.stock_quantity, q + 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="flex gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.stock_quantity === 0}
                className="btn-primary flex-1 py-3.5 text-base"
              >
                {addingToCart ? <Spinner size="sm" /> : <ShoppingCart size={18} />}
                Add to Cart
              </button>
              <button className="btn-secondary p-3.5 rounded-xl" aria-label="Add to wishlist">
                <Heart size={18} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: <Truck size={18} />, label: 'Free Delivery', sub: 'Orders over $50' },
                { icon: <RotateCcw size={18} />, label: '30-Day Returns', sub: 'Hassle-free' },
                { icon: <Shield size={18} />, label: 'Secure Pay', sub: '256-bit SSL' },
              ].map(f => (
                <div key={f.label} className="bg-white border border-gray-100 rounded-2xl p-3 text-center shadow-sm">
                  <div className="flex justify-center text-brand-500 mb-1.5">{f.icon}</div>
                  <p className="text-xs font-semibold text-gray-800">{f.label}</p>
                  <p className="text-xs text-gray-400">{f.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-6 mb-10">
          <h2 className="text-xl font-display font-bold text-gray-900 mb-4">Product Description</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-line text-sm">{product.description}</p>
        </div>

        {similar?.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="section-title">Similar Products</h2>
                <p className="text-gray-500 text-sm mt-1">You might also like these</p>
              </div>
            </div>
            <ProductGrid products={similar} loading={false} />
          </section>
        )}

        {boughtTogether?.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="section-title">Frequently Bought Together</h2>
                <p className="text-gray-500 text-sm mt-1">Customers also purchased</p>
              </div>
            </div>
            <ProductGrid products={boughtTogether} loading={false} />
          </section>
        )}
      </div>
    </div>
  );
}
