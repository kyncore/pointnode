import { Entity } from 'electrodb';
import { DocumentClient } from '@/dynamo-client';

export const RequestInfoEntity = new Entity(
    {
        model: {
            entity: 'RequestInfo',
            version: '1',
            service: 'RequestService',
        },

        attributes: {
            wallet_id: { type: 'string', required: true },
            request_id: { type: 'string', required: true },

            name: { type: 'string', required: true },
            money_id: { type: 'string', required: true },

            point_amount: { type: 'number', required: true },
            money_amount: { type: 'number', required: true },

            created_at: { type: 'string', required: true },
            del_flg: { type: 'number', default: 0 },
        },

        indexes: {
            primary: {
                pk: { field: 'pk', composite: ['request_id'] },
                sk: { field: 'sk', composite: ['wallet_id'] },
            },
        },
    },
    {
        table: 'dtb_request_wallets',
        client: DocumentClient,
    }
);
