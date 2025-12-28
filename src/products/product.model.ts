import { randomUUID } from 'crypto';
import { ProductRepository } from './product.repository';
import { CreateProductInput } from './product.validation';

export const ProductModel = {
    async create(input: CreateProductInput) {
        const now = new Date();
        const nowEpoch = Math.floor(now.getTime() / 1000);

        return ProductRepository.insert({
            user_request_id: randomUUID(),
            product_id: input.product_id,
            request_id: input.request_id,
            user_id: input.user_id,
            created_at: now.toISOString(),
            expire_in: nowEpoch + 60, // TTL
        });
    },

    async getByUserRequestId(userRequestId: string) {
        return ProductRepository.get({
            user_request_id: userRequestId,
        });
    },

    async softDelete(userRequestId: string) {
        return ProductRepository.softDelete({
            user_request_id: userRequestId,
        });
    },
};
