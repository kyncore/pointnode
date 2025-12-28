import { Request, Response } from 'express';
import { createProduct } from '@/src/products/productService';

export const ProductController = {
    createProduct: async (req: Request, res: Response) => {
        try {
            const result = await createProduct(req.body);
            console.log(result);
            return res
                .status(result.code)
                .json(result);

        } catch (err) {
            console.error('PRODUCT CONTROLLER ERROR:', err);

            return res.status(500).json({
                status: 500,
                message: 'Internal Server Error',
            });
        }
    },
};
