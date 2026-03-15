import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search as SearchIcon } from 'lucide-react';
import api from '../lib/api';
import ProductGrid from '../components/product/ProductGrid';

export default function Search() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: () => api.get(`/products/search?q=${encodeURIComponent(q)}&limit=20`).then(r => r.data),
    enabled: !!q
  });

  const products = data?.hits?.map(h => ({ _id: h.id, ...h })) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-hero-gradient text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <SearchIcon size={20} className="text-brand-400" />
            <h1 className="text-3xl font-display font-bold">
              {q ? `Results for "${q}"` : 'Search Products'}
            </h1>
          </div>
          <p className="text-gray-400 text-sm">
            {data ? `${data.total} result${data.total !== 1 ? 's' : ''} found` : 'Enter a search term above'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {data?.aggregations?.categories?.buckets?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {data.aggregations.categories.buckets.map(b => (
              <span key={b.key} className="badge bg-white border border-gray-200 text-gray-600 shadow-sm capitalize">
                {b.key} ({b.doc_count})
              </span>
            ))}
          </div>
        )}

        <ProductGrid
          products={products}
          loading={isLoading}
          emptyMessage={q ? `No results for "${q}"` : 'Start typing to search'}
        />
      </div>
    </div>
  );
}
