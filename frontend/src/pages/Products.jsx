import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import api from '../lib/api';
import ProductGrid from '../components/product/ProductGrid';

const SORT_OPTIONS = [
  { value: '-createdAt',                     label: 'Newest First' },
  { value: 'price',                          label: 'Price: Low to High' },
  { value: '-price',                         label: 'Price: High to Low' },
  { value: '-review_summary.average_rating', label: 'Top Rated' },
  { value: '-purchase_count',                label: 'Best Selling' }
];

const CATEGORIES = ['electronics', 'fashion', 'home', 'sports', 'books', 'beauty', 'toys', 'automotive'];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = searchParams.get('category') || '';
  const sort     = searchParams.get('sort') || '-createdAt';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page     = Number(searchParams.get('page')) || 1;

  function setParam(key, value) {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    if (key !== 'page') p.delete('page');
    setSearchParams(p);
  }

  const { data, isLoading } = useQuery({
    queryKey: ['products', category, sort, minPrice, maxPrice, page],
    queryFn: () => {
      const params = new URLSearchParams({ sort, page, limit: 20 });
      if (category) params.set('category', category);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      return api.get(`/products?${params}`).then(r => r.data);
    }
  });

  const hasFilters = category || minPrice || maxPrice;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-hero-gradient text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-display font-bold mb-1">
            {category ? <span className="capitalize">{category}</span> : 'All Products'}
          </h1>
          <p className="text-gray-400 text-sm">
            {data ? `${data.total} products found` : 'Discover our full collection'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6 gap-4">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`btn-secondary flex items-center gap-2 text-sm ${filtersOpen ? 'border-brand-500 text-brand-500' : ''}`}
          >
            <SlidersHorizontal size={15} /> Filters
            {hasFilters && <span className="w-2 h-2 bg-brand-500 rounded-full" />}
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm text-gray-500 hidden sm:block">Sort by:</span>
            <div className="relative">
              <select
                value={sort}
                onChange={e => setParam('sort', e.target.value)}
                className="input w-auto text-sm pr-8 appearance-none cursor-pointer"
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="flex gap-6">
          <aside className={`${filtersOpen ? 'block' : 'hidden'} md:block w-56 flex-shrink-0`}>
            <div className="card p-5 space-y-6 sticky top-24">
              <div>
                <h3 className="font-display font-semibold text-gray-900 mb-3 text-sm">Category</h3>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2.5 text-sm cursor-pointer group">
                    <input type="radio" name="cat" checked={!category} onChange={() => setParam('category', '')} className="accent-orange-500" />
                    <span className={`group-hover:text-brand-500 transition-colors ${!category ? 'text-brand-500 font-semibold' : 'text-gray-600'}`}>All</span>
                  </label>
                  {CATEGORIES.map(c => (
                    <label key={c} className="flex items-center gap-2.5 text-sm cursor-pointer group capitalize">
                      <input type="radio" name="cat" checked={category === c} onChange={() => setParam('category', c)} className="accent-orange-500" />
                      <span className={`group-hover:text-brand-500 transition-colors ${category === c ? 'text-brand-500 font-semibold' : 'text-gray-600'}`}>{c}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display font-semibold text-gray-900 mb-3 text-sm">Price Range</h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={e => setParam('minPrice', e.target.value)}
                    className="input text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={e => setParam('maxPrice', e.target.value)}
                    className="input text-sm"
                  />
                </div>
              </div>

              {hasFilters && (
                <button
                  onClick={() => setSearchParams({})}
                  className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-600 transition-colors font-medium"
                >
                  <X size={14} /> Clear all filters
                </button>
              )}
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <ProductGrid products={data?.products} loading={isLoading} />

            {data && data.pages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                {Array.from({ length: data.pages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setParam('page', p)}
                    className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      p === page
                        ? 'bg-gradient-to-r from-brand-500 to-orange-400 text-white shadow-glow'
                        : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-500 hover:text-brand-500'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
