const productRepository = require('../repositories/product');

async function getProducts(req, res, next) {
  try {
    const products = await productRepository.getAllProducts();
    res.json(products);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
};
