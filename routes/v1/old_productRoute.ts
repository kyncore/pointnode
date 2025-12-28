import { Router } from 'express';
import { ProductControllerClass } from '@/src/controllers/v1/productControllerClass';
const router = Router();
const controller = new ProductControllerClass();

router.post('/request_class', (req, res) => controller.createProduct(req, res));

export default router;
