const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { getLedger, addEntry } = require("../controllers/ledger.controller");

const router = express.Router();

router.use(requireAuth);

router.get("/:customerId", getLedger);
router.post("/:customerId", addEntry);

module.exports = router;
