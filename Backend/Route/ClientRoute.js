const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const controller = require("../Controllers/ClientController");

router.get("/", auth, controller.getClients);
router.post("/", auth, controller.createClient);
router.delete("/:id", auth, controller.deleteClient);

module.exports = router;