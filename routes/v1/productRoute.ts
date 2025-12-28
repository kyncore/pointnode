import { ProductController } from '@/src/products/controllers/v1/productController';
import { Request,Response } from 'express';
const express = require("express");
const router = express.Router();
router.post('/request', (req:Request, res:Response) => ProductController.createProduct(req, res));
// router.get(
//   '/:id',
//   (req: Request<{ id: string }>, res: Response) => {
//     return ProductController.getProduct(req, res);
//   }
// );

export default router;