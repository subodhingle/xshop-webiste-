import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { addToCart } from '../../store/slices/cartSlice';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { _id, name, price, compare_price, images, review_summary, brand, slug } = product;
  const image = images?.[0]?.url || 'https://placehold.co/300x300?text=No+Image';
  const rating = review_summary?.average_rating || 0;
  const reviewCount = review_summary?.total_reviews || 0;
  const discount = compare_price ? Math.round(((compare_price - price) / compare_price) * 100) : 0;

  async function handleAddToCart(e) {
    e.preventDefault();
    try {
      await dispatch(addToCart({ productId: _id, quantity: 1 })).unwrap();
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    }
  }

  return (
    <Link to={`/products/${slug || _id}`} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-brand-200 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 flex flex-col">
      <div className="relative overflow-hidden bg-gray-50 aspect-square">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        {discount > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
            -{discount}%
          </span>
        )}
        <button
          onClick={e => { e.preventDefault(); toast.success('Added to wishlist'); }}
          className="absolute top-2.5 right-2.5 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-50 hover:text-red-500 shadow-sm"
        >
          <Heart size={14} />
        </button>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      <div className="p-3.5 flex flex-col flex-1">
        {brand && <p className="text-xs text-brand-500 font-semibold mb-1 uppercase tracking-wide">{brand}</p>}
        <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 flex-1 mb-2 leading-snug">{name}</h3>

        {reviewCount > 0 && (
          <div className="flex items-center gap-1.5 mb-2.5">
            <div className="flex">
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={11} className={s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'} />
              ))}
            </div>
            <span className="text-xs text-gray-400 font-medium">({reviewCount.toLocaleString()})</span>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-base font-bold text-gray-900">${price.toFixed(2)}</span>
            {compare_price && (
              <span className="text-xs text-gray-400 line-through ml-1.5">${compare_price.toFixed(2)}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            className="w-8 h-8 bg-gradient-to-r from-brand-500 to-orange-400 hover:from-brand-600 hover:to-orange-500 text-white rounded-xl flex items-center justify-center shadow-glow hover:shadow-glow-lg transition-all duration-200 hover:scale-110"
            aria-label="Add to cart"
          >
            <ShoppingCart size={14} />
          </button>
        </div>
      </div>
    </Link>
  );
}
