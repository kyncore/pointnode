import { ProductData } from '@/src/types/v1/product.types';
import { v4 as uuidv4 } from 'uuid';
import { ProductEntity } from './product.entity';
import { ElectroDBHelper } from '@/db/dynamodb_helper';
const productHelper = new ElectroDBHelper<ProductData>(ProductEntity);

export const ProductModel = {
  create: async (payload: {
    product_id: string;
    request_id: string;
    user_id: string;
  }) => {
    const now = new Date();
    const product: Partial<ProductData> = {
      user_request_id: uuidv4(),
      ...payload,
      create_at: now.toISOString(),
      expire_in: new Date(now.getTime() + 1 * 60 * 1000).toISOString(),
    };

    // Use ElectroDBHelper insert
    const inserted = await productHelper.insert(product);
    return inserted as ProductData;
  },

  getById: async (user_request_id: string) => {
    const item = await productHelper.get({ user_request_id });
    return item ? (item as ProductData) : null;
  },

  update: async (user_request_id: string, updates: Partial<ProductData>) => {
    const updated = await productHelper.update({ user_request_id }, updates);
    return updated as ProductData;
  },

  softDelete: async (user_request_id: string) => {
    const deleted = await productHelper.softDelete({ user_request_id });
    return deleted as ProductData;
  },

  // Optional: advanced scan/list
  list: async (filters?: any, limit?: number, cursor?: string) => {
    const result = await productHelper.advancedScan({
      filters,
      limit,
      cursor,
    });
    return result;
  },
};
