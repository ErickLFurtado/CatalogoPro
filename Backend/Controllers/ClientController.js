const { v4: uuidv4 } = require("uuid");
const Client = require("../models/ClientModel");

exports.getClients = (req, res) => {
  res.json(Client.getAll());
};

exports.createClient = (req, res) => {
  const { name, email, phone } = req.body;

  const client = {
    id: uuidv4(),
    name,
    email,
    phone,
  };

  Client.create(client);
  res.status(201).json(client);
};

exports.deleteClient = (req, res) => {
  Client.delete(req.params.id);
  res.json({ message: "Cliente removido" });
};