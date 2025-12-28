import { Request, Response } from 'express';
import { BaseController } from './baseController';
import { ProductData } from '@/src/types/v1/product.types';
import { ProductResponse } from '@/src/response/v1/product.response';
import { successResponse } from '@/util/response.util';
import { DocumentClient } from '@/dynamo-client';
import { PutCommand,GetCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';

const TABLE_PRODUCTS = 'Products';

export class ProductControllerClass extends BaseController {
  async createProduct(req: Request, res: Response) {
    try {
      console.log('BODY:', req.body)
      const { product_id, request_id, user_id } = req.body;

      const now = new Date();

      const product: ProductData = {
        user_request_id: uuidv4(),
        product_id,
        request_id,
        user_id,
        create_at: now.toISOString(),
        expire_in: new Date(now.getTime() + 1 * 60 * 1000).toISOString(), // +1 min
      };

      await DocumentClient.send(
        new PutCommand({
          TableName: TABLE_PRODUCTS,
          Item: product,
        })
      );

  // Fetch the inserted record
  const { Item} = await DocumentClient.send(
    new GetCommand({ TableName: TABLE_PRODUCTS, Key: { user_request_id: product.user_request_id } })
  );


      // Fully typed response
      const response: ProductResponse = successResponse(Item, 'Product created', 'ACCESS_TOKEN_HERE');

      return res.json(response);
    } catch (err: unknown) {
      return this.sendError(res, err);
    }
  }
}
