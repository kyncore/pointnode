import { Entity } from 'electrodb';
import { DocumentClient } from '@/dynamo-client';

export const PaymentEntity = new Entity(
    {
        model: {
            entity: 'Payment',
            version: '1',
            service: 'PaymentService',
        },

        attributes: {
            request_id: { type: 'string', required: true },

            wallet_id: { type: 'string', required: true }, // ✅ FIXED
            money_id: { type: 'string', required: true },

            payment_tranx_id: { type: 'string', required: true },
            topup_tranx_id: { type: 'string', required: true },

            payment_amount: { type: 'number', required: true },
            topup_amount: { type: 'number', required: true },

            payment_done_at: { type: 'string', required: true },
            topup_done_at: { type: 'string', required: true },

            created_at: { type: 'string', required: true },
            del_flg: { type: 'number', default: 0 },
        },

        indexes: {
            primary: {
                pk: { field: 'pk', composite: ['request_id'] },
                sk: { field: 'sk', composite: ['payment_tranx_id'] },
            },
        },
    },
    {
        table: 'dtb_payments',
        client: DocumentClient,
    }
);
