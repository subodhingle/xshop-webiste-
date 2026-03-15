const slugify = require('slugify');
const Product = require('../models/Product');
const { getRedis } = require('../db/redis');
const { indexProduct, deleteProductIndex } = require('../services/elasticService');
const { publishEvent } = require('../services/kafkaProducer');

const CACHE_TTL = 300;

async function getProducts(req, res) {
  const { page = 1, limit = 20, category, brand, minPrice, maxPrice, sort = '-createdAt', search } = req.query;
  const skip = (page - 1) * limit;

  const filter = { is_active: true };
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (minPrice || maxPrice) filter.price = {};
  if (minPrice) filter.price.$gte = Number(minPrice);
  if (maxPrice) filter.price.$lte = Number(maxPrice);
  if (search) filter.$text = { $search: search };

  const cacheKey = `products:${JSON.stringify({ filter, sort, page, limit })}`;
  const redis = getRedis();
  const cached = await redis.get(cacheKey);
  if (cached) return res.json(JSON.parse(cached));

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(Number(limit)).lean(),
    Product.countDocuments(filter)
  ]);

  const result = { products, total, page: Number(page), pages: Math.ceil(total / limit) };
  await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify(result));
  res.json(result);
}

async function getProduct(req, res) {
  const { id } = req.params;
  const redis = getRedis();
  const cacheKey = `product:${id}`;
  const cached = await redis.get(cacheKey);
  if (cached) {
    await Product.findByIdAndUpdate(id, { $inc: { view_count: 1 } });
    return res.json(JSON.parse(cached));
  }

  const product = await Product.findOne({ $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { slug: id }], is_active: true });
  if (!product) return res.status(404).json({ error: 'Product not found' });

  await Product.findByIdAndUpdate(product._id, { $inc: { view_count: 1 } });
  await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify(product));
  res.json(product);
}

async function createProduct(req, res) {
  const data = req.body;
  data.slug = slugify(data.name, { lower: true, strict: true }) + '-' + Date.now();

  const product = await Product.create(data);
  await indexProduct(product);
  await publishEvent('product.created', { productId: product._id, category: product.category });

  const redis = getRedis();
  await redis.del(`products:*`);

  res.status(201).json(product);
}

async function updateProduct(req, res) {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ error: 'Product not found' });

  await indexProduct(product);
  await publishEvent('product.updated', { productId: product._id });

  const redis = getRedis();
  await redis.del(`product:${req.params.id}`);

  res.json(product);
}

async function deleteProduct(req, res) {
  const product = await Product.findByIdAndUpdate(req.params.id, { is_active: false }, { new: true });
  if (!product) return res.status(404).json({ error: 'Product not found' });

  await deleteProductIndex(req.params.id);
  await publishEvent('product.deleted', { productId: req.params.id });

  const redis = getRedis();
  await redis.del(`product:${req.params.id}`);

  res.json({ message: 'Product deactivated' });
}

async function updateStock(req, res) {
  const { quantity, operation = 'set' } = req.body;
  const update = operation === 'increment'
    ? { $inc: { stock_quantity: quantity } }
    : { stock_quantity: quantity };

  const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!product) return res.status(404).json({ error: 'Product not found' });

  if (product.stock_quantity <= product.low_stock_threshold) {
    await publishEvent('product.low_stock', { productId: product._id, stock: product.stock_quantity });
  }

  const redis = getRedis();
  await redis.del(`product:${req.params.id}`);

  res.json({ stock_quantity: product.stock_quantity });
}

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, updateStock };
