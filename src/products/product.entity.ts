import { Entity } from 'electrodb';
import { DocumentClient } from '@/dynamo-client';

export const ProductEntity = new Entity(
    {
        model: {
            entity: 'Product',
            version: '1',
            service: 'ProductService',
        },

        attributes: {user_request_id: {type: 'string',required: true,},
            product_id: {type: 'string',required: true,},
            request_id: {type: 'string',required: true,},
            user_id: {type: 'string',required: true,},
            created_at: {type: 'string',required: true,},
            expire_in: {type: 'number',required: true,},
            del_flg: {type: 'number',default: 0,},
        },

        indexes: {
            primary: {
                pk: { field: 'pk',composite: ['user_request_id'],},
                sk: { field: 'sk', composite: []},
            },
        },
    },
    {
        table: 'dtb_products',
        client: DocumentClient,
    }
);
