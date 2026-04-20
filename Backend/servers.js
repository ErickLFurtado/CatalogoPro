const express = require("express");
const cors = require("cors");

const authRoutes = require("./Route/AuthRoute");
const productRoutes = require("./Route/ProductRoute");
const clientRoutes = require("./Route/ClientRoute");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/clients", clientRoutes);

app.listen(3000, () => {
  console.log("🔥 Backend rodando em http://localhost:3000");
});