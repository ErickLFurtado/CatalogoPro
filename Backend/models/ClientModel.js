let clients = [];

module.exports = {
  getAll: () => clients,
  create: (client) => {
    clients.push(client);
    return client;
  },
  delete: (id) => {
    clients = clients.filter(c => c.id !== id);
  }
};