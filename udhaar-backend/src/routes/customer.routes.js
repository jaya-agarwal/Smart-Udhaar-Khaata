const express = require("express");
const { requireAuth } = require("../middleware/auth");
const {
  listCustomers,
  createCustomer,
  getCustomer,
} = require("../controllers/customer.controller");

const router = express.Router();

router.use(requireAuth);

router.get("/", listCustomers);
router.post("/", createCustomer);
router.get("/:id", getCustomer);

module.exports = router;
