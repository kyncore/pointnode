import { ApiResponse } from '@/util/apiResponse';
import { Messages } from '@/util/Messages';
import { CreateProductSchema } from './product.validation';
import { formatZodError } from '@/util/schema_util';
import { ProductModel } from './product.model';
import { createAccessToken } from '@/services/TokenService';

export const createProduct = async (
    params: unknown
): Promise<ApiResponse> => {
    const parsed = CreateProductSchema.strict().safeParse(params);

    if (!parsed.success) {
        return {
            ...Messages[400],
            data: formatZodError(parsed.error),
        };
    }

    const product = await ProductModel.create(parsed.data);
    const accessToken = createAccessToken(product.user_request_id);

    return {
        ...Messages[200],
        data: product,
        access_token: accessToken,
    };
};
