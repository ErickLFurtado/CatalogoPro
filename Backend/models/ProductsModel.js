let products = [];

module.exports = {
  getAll: () => products,
  create: (product) => {
    products.push(product);
    return product;
  },
  delete: (id) => {
    products = products.filter(p => p.id !== id);
  }
};