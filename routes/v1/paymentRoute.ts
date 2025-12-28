const express = require("express");
import { PaymentController } from '@/src/controllers/v1/paymentController';
const router = express.Router();
const controller = new PaymentController();

router.post('/request', (req, res) => controller.createPayment(req, res));

export default router;
