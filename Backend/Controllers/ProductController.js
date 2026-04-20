const { v4: uuidv4 } = require("uuid");
const Product = require("../models/ProductsModel");

exports.getProducts = (req, res) => {
  res.json(Product.getAll());
};

exports.createProduct = (req, res) => {
  const { name, price, description } = req.body;

  const product = {
    id: uuidv4(),
    name,
    price,
    description,
  };

  Product.create(product);
  res.status(201).json(product);
};

exports.deleteProduct = (req, res) => {
  Product.delete(req.params.id);
  res.json({ message: "Produto removido" });
};