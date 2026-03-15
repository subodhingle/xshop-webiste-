const { Client } = require('@elastic/elasticsearch');

const client = new Client({ node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200' });
const INDEX = 'products';

async function ensureIndex() {
  const exists = await client.indices.exists({ index: INDEX });
  if (!exists) {
    await client.indices.create({
      index: INDEX,
      mappings: {
        properties: {
          name:        { type: 'text', analyzer: 'standard', fields: { keyword: { type: 'keyword' } } },
          description: { type: 'text', analyzer: 'standard' },
          brand:       { type: 'keyword' },
          category:    { type: 'keyword' },
          tags:        { type: 'keyword' },
          price:       { type: 'float' },
          rating:      { type: 'float' },
          is_active:   { type: 'boolean' },
          suggest:     { type: 'completion' }
        }
      }
    });
  }
}

async function indexProduct(product) {
  await ensureIndex();
  await client.index({
    index: INDEX,
    id: product._id.toString(),
    document: {
      name: product.name,
      description: product.description,
      brand: product.brand,
      category: product.category,
      tags: product.tags,
      price: product.price,
      rating: product.review_summary?.average_rating || 0,
      is_active: product.is_active,
      suggest: { input: [product.name, product.brand, ...product.tags || []] }
    }
  });
}

async function deleteProductIndex(productId) {
  await client.delete({ index: INDEX, id: productId }).catch(() => {});
}

async function searchProducts({ query, filters, sort, page, limit }) {
  await ensureIndex();
  const from = (page - 1) * limit;

  const must = [{ multi_match: { query, fields: ['name^3', 'description', 'brand^2', 'tags^2'], fuzziness: 'AUTO' } }];
  const filter = [{ term: { is_active: true } }];

  if (filters.category) filter.push({ term: { category: filters.category } });
  if (filters.brand)    filter.push({ term: { brand: filters.brand } });
  if (filters.minPrice || filters.maxPrice) {
    const range = {};
    if (filters.minPrice) range.gte = filters.minPrice;
    if (filters.maxPrice) range.lte = filters.maxPrice;
    filter.push({ range: { price: range } });
  }
  if (filters.rating) filter.push({ range: { rating: { gte: filters.rating } } });

  const sortOptions = {
    relevance:   ['_score'],
    price_asc:   [{ price: 'asc' }],
    price_desc:  [{ price: 'desc' }],
    rating:      [{ rating: 'desc' }],
    newest:      [{ _id: 'desc' }]
  };

  const response = await client.search({
    index: INDEX,
    from,
    size: limit,
    query: { bool: { must, filter } },
    sort: sortOptions[sort] || ['_score'],
    aggs: {
      categories: { terms: { field: 'category', size: 20 } },
      brands:     { terms: { field: 'brand', size: 20 } },
      price_range: { stats: { field: 'price' } }
    }
  });

  return {
    hits: response.hits.hits.map(h => ({ id: h._id, score: h._score, ...h._source })),
    total: response.hits.total.value,
    aggregations: response.aggregations,
    page,
    pages: Math.ceil(response.hits.total.value / limit)
  };
}

async function getSuggestions(query) {
  await ensureIndex();
  const response = await client.search({
    index: INDEX,
    suggest: {
      product_suggest: {
        prefix: query,
        completion: { field: 'suggest', size: 10, skip_duplicates: true }
      }
    }
  });
  return response.suggest.product_suggest[0].options.map(o => o.text);
}

module.exports = { indexProduct, deleteProductIndex, searchProducts, getSuggestions };
