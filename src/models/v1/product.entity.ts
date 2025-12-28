// src/models/v1/product.entity.ts
import { Entity } from 'electrodb';
import { DocumentClient } from '@/dynamo-client';

export const ProductEntity = new Entity(
  {
    model: {
      entity: 'Product',
      version: '1',
      service: 'product',
    },
    attributes: {
      user_request_id: { type: 'string', required: true },
      product_id: { type: 'string', required: true },
      request_id: { type: 'string', required: true },
      user_id: { type: 'string', required: true },
      create_at: { type: 'string', required: true },
      expire_in: { type: 'string', required: true },
    },
    indexes: {
      primary: {
        pk: {
          field: 'user_request_id',
          composite: ['user_request_id'],
          template: '${user_request_id}', // ✅ REQUIRED
        },
      },
    },
  },
  { client: DocumentClient }
);
