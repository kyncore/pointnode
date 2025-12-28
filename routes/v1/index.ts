import products from './productRoute'
import payments from './paymentRoute'
const express = require("express");
const router = express.Router();
router.use('/products',products);
router.use('/payments',payments);
export default router;