const { searchProducts, getSuggestions } = require('../services/elasticService');

async function search(req, res) {
  const { q, category, brand, minPrice, maxPrice, rating, sort, page = 1, limit = 20 } = req.query;
  if (!q) return res.status(400).json({ error: 'Query parameter q is required' });

  const results = await searchProducts({
    query: q,
    filters: { category, brand, minPrice: Number(minPrice), maxPrice: Number(maxPrice), rating: Number(rating) },
    sort,
    page: Number(page),
    limit: Number(limit)
  });

  res.json(results);
}

async function autocomplete(req, res) {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json({ suggestions: [] });
  const suggestions = await getSuggestions(q);
  res.json({ suggestions });
}

module.exports = { search, autocomplete };
