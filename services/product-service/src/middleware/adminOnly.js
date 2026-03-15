function adminOnly(req, res, next) {
  const role = req.headers['x-user-role'];
  if (!['admin', 'seller'].includes(role)) return res.status(403).json({ error: 'Forbidden' });
  next();
}
module.exports = { adminOnly };
