const searchService = require('../services/search');

async function search(req, res, next) {
  const { q, type = 'products' } = req.query;
  try {
    const results = await searchService.search(q, type);
    res.json(results);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  search,
};
