const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const controller = require("../Controllers/ProductController");

router.get("/", auth, controller.getProducts);
router.post("/", auth, controller.createProduct);
router.delete("/:id", auth, controller.deleteProduct);

module.exports = router;