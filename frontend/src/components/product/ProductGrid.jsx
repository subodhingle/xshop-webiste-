import React from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({ products, loading, emptyMessage = 'No products found' }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100">
            <div className="aspect-square shimmer-bg" />
            <div className="p-3.5 space-y-2.5">
              <div className="h-2.5 shimmer-bg rounded-full w-1/3" />
              <div className="h-3 shimmer-bg rounded-full w-full" />
              <div className="h-3 shimmer-bg rounded-full w-3/4" />
              <div className="flex justify-between items-center pt-1">
                <div className="h-4 shimmer-bg rounded-full w-1/4" />
                <div className="w-8 h-8 shimmer-bg rounded-xl" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!products?.length) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🔍</div>
        <p className="text-gray-400 text-lg">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {products.map(p => <ProductCard key={p._id} product={p} />)}
    </div>
  );
}
