const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { users } = require("../models/UserModels");
const { jwtSecret } = require("../Config/Auth");

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: "Usuário inválido" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Senha inválida" });

  const token = jwt.sign({ id: user.id }, jwtSecret, {
    expiresIn: "1d",
  });

  res.json({ token });
};