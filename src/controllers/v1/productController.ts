// src/controllers/v1/product.controller.ts
import { Request, Response } from 'express';
import { successResponse, errorResponse } from '@/util/response.util';
import { ProductResponse } from '@/src/response/v1/product.response';
import { ProductModel } from '@/src/models/v1/productModel';
interface CreateProductRequest {
  product_id: string;
  request_id: string;
  user_id: string;
}

export const ProductController = {
  createProduct: async (
    req: Request<{}, {}, CreateProductRequest>,
    res: Response<ProductResponse>
  ) => {
    try {
      console.log('body', req.body);
      const product = await ProductModel.create(req.body);

      return res.json(
        successResponse(product, 'Product created', 'ACCESS_TOKEN_HERE')
      );
    } catch (err) {
      console.error(err);
      return res.status(500).json(errorResponse('Internal Server Error'));
    }
  },

  getProduct: async (req: Request<{ id: string }>, res: Response<ProductResponse>) => {
    try {
      const product = await ProductModel.getById(req.params.id);

      if (!product) return res.status(404).json(errorResponse('Product not found'));

      return res.json(successResponse(product, 'Product retrieved'));
    } catch (err) {
      console.error(err);
      return res.status(500).json(errorResponse('Internal Server Error'));
    }
  },

};
